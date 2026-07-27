import { Router } from 'express';
import {
  getCategories,
  getAllCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../controllers/categoryController';
import { createCategoryValidation, updateCategoryValidation } from '../validators/category';
import { handleValidation } from '../utils/validation';
import { protect, adminOnly } from '../middleware/auth';

const router = Router();

router.get('/', getCategories);
router.get('/all', protect, adminOnly, getAllCategories);

router.post('/', protect, adminOnly, createCategoryValidation, handleValidation, createCategory);
router.patch('/:id', protect, adminOnly, updateCategoryValidation, handleValidation, updateCategory);
router.delete('/:id', protect, adminOnly, deleteCategory);

export default router;
