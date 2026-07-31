import { Request, Response, NextFunction } from 'express';
import { DeliveryZone } from '../models/DeliveryZone';
import { AppError } from '../middleware/errorHandler';

export async function getDeliveryZones(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const zones = await DeliveryZone.find({ isActive: true }).sort({ name: 1 }).lean();
    res.json({ success: true, data: zones });
  } catch (error) {
    next(error);
  }
}

export async function getAllDeliveryZones(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const zones = await DeliveryZone.find().sort({ name: 1 }).lean();
    res.json({ success: true, data: zones });
  } catch (error) {
    next(error);
  }
}

export async function createDeliveryZone(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { name, areas, deliveryFee, estimatedDeliveryTime, isActive } = req.body;
    const zone = await DeliveryZone.create({ name, areas, deliveryFee, estimatedDeliveryTime, isActive });
    res.status(201).json({ success: true, data: zone });
  } catch (error) {
    next(error);
  }
}

export async function updateDeliveryZone(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const allowed: Record<string, unknown> = {};
    const fields = ['name', 'areas', 'deliveryFee', 'estimatedDeliveryTime', 'isActive'];
    for (const f of fields) {
      if (req.body[f] !== undefined) allowed[f] = req.body[f];
    }
    const zone = await DeliveryZone.findByIdAndUpdate(req.params.id, allowed, {
      new: true,
      runValidators: true,
    });

    if (!zone) {
      return next(new AppError('Delivery zone not found', 404));
    }

    res.json({ success: true, data: zone });
  } catch (error) {
    next(error);
  }
}

export async function deleteDeliveryZone(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const zone = await DeliveryZone.findByIdAndDelete(req.params.id);
    if (!zone) {
      return next(new AppError('Delivery zone not found', 404));
    }
    res.json({ success: true, message: 'Delivery zone deleted' });
  } catch (error) {
    next(error);
  }
}
