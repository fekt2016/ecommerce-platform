import { Response, NextFunction } from 'express';
import { Order } from '../models/Order';
import { AuthRequest } from '../middleware/auth';
import { createOrder as createOrderService } from '../services/orderService';

export async function createOrder(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const {
      customerInformation,
      items,
      fulfillmentMethod,
      shippingAddress,
      paymentMethod,
      deliveryZoneId,
    } = req.body;

    const sessionId = req.cookies?.sessionId;

    const order = await createOrderService({
      customerInformation,
      items,
      fulfillmentMethod,
      shippingAddress,
      paymentMethod,
      deliveryZoneId,
      userId: req.user?._id?.toString(),
      sessionId,
    });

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

    const orders = await Order.find(query).sort({ createdAt: -1 }).lean();
    res.json({ success: true, data: orders });
  } catch (error) {
    next(error);
  }
}

export async function getOrdersByGuestId(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { guestId } = req.params;
    if (!guestId) {
      res.status(400).json({ success: false, error: 'Guest ID is required' });
      return;
    }

    const orders = await Order.find({ guestId }).sort({ createdAt: -1 }).lean();
    res.json({ success: true, data: orders });
  } catch (error) {
    next(error);
  }
}

export async function getOrderById(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const order = await Order.findById(req.params.id).lean();

    if (!order) {
      res.status(404).json({ success: false, error: 'Order not found' });
      return;
    }

    const sessionId = req.cookies?.sessionId;
    const isOwner = order.user?.toString() === req.user?._id?.toString();
    const isGuestOwner = !order.user && order.sessionId && order.sessionId === sessionId;
    const isAdmin = req.user?.role === 'admin';

    if (!isOwner && !isGuestOwner && !isAdmin) {
      res.status(403).json({ success: false, error: 'Not authorized to view this order' });
      return;
    }

    res.json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
}
