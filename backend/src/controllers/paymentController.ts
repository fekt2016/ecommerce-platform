import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import { Order } from '../models/Order';
import { Product } from '../models/Product';
import { AppError } from '../middleware/errorHandler';
import { config } from '../config';

const PAYSTACK_API = 'https://api.paystack.co';

async function paystackPost(path: string, data: Record<string, unknown>): Promise<any> {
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

async function paystackGet(path: string): Promise<any> {
  const res = await fetch(`${PAYSTACK_API}${path}`, {
    headers: {
      Authorization: `Bearer ${config.paystack.secretKey}`,
    },
  });
  return res.json();
}

export async function initializePayment(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { orderId } = req.body;
    console.log('[initializePayment] orderId:', JSON.stringify(orderId));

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

    const response = await paystackPost('/transaction/initialize', {
      email: order.customerInformation.email,
      amount: Math.round(order.totalAmount * 100),
      currency: order.currency,
      reference: `PAY-${order.orderNumber}-${Date.now()}`,
      callback_url: `${config.frontendUrl}/order-success?id=${order._id}`,
      metadata: {
        orderId: order._id.toString(),
        orderNumber: order.orderNumber,
      },
    });

    if (!response.status) {
      return next(new AppError('Payment initialization failed', 500));
    }

    order.paymentReference = response.data.reference;
    await order.save();

    res.json({
      success: true,
      data: {
        authorizationUrl: response.data.authorization_url,
        reference: response.data.reference,
        accessCode: response.data.access_code,
      },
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

    const response = await paystackGet(`/transaction/verify/${reference}`);

    if (!response.status) {
      return next(new AppError('Payment verification failed', 400));
    }

    const order = await Order.findOne({ paymentReference: reference });
    if (!order) {
      return next(new AppError('Order not found', 404));
    }

    if (order.paymentStatus === 'paid') {
      res.json({ success: true, data: order });
      return;
    }

    const verifiedAmount = response.data.amount / 100;
    if (verifiedAmount !== order.totalAmount) {
      return next(new AppError('Payment amount mismatch', 400));
    }

    if (response.data.currency && response.data.currency !== order.currency) {
      return next(new AppError('Payment currency mismatch', 400));
    }

    if (response.data.status === 'success') {
      order.paymentStatus = 'paid';
      order.orderStatus = 'confirmed';
      await order.save();

      for (const item of order.items) {
        await Product.findByIdAndUpdate(item.product, {
          $inc: { stock: -item.quantity },
        });
      }
    }

    res.json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
}

export async function handleWebhook(
  req: Request,
  res: Response
): Promise<void> {
  const hash = crypto
    .createHmac('sha512', config.paystack.secretKey)
    .update(JSON.stringify(req.body))
    .digest('hex');

  if (hash !== req.headers['x-paystack-signature']) {
    res.status(401).json({ error: 'Invalid signature' });
    return;
  }

  const event = req.body;

  if (event.event === 'charge.success') {
    const reference = event.data.reference;
    const metadata = event.data.metadata;

    const order = await Order.findById(metadata.orderId);
    if (!order) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }

    if (order.paymentStatus === 'paid') {
      res.json({ status: 'already processed' });
      return;
    }

    const verifiedAmount = event.data.amount / 100;
    if (verifiedAmount !== order.totalAmount) {
      res.status(400).json({ error: 'Amount mismatch' });
      return;
    }

    if (event.data.currency && event.data.currency !== order.currency) {
      res.status(400).json({ error: 'Currency mismatch' });
      return;
    }

    order.paymentStatus = 'paid';
    order.paymentReference = reference;
    order.orderStatus = 'confirmed';
    await order.save();

    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: -item.quantity },
      });
    }
  }

  res.json({ status: 'received' });
}
