import { Router } from 'express';
import {
  getCartHandler,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
  guestSignOut,
} from '../controllers/cartController';
import { optionalAuth } from '../middleware/auth';
import { addToCartValidation, updateCartItemValidation } from '../validators/cart';
import { handleValidation } from '../utils/validation';

const router = Router();

router.get('/', optionalAuth, getCartHandler);
router.post('/items', optionalAuth, addToCartValidation, handleValidation, addToCart);
router.patch('/items/:productId', optionalAuth, updateCartItemValidation, handleValidation, updateCartItem);
router.delete('/items/:productId', optionalAuth, removeFromCart);
router.delete('/', optionalAuth, clearCart);
router.post('/sign-out', guestSignOut);

export default router;
