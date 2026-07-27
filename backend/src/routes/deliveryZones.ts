import { Router } from 'express';
import {
  getDeliveryZones,
  getAllDeliveryZones,
  createDeliveryZone,
  updateDeliveryZone,
  deleteDeliveryZone,
} from '../controllers/deliveryZoneController';
import { protect, adminOnly } from '../middleware/auth';

const router = Router();

router.get('/', getDeliveryZones);
router.get('/all', protect, adminOnly, getAllDeliveryZones);
router.post('/', protect, adminOnly, createDeliveryZone);
router.patch('/:id', protect, adminOnly, updateDeliveryZone);
router.delete('/:id', protect, adminOnly, deleteDeliveryZone);

export default router;
