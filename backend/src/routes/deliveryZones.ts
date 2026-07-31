import { Router } from 'express';
import {
  getDeliveryZones,
  getAllDeliveryZones,
  createDeliveryZone,
  updateDeliveryZone,
  deleteDeliveryZone,
} from '../controllers/deliveryZoneController';
import { protect, adminOnly } from '../middleware/auth';
import { createDeliveryZoneValidation, updateDeliveryZoneValidation } from '../validators/deliveryZone';
import { handleValidation } from '../utils/validation';

const router = Router();

router.get('/', getDeliveryZones);
router.get('/all', protect, adminOnly, getAllDeliveryZones);
router.post('/', protect, adminOnly, createDeliveryZoneValidation, handleValidation, createDeliveryZone);
router.patch('/:id', protect, adminOnly, updateDeliveryZoneValidation, handleValidation, updateDeliveryZone);
router.delete('/:id', protect, adminOnly, deleteDeliveryZone);

export default router;
