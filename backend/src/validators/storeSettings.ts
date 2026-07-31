import { body } from 'express-validator';

export const updateStoreSettingsValidation = [
  body('storeName').optional().trim().notEmpty().withMessage('Store name cannot be empty'),
  body('currency').optional().trim().isLength({ min: 3, max: 3 }).withMessage('Currency must be a 3-letter code'),
  body('deliveryEnabled').optional().isBoolean().withMessage('Must be a boolean'),
  body('pickupEnabled').optional().isBoolean().withMessage('Must be a boolean'),
  body('cashOnDeliveryEnabled').optional().isBoolean().withMessage('Must be a boolean'),
  body('paystackEnabled').optional().isBoolean().withMessage('Must be a boolean'),
  body('primaryColor').optional().trim().notEmpty().withMessage('Primary color cannot be empty'),
  body('secondaryColor').optional().trim().notEmpty().withMessage('Secondary color cannot be empty'),
  body('contactEmail').optional().isEmail().withMessage('Valid email is required'),
  body('phoneNumber').optional().trim(),
  body('description').optional().trim(),
  body('address').optional().trim(),
  body('logo').optional().trim(),
  body('favicon').optional().trim(),
  body('country').optional().trim(),
  body('pickupLocation').optional().trim(),
  body('pickupInstructions').optional().trim(),
  body('heroSlides').optional().isArray().withMessage('Hero slides must be an array'),
];
