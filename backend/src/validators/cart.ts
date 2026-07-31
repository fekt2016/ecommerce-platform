import { body } from 'express-validator';

export const addToCartValidation = [
  body('productId').isMongoId().withMessage('Invalid product ID'),
  body('quantity').optional().isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
  body('variant').optional().isObject().withMessage('Variant must be an object'),
];

export const updateCartItemValidation = [
  body('quantity').isInt({ min: 0 }).withMessage('Quantity must be 0 or more'),
];
