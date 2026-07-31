import { Router } from 'express';
import { createOrder, getOrders, getOrdersByGuestId, getOrderById } from '../controllers/orderController';
import { optionalAuth } from '../middleware/auth';
import { createOrderValidation } from '../validators/order';
import { handleValidation } from '../utils/validation';

const router = Router();

router.post('/', optionalAuth, createOrderValidation, handleValidation, createOrder);
router.get('/', optionalAuth, getOrders);
router.get('/lookup/:guestId', getOrdersByGuestId);
router.get('/:id', optionalAuth, getOrderById);

export default router;
