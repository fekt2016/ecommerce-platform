import { Router } from 'express';
import {
  getAdminProducts,
  getDashboard,
  getAdminOrders,
  getAdminOrderById,
  updateOrderStatus,
  addTrackingEntry,
  getCustomers,
  getCustomerById,
  updateCustomer,
  sendPasswordReset,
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
router.post('/orders/:id/tracking', addTrackingEntry);
router.get('/customers', getCustomers);
router.get('/customers/:id', getCustomerById);
router.patch('/customers/:id', updateCustomer);
router.post('/customers/:id/send-reset', sendPasswordReset);
router.patch('/customers/:id/promote', promoteToAdmin);

export default router;
