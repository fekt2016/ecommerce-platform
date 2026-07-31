import { Router } from 'express';
import { register, login, logout, getMe, resetPassword, changePassword } from '../controllers/authController';
import { registerValidation, loginValidation, changePasswordValidation } from '../validators/auth';
import { handleValidation } from '../utils/validation';
import { protect } from '../middleware/auth';

const router = Router();

router.post('/register', registerValidation, handleValidation, register);
router.post('/login', loginValidation, handleValidation, login);
router.post('/logout', logout);
router.post('/reset-password/:token', resetPassword);
router.get('/me', protect, getMe);
router.put('/change-password', protect, changePasswordValidation, handleValidation, changePassword);

export default router;
