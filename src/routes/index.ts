import { Router } from 'express';
import authRoutes from './auth.routes.js';
import branchRoutes from './branch.routes.js';
import menuRoutes from './menu.routes.js';
import orderRoutes from './order.routes.js';
import reservationRoutes from './reservation.routes.js';
import reportRoutes from './report.routes.js';
import expenseRoutes from './expense.routes.js';
import userRoutes from './user.routes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/branches', branchRoutes);
router.use('/menu', menuRoutes);
router.use('/orders', orderRoutes);
router.use('/reservations', reservationRoutes);
router.use('/reports', reportRoutes);
router.use('/expenses', expenseRoutes);
router.use('/users', userRoutes);

export default router;
