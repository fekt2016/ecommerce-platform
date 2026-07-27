import { body } from 'express-validator';

export const createCategoryValidation = [
  body('name').trim().notEmpty().withMessage('Category name is required'),
  body('slug').trim().notEmpty().withMessage('Slug is required'),
];

export const updateCategoryValidation = [
  body('name').optional().trim().notEmpty().withMessage('Category name cannot be empty'),
  body('slug').optional().trim().notEmpty().withMessage('Slug cannot be empty'),
];
