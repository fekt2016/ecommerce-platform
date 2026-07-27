import { Router } from 'express';
import {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
  guestSignOut,
} from '../controllers/cartController';
import { optionalAuth } from '../middleware/auth';

const router = Router();

router.get('/', optionalAuth, getCart);
router.post('/items', optionalAuth, addToCart);
router.patch('/items/:productId', optionalAuth, updateCartItem);
router.delete('/items/:productId', optionalAuth, removeFromCart);
router.delete('/', optionalAuth, clearCart);
router.post('/sign-out', guestSignOut);

export default router;
