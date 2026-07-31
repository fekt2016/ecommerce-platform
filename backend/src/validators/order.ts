import { body } from 'express-validator';

export const createOrderValidation = [
  body('customerInformation.fullName').trim().notEmpty().withMessage('Full name is required'),
  body('customerInformation.phone').trim().notEmpty().withMessage('Phone is required'),
  body('customerInformation.email').isEmail().withMessage('Valid email is required'),
  body('fulfillmentMethod').isIn(['delivery', 'pickup']).withMessage('Fulfillment method must be delivery or pickup'),
  body('paymentMethod').isIn(['paystack', 'cash_on_delivery']).withMessage('Invalid payment method'),
  body('deliveryZoneId').optional({ values: 'falsy' }).isMongoId().withMessage('Invalid delivery zone'),
  body('shippingAddress.region').if(body('fulfillmentMethod').equals('delivery')).trim().notEmpty().withMessage('Region is required for delivery'),
  body('shippingAddress.city').if(body('fulfillmentMethod').equals('delivery')).trim().notEmpty().withMessage('City is required for delivery'),
  body('shippingAddress.area').if(body('fulfillmentMethod').equals('delivery')).trim().notEmpty().withMessage('Area is required for delivery'),
  body('items').optional().isArray().withMessage('Items must be an array'),
  body('items.*.productId').optional().isMongoId().withMessage('Invalid product ID'),
  body('items.*.quantity').optional().isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
];
