import { Router } from 'express';
import multer from 'multer';
import {
  getStoreSettings,
  updateStoreSettings,
  uploadHeroImage,
} from '../controllers/storeSettingsController';
import { protect, adminOnly } from '../middleware/auth';

const router = Router();
const upload = multer({ dest: '/tmp/' });

router.get('/', getStoreSettings);
router.patch('/', protect, adminOnly, updateStoreSettings);
router.post(
  '/upload-hero-image',
  protect,
  adminOnly,
  upload.single('image'),
  uploadHeroImage
);

export default router;
