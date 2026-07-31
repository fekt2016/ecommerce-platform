import crypto from 'crypto';
import { Order, IOrder } from '../models/Order';
import { Product } from '../models/Product';
import { config } from '../config';
import { AppError } from '../middleware/errorHandler';

interface PaystackWebhookEvent {
  event: string;
  data: {
    reference: string;
    metadata: { orderId: string; orderNumber: string };
    amount: number;
    currency: string;
  };
}

interface PaystackVerifyResponse {
  status: boolean;
  data: { amount: number; status: string; currency: string; reference: string };
}

interface PaystackInitializeResponse {
  status: boolean;
  data: { authorization_url: string; reference: string; access_code: string };
}

const PAYSTACK_API = 'https://api.paystack.co';

async function paystackPost(path: string, data: Record<string, unknown>): Promise<unknown> {
  const res = await fetch(`${PAYSTACK_API}${path}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.paystack.secretKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });
  return res.json();
}

async function paystackGet(path: string): Promise<unknown> {
  const res = await fetch(`${PAYSTACK_API}${path}`, {
    headers: {
      Authorization: `Bearer ${config.paystack.secretKey}`,
    },
  });
  return res.json();
}

export function verifyWebhookSignature(rawBody: string, signature: string): boolean {
  const hash = crypto
    .createHmac('sha512', config.paystack.secretKey)
    .update(rawBody)
    .digest('hex');
  return hash === signature;
}

export async function initializePaystackPayment(order: IOrder, frontendUrl: string) {
  const response = await paystackPost('/transaction/initialize', {
    email: order.customerInformation.email,
    amount: Math.round(order.totalAmount * 100),
    currency: order.currency,
    reference: `PAY-${order.orderNumber}-${Date.now()}`,
    callback_url: `${frontendUrl}/order-success?id=${order._id}`,
    metadata: {
      orderId: order._id.toString(),
      orderNumber: order.orderNumber,
    },
  }) as PaystackInitializeResponse;

  if (!response.status) {
    throw new AppError('Payment initialization failed', 500);
  }

  order.paymentReference = response.data.reference;
  await order.save();

  return {
    authorizationUrl: response.data.authorization_url,
    reference: response.data.reference,
    accessCode: response.data.access_code,
  };
}

export async function verifyPaystackPayment(reference: string) {
  const response = await paystackGet(`/transaction/verify/${reference}`) as PaystackVerifyResponse;

  if (!response.status) {
    throw new AppError('Payment verification failed', 400);
  }

  const order = await Order.findOne({ paymentReference: reference });
  if (!order) {
    throw new AppError('Order not found', 404);
  }

  if (order.paymentStatus === 'paid') {
    return order;
  }

  const verifiedAmount = response.data.amount / 100;
  const expectedAmount = Math.round(order.totalAmount * 100);
  const actualAmount = Math.round(verifiedAmount * 100);
  if (actualAmount !== expectedAmount) {
    throw new AppError('Payment amount mismatch', 400);
  }

  if (response.data.currency && response.data.currency !== order.currency) {
    throw new AppError('Payment currency mismatch', 400);
  }

  if (response.data.status === 'success') {
    await processSuccessfulPayment(order, reference);
  }

  return order;
}

async function reduceInventory(order: IOrder): Promise<void> {
  for (const item of order.items) {
    const result = await Product.findOneAndUpdate(
      { _id: item.product, stock: { $gte: item.quantity } },
      { $inc: { stock: -item.quantity } },
      { new: true }
    );

    if (!result) {
      throw new AppError(`Insufficient stock for item ${item.product}`, 409);
    }
  }
}

export async function processSuccessfulPayment(order: IOrder, reference: string) {
  order.paymentStatus = 'paid';
  order.orderStatus = 'confirmed';
  order.paymentReference = reference;
  order.trackingHistory.push({ status: 'confirmed', timestamp: new Date() });
  await order.save();

  await reduceInventory(order);
}

export async function processWebhookEvent(event: PaystackWebhookEvent) {
  if (event.event !== 'charge.success') return null;

  const reference = event.data.reference;
  const metadata = event.data.metadata;
  const verifiedAmount = event.data.amount / 100;

  const order = await Order.findOneAndUpdate(
    {
      _id: metadata.orderId,
      paymentStatus: { $ne: 'paid' },
      currency: event.data.currency,
    },
    {
      $set: {
        paymentStatus: 'paid',
        paymentReference: reference,
        orderStatus: 'confirmed',
      },
      $push: { trackingHistory: { status: 'confirmed', timestamp: new Date() } },
    },
    { new: true }
  );

  if (!order) {
    const existing = await Order.findById(metadata.orderId);
    if (!existing) return { status: 'order_not_found' };
    if (existing.paymentStatus === 'paid') return { status: 'already_processed' };
    return { status: 'amount_or_currency_mismatch' };
  }

  const expectedAmount = Math.round(order.totalAmount * 100);
  const actualAmount = Math.round(verifiedAmount * 100);
  if (actualAmount !== expectedAmount) {
    return { status: 'amount_or_currency_mismatch' };
  }

  try {
    await reduceInventory(order);
  } catch (err) {
    await Order.findByIdAndUpdate(order._id, {
      $set: { paymentStatus: 'pending', orderStatus: 'pending' },
    });
    const errorMessage = err instanceof Error ? err.message : 'Unknown error';
    return { status: 'insufficient_stock', error: errorMessage };
  }

  return { status: 'success', order };
}