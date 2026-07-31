import { Order, IOrderItem } from '../models/Order';
import { Product } from '../models/Product';
import { Cart } from '../models/Cart';
import { DeliveryZone } from '../models/DeliveryZone';
import type { IShippingAddress } from '../models/Order';
import { AppError } from '../middleware/errorHandler';
import crypto from 'crypto';
import { generateTrackingNumber } from '../utils/tracking';

function generateOrderNumber(): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `ORD-${timestamp}-${random}`;
}

export async function createOrder(params: {
  customerInformation: { fullName: string; phone: string; email: string };
  items?: { productId: string; quantity: number; variant?: { name: string; label: string } }[];
  fulfillmentMethod: 'delivery' | 'pickup';
  shippingAddress?: IShippingAddress;
  paymentMethod: 'paystack' | 'cash_on_delivery';
  deliveryZoneId?: string;
  userId?: string;
  sessionId?: string;
}) {
  const {
    customerInformation,
    items: frontendItems,
    fulfillmentMethod,
    shippingAddress,
    paymentMethod,
    deliveryZoneId,
    userId,
    sessionId,
  } = params;

  let items = frontendItems;

  if (!items || items.length === 0) {
    if (!userId && !sessionId) {
      throw new AppError('Cart is empty', 400);
    }

    const cartQuery = userId ? { user: userId } : { sessionId };
    const cart = await Cart.findOne(cartQuery).populate('items.product');

    if (!cart || cart.items.length === 0) {
      throw new AppError('Cart is empty', 400);
    }

    items = cart.items.map((item) => ({
      productId: item.product._id.toString(),
      quantity: item.quantity,
      variant: item.variant,
    }));
  }

  let deliveryFee = 0;
  if (fulfillmentMethod === 'delivery') {
    if (!deliveryZoneId) {
      throw new AppError('deliveryZoneId is required for delivery orders', 400);
    }
    const zone = await DeliveryZone.findById(deliveryZoneId);
    if (!zone || !zone.isActive) {
      throw new AppError('Invalid delivery zone', 400);
    }
    deliveryFee = zone.deliveryFee;
  }

  let subtotal = 0;
  const orderItems: IOrderItem[] = [];

  for (const item of items) {
    const product = await Product.findById(item.productId);
    if (!product || !product.isPublished) {
      throw new AppError(`Product not found: ${item.productId}`, 400);
    }

    let price = product.salePrice || product.price;
    let stock = product.stock;

    const variant = item.variant;
    if (variant && variant.name) {
      const variantConfig = product.variants.find(
        (v) => v.name === variant.name
      );
      if (!variantConfig) {
        throw new AppError(`Invalid variant ${variant.name} for product ${product.name}`, 400);
      }
      const option = variantConfig.options.find(
        (o) => o.label === variant.label
      );
      if (!option) {
        throw new AppError(`Invalid variant option ${variant.label} for ${variant.name}`, 400);
      }
      price = option.salePrice || option.price;
      stock = option.stock;
    }

    if (stock < item.quantity) {
      throw new AppError(`Insufficient stock for ${product.name}`, 400);
    }

    const lineTotal = price * item.quantity;
    subtotal += lineTotal;

    orderItems.push({
      product: product._id,
      name: product.name,
      sku: product.sku,
      price,
      quantity: item.quantity,
      subtotal: lineTotal,
      variant: item.variant || undefined,
    });
  }

  const totalAmount = subtotal + deliveryFee;

  const trackingNumber = generateTrackingNumber();

  const order = await Order.create({
    orderNumber: generateOrderNumber(),
    user: userId || undefined,
    sessionId: userId ? undefined : sessionId,
    guestId: userId ? undefined : (sessionId || crypto.randomBytes(8).toString('hex')),
    customerInformation: {
      fullName: customerInformation.fullName,
      phone: customerInformation.phone,
      email: customerInformation.email,
    },
    items: orderItems,
    subtotal,
    deliveryFee,
    totalAmount,
    currency: 'GHS',
    fulfillmentMethod,
    shippingAddress: fulfillmentMethod === 'delivery' ? shippingAddress : undefined,
    paymentMethod,
    paymentStatus: 'pending',
    orderStatus: 'pending',
    trackingNumber,
    trackingHistory: [{ status: 'pending', timestamp: new Date() }],
  });

  if (userId) {
    await Cart.findOneAndUpdate({ user: userId }, { $set: { items: [] } });
  } else if (sessionId) {
    await Cart.findOneAndUpdate({ sessionId }, { $set: { items: [] } });
  }

  return order;
}