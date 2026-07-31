import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import { Order, ITrackingEntry } from '../models/Order';
import { Product } from '../models/Product';
import { User } from '../models/User';
import { AppError } from '../middleware/errorHandler';
import { AuthRequest } from '../middleware/auth';

const validOrderStatuses = [
  'pending',
  'confirmed',
  'ready_for_shipping',
  'with_rider',
  'first_attempt',
  'second_attempt',
  'delivered',
  'cancelled',
] as const;

export async function getAdminProducts(
  _req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const products = await Product.find()
      .sort({ createdAt: -1 })
      .populate('category', 'name slug');
    res.json({ success: true, data: products });
  } catch (error) {
    next(error);
  }
}

export async function getDashboard(
  _req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const [totalOrders, pendingOrders, totalProducts, lowStockProducts, totalRevenue, recentOrders] =
      await Promise.all([
        Order.countDocuments(),
        Order.countDocuments({ orderStatus: 'pending' }),
        Product.countDocuments(),
        Product.countDocuments({ stock: { $lte: 5 }, isPublished: true }),
        Order.aggregate([
          { $match: { paymentStatus: 'paid' } },
          { $group: { _id: null, total: { $sum: '$totalAmount' } } },
        ]),
        Order.find().sort({ createdAt: -1 }).limit(5),
      ]);

    res.json({
      success: true,
      data: {
        totalOrders,
        pendingOrders,
        totalProducts,
        lowStockProducts,
        totalRevenue: totalRevenue[0]?.total || 0,
        recentOrders,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function getAdminOrders(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { status, paymentStatus, page = '1', limit = '20' } = req.query;

    const filter: Record<string, unknown> = {};
    if (status) filter.orderStatus = status;
    if (paymentStatus) filter.paymentStatus = paymentStatus;

    const pageNum = Math.max(1, parseInt(page as string, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit as string, 10) || 20));
    const skip = (pageNum - 1) * limitNum;

    const [orders, total] = await Promise.all([
      Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
      Order.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: orders,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function updateOrderStatus(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { orderStatus, paymentStatus, riderName, riderPhone, estimatedArrival } = req.body;

    const order = await Order.findById(req.params.id);
    if (!order) {
      return next(new AppError('Order not found', 404));
    }

    if (orderStatus) {
      if (!validOrderStatuses.includes(orderStatus)) {
        return next(new AppError(`Invalid order status: ${orderStatus}`, 400));
      }
      order.orderStatus = orderStatus;
      const entry: ITrackingEntry = { status: orderStatus, timestamp: new Date() };
      if (orderStatus === 'with_rider') {
        if (!riderName || !riderPhone) {
          return next(new AppError('riderName and riderPhone are required for with_rider status', 400));
        }
        entry.riderName = riderName;
        entry.riderPhone = riderPhone;
        if (estimatedArrival) entry.estimatedArrival = estimatedArrival;
      }
      order.trackingHistory.push(entry);
    }
    if (paymentStatus) {
      if (!['pending', 'paid', 'failed', 'refunded'].includes(paymentStatus)) {
        return next(new AppError(`Invalid payment status: ${paymentStatus}`, 400));
      }
      order.paymentStatus = paymentStatus;
    }

    if (!order.trackingNumber) {
      const rand = crypto.randomBytes(4).toString("hex").toUpperCase();
      const ts = Date.now().toString(36).toUpperCase().slice(-4);
      order.trackingNumber = `TRK-${ts}-${rand}`;
    }

    await order.save();

    res.json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
}

export async function addTrackingEntry(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { status, note, riderName, riderPhone, estimatedArrival } = req.body;

    if (!status) {
      return next(new AppError('Tracking status is required', 400));
    }
    if (!validOrderStatuses.includes(status)) {
      return next(new AppError(`Invalid tracking status: ${status}`, 400));
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return next(new AppError('Order not found', 404));
    }

    const entry: ITrackingEntry = { status, timestamp: new Date() };
    if (note) entry.note = note;
    if (status === 'with_rider') {
      if (!riderName || !riderPhone) {
        return next(new AppError('riderName and riderPhone are required for with_rider status', 400));
      }
      entry.riderName = riderName;
      entry.riderPhone = riderPhone;
      if (estimatedArrival) entry.estimatedArrival = estimatedArrival;
    }

    order.trackingHistory.push(entry);
    order.orderStatus = status;
    await order.save();

    res.json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
}

export async function getAdminOrderById(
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

export async function getCustomers(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const {
      search,
      role,
      isActive,
      sort = '-createdAt',
      page = '1',
      limit = '10',
    } = req.query;

    const filter: Record<string, unknown> = {};

    if (search) {
      const regex = { $regex: String(search), $options: 'i' };
      filter.$or = [{ name: regex }, { email: regex }];
    }
    if (role) filter.role = role;
    if (isActive !== undefined && isActive !== '') {
      filter.isActive = isActive === 'true';
    }

    const pageNum = Math.max(1, parseInt(page as string, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit as string, 10) || 10));
    const skip = (pageNum - 1) * limitNum;

    let sortOption: Record<string, 1 | -1> = { createdAt: -1 };
    if (sort === 'createdAt') sortOption = { createdAt: 1 };
    if (sort === '-createdAt') sortOption = { createdAt: -1 };

    const [customers, total] = await Promise.all([
      User.find(filter).sort(sortOption).skip(skip).limit(limitNum).select('-password'),
      User.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: customers,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function getCustomerById(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const customer = await User.findById(req.params.id).select('-password');
    if (!customer) {
      return next(new AppError('Customer not found', 404));
    }

    const orders = await Order.find({ user: customer._id }).sort({ createdAt: -1 });

    res.json({ success: true, data: { customer, orders } });
  } catch (error) {
    next(error);
  }
}

export async function updateCustomer(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { name, email, phone, role, isActive } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) {
      return next(new AppError('Customer not found', 404));
    }
    if (email !== undefined && email !== user.email) {
      const existing = await User.findOne({ email });
      if (existing && existing._id.toString() !== req.params.id) {
        return next(new AppError('Email already in use by another customer', 409));
      }
    }
    if (name !== undefined) user.name = name;
    if (email !== undefined) user.email = email;
    if (phone !== undefined) user.phone = phone;
    if (role !== undefined) user.role = role;
    if (isActive !== undefined) user.isActive = isActive;
    await user.save();
    const userWithoutPassword = user.toObject();
    res.json({ success: true, data: userWithoutPassword });
  } catch (error) {
    next(error);
  }
}

export async function sendPasswordReset(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return next(new AppError('Customer not found', 404));
    }

    const token = crypto.randomBytes(32).toString('hex');
    user.resetPasswordToken = token;
    user.resetPasswordExpires = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    res.json({
      success: true,
      message: 'Password reset link generated. Check server logs for the link.',
    });
  } catch (error) {
    next(error);
  }
}

export async function promoteToAdmin(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return next(new AppError('User not found', 404));
    }

    user.role = 'admin';
    await user.save();

    res.json({ success: true, data: { id: user._id, email: user.email, name: user.name, role: user.role } });
  } catch (error) {
    next(error);
  }
}
