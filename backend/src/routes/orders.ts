import { Router } from 'express';
import { createOrder, getOrders, getOrdersByGuestId, getOrderById } from '../controllers/orderController';
import { protect, optionalAuth } from '../middleware/auth';

const router = Router();

router.post('/', optionalAuth, createOrder);
router.get('/', optionalAuth, getOrders);
router.get('/lookup/:guestId', getOrdersByGuestId);
router.get('/:id', getOrderById);

export default router;
