import { Router } from 'express';
import { createReservation, getReservations, updateReservation, cancelReservation } from '../controllers/reservation.controller.js';
import { authorizeRoles, protect } from '../middlewares/auth.middleware.js';

const router = Router();

router.post('/', protect, createReservation);
router.get('/', protect, authorizeRoles('ADMIN', 'HQ_MANAGER', 'BRANCH_MANAGER', 'WAITER', 'CUSTOMER'), getReservations);
router.patch('/:id', protect, authorizeRoles('ADMIN', 'HQ_MANAGER', 'BRANCH_MANAGER'), updateReservation);
router.delete('/:id', protect, authorizeRoles('ADMIN', 'HQ_MANAGER', 'BRANCH_MANAGER'), cancelReservation);

export default router;
