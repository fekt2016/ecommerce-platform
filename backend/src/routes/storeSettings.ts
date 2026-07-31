import { Router } from 'express';
import {
  getStoreSettings,
  updateStoreSettings,
  uploadHeroImage,
} from '../controllers/storeSettingsController';
import { protect, adminOnly } from '../middleware/auth';
import { updateStoreSettingsValidation } from '../validators/storeSettings';
import { handleValidation } from '../utils/validation';
import { upload } from '../utils/upload';

const router = Router();

router.get('/', getStoreSettings);
router.patch('/', protect, adminOnly, updateStoreSettingsValidation, handleValidation, updateStoreSettings);
router.post(
  '/upload-hero-image',
  protect,
  adminOnly,
  upload.single('image'),
  uploadHeroImage
);

export default router;
