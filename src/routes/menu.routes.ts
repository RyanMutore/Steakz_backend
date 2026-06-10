import { Router } from 'express';
import { listMenu, getMenuItem, createMenuItem, updateMenuItem, deleteMenuItem } from '../controllers/menu.controller.js';
import { authorizeRoles, protect } from '../middlewares/auth.middleware.js';

const router = Router();

router.get('/', listMenu);
router.get('/:id', getMenuItem);
router.post('/', protect, authorizeRoles('ADMIN', 'HQ_MANAGER', 'BRANCH_MANAGER', 'CHEF'), createMenuItem);
router.patch('/:id', protect, authorizeRoles('ADMIN', 'HQ_MANAGER', 'BRANCH_MANAGER', 'CHEF'), updateMenuItem);
router.delete('/:id', protect, authorizeRoles('ADMIN', 'HQ_MANAGER', 'BRANCH_MANAGER', 'CHEF'), deleteMenuItem);

export default router;
