import { Request, Response, NextFunction } from 'express';
import { Order } from '../models/Order';
import { Product } from '../models/Product';
import { Cart } from '../models/Cart';
import { DeliveryZone } from '../models/DeliveryZone';
import { AppError } from '../middleware/errorHandler';
import { AuthRequest } from '../middleware/auth';

function generateOrderNumber(): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `ORD-${timestamp}-${random}`;
}

export async function createOrder(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const {
      customerInformation,
      items: frontendItems,
      fulfillmentMethod,
      shippingAddress,
      paymentMethod,
      deliveryZoneId,
    } = req.body;

    const sessionId = req.cookies?.sessionId;

    let items = frontendItems;

    if (!items || items.length === 0) {
      const cartQuery = req.user
        ? { user: req.user._id }
        : { sessionId };
      const cart = await Cart.findOne(cartQuery).populate('items.product');

      if (!cart || cart.items.length === 0) {
        return next(new AppError('Cart is empty', 400));
      }

      items = cart.items.map((item: any) => ({
        productId: item.product._id.toString(),
        quantity: item.quantity,
        variant: item.variant,
      }));
    }

    let deliveryFee = 0;
    if (fulfillmentMethod === 'delivery' && deliveryZoneId) {
      const zone = await DeliveryZone.findById(deliveryZoneId);
      if (!zone || !zone.isActive) {
        return next(new AppError('Invalid delivery zone', 400));
      }
      deliveryFee = zone.deliveryFee;
    }

    let subtotal = 0;
    const orderItems: any[] = [];

    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product || !product.isPublished) {
        return next(new AppError(`Product not found: ${item.productId}`, 400));
      }

      const price = product.salePrice || product.price;

      if (product.stock < item.quantity) {
        return next(
          new AppError(`Insufficient stock for ${product.name}`, 400)
        );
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

    const order = await Order.create({
      orderNumber: generateOrderNumber(),
      user: req.user?._id,
      sessionId: req.user ? undefined : sessionId,
      guestId: req.user ? undefined : req.cookies?.guestId,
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
      paymentStatus: paymentMethod === 'cash_on_delivery' ? 'pending' : 'pending',
      orderStatus: 'pending',
    });

    if (req.user) {
      await Cart.findOneAndUpdate({ user: req.user._id }, { $set: { items: [] } });
    } else if (sessionId) {
      await Cart.findOneAndUpdate({ sessionId }, { $set: { items: [] } });
    }

    res.status(201).json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
}

export async function getOrders(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    let query = {};
    if (req.user) {
      query = { user: req.user._id };
    } else {
      const sessionId = req.cookies?.sessionId;
      if (!sessionId) {
        res.json({ success: true, data: [] });
        return;
      }
      query = { sessionId };
    }

    const orders = await Order.find(query).sort({ createdAt: -1 });

    res.json({ success: true, data: orders });
  } catch (error) {
    next(error);
  }
}

export async function getOrdersByGuestId(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { guestId } = req.params;
    if (!guestId) {
      return next(new AppError('Guest ID is required', 400));
    }

    const orders = await Order.find({ guestId }).sort({ createdAt: -1 });

    res.json({ success: true, data: orders });
  } catch (error) {
    next(error);
  }
}

export async function getOrderById(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return next(new AppError('Order not found', 404));
    }

    res.json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
}

export async function getOrderByNumber(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const order = await Order.findOne({
      orderNumber: req.params.orderNumber,
    });

    if (!order) {
      return next(new AppError('Order not found', 404));
    }

    res.json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
}
