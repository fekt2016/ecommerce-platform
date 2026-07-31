import { Request, Response, NextFunction } from 'express';
import { Order } from '../models/Order';
import { config } from '../config';
import { AppError } from '../middleware/errorHandler';
import {
  verifyWebhookSignature,
  initializePaystackPayment,
  verifyPaystackPayment,
  processWebhookEvent,
} from '../services/paymentService';

export async function initializePayment(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { orderId } = req.body;

    if (!orderId || typeof orderId !== 'string') {
      return next(new AppError('orderId is required in the request body', 400));
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return next(new AppError('Order not found', 404));
    }

    if (order.paymentStatus === 'paid') {
      return next(new AppError('Order already paid', 400));
    }

    if (order.paymentMethod !== 'paystack') {
      return next(new AppError('Order is not set for Paystack payment', 400));
    }

    const result = await initializePaystackPayment(order, config.frontendUrl);

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function verifyPayment(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { reference } = req.params;
    const order = await verifyPaystackPayment(reference);
    res.json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
}

export async function handleWebhook(
  req: Request,
  res: Response
): Promise<void> {
  const rawBodyBuffer = req.body as Buffer;
  if (!rawBodyBuffer || rawBodyBuffer.length === 0) {
    res.status(401).json({ error: 'Missing raw body' });
    return;
  }

  const rawBody = rawBodyBuffer.toString('utf8');

  const signature = req.headers['x-paystack-signature'] as string;
  if (!verifyWebhookSignature(rawBody, signature)) {
    res.status(401).json({ error: 'Invalid signature' });
    return;
  }

  const event = JSON.parse(rawBody);
  const result = await processWebhookEvent(event);

  if (result?.status === 'order_not_found') {
    res.status(404).json({ error: 'Order not found' });
    return;
  }

  if (result?.status === 'insufficient_stock') {
    res.status(409).json({ error: 'Insufficient stock' });
    return;
  }

  res.json({ status: 'received' });
}
