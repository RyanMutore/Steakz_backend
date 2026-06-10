import { Router } from 'express';
import { createOrder, getOrderById, listOrders, updateOrderStatus } from '../controllers/order.controller.js';
import { authorizeRoles, protect } from '../middlewares/auth.middleware.js';

const router = Router();

router.post('/', createOrder);
router.get('/', protect, authorizeRoles('ADMIN', 'HQ_MANAGER', 'BRANCH_MANAGER', 'CHEF', 'WAITER'), listOrders);
router.get('/:id', protect, authorizeRoles('ADMIN', 'HQ_MANAGER', 'BRANCH_MANAGER', 'CHEF', 'WAITER'), getOrderById);
router.patch('/:id/status', protect, authorizeRoles('ADMIN', 'HQ_MANAGER', 'BRANCH_MANAGER', 'CHEF', 'WAITER'), updateOrderStatus);

export default router;
