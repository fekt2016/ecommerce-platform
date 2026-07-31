import { Router } from 'express';
import {
  getProducts,
  getProductBySlug,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  uploadProductImages,
  deleteProductImage,
} from '../controllers/productController';
import { createProductValidation, updateProductValidation } from '../validators/product';
import { handleValidation } from '../utils/validation';
import { protect, adminOnly } from '../middleware/auth';
import { upload } from '../utils/upload';

const router = Router();

router.get('/', getProducts);
router.get('/:slug', getProductBySlug);
router.get('/id/:id', protect, adminOnly, getProductById);

router.post('/', protect, adminOnly, createProductValidation, handleValidation, createProduct);
router.patch('/:id', protect, adminOnly, updateProductValidation, handleValidation, updateProduct);
router.delete('/:id', protect, adminOnly, deleteProduct);
router.post(
  '/:id/images',
  protect,
  adminOnly,
  upload.array('images', 10),
  uploadProductImages
);
router.delete('/:id/images/:publicId', protect, adminOnly, deleteProductImage);

export default router;
