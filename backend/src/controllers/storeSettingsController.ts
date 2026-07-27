import { Request, Response, NextFunction } from 'express';
import { StoreSettings } from '../models/StoreSettings';
import { uploadImage } from '../services/cloudinary';

export async function getStoreSettings(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    let settings = await StoreSettings.findOne();
    if (!settings) {
      settings = await StoreSettings.create({ storeName: 'My Store' });
    }
    res.json({ success: true, data: settings });
  } catch (error) {
    next(error);
  }
}

export async function updateStoreSettings(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    let settings = await StoreSettings.findOne();
    if (!settings) {
      settings = new StoreSettings();
    }

    Object.assign(settings, req.body);
    await settings.save();

    res.json({ success: true, data: settings });
  } catch (error) {
    next(error);
  }
}

export async function uploadHeroImage(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.file) {
      res.status(400).json({ success: false, error: 'No image file provided' });
      return;
    }
    const result = await uploadImage(req.file.path);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}
