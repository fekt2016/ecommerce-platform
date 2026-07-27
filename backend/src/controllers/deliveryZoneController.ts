import { Request, Response, NextFunction } from 'express';
import { DeliveryZone } from '../models/DeliveryZone';
import { AppError } from '../middleware/errorHandler';

export async function getDeliveryZones(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const zones = await DeliveryZone.find({ isActive: true }).sort({ name: 1 });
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
    const zones = await DeliveryZone.find().sort({ name: 1 });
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
    const zone = await DeliveryZone.create(req.body);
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
    const zone = await DeliveryZone.findByIdAndUpdate(req.params.id, req.body, {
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
