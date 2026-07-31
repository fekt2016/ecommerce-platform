import { body } from 'express-validator';

export const createDeliveryZoneValidation = [
  body('name').trim().notEmpty().withMessage('Zone name is required'),
  body('areas').isArray({ min: 1 }).withMessage('At least one area is required'),
  body('areas.*').trim().notEmpty().withMessage('Area cannot be empty'),
  body('deliveryFee').isFloat({ min: 0 }).withMessage('Delivery fee must be a non-negative number'),
  body('estimatedDeliveryTime').optional().trim().notEmpty().withMessage('Estimated delivery time cannot be empty'),
  body('isActive').optional().isBoolean().withMessage('isActive must be a boolean'),
];

export const updateDeliveryZoneValidation = [
  body('name').optional().trim().notEmpty().withMessage('Zone name cannot be empty'),
  body('areas').optional().isArray({ min: 1 }).withMessage('At least one area is required'),
  body('areas.*').optional().trim().notEmpty().withMessage('Area cannot be empty'),
  body('deliveryFee').optional().isFloat({ min: 0 }).withMessage('Delivery fee must be a non-negative number'),
  body('estimatedDeliveryTime').optional().trim(),
  body('isActive').optional().isBoolean().withMessage('isActive must be a boolean'),
];
