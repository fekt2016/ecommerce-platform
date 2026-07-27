import { Router } from 'express';
import {
  getAdminProducts,
  getDashboard,
  getAdminOrders,
  getAdminOrderById,
  updateOrderStatus,
  getCustomers,
  getCustomerById,
  promoteToAdmin,
} from '../controllers/adminController';
import { protect, adminOnly } from '../middleware/auth';

const router = Router();

router.use(protect, adminOnly);

router.get('/products', getAdminProducts);
router.get('/dashboard', getDashboard);
router.get('/orders', getAdminOrders);
router.get('/orders/:id', getAdminOrderById);
router.patch('/orders/:id/status', updateOrderStatus);
router.get('/customers', getCustomers);
router.get('/customers/:id', getCustomerById);
router.patch('/customers/:id/promote', promoteToAdmin);

export default router;
