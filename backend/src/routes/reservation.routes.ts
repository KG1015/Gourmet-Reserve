import { Router } from 'express';
import {
  createReservation,
  getMyReservations,
  cancelMyReservation,
  getAllReservations,
  updateReservation,
  cancelReservationAdmin,
} from '../controllers/reservation.controller';
import { authenticateToken, authorizeRoles } from '../middleware/auth';

const router = Router();

// All reservation operations require authentication
router.use(authenticateToken as any);

// Customer bookings routes
router.post('/', createReservation as any);
router.get('/my', getMyReservations as any);
router.put('/my/:id/cancel', cancelMyReservation as any);

// Admin-only reservation routes
router.get('/', authorizeRoles('admin') as any, getAllReservations as any);
router.put('/:id', authorizeRoles('admin') as any, updateReservation as any);
router.put('/:id/cancel', authorizeRoles('admin') as any, cancelReservationAdmin as any);

export default router;
