import { Router } from 'express';
import {
  createInventory,
  listInventory,
  updateInventory,
  deleteInventory,
} from '../controllers/inventory.controller.js';
import { authorizeRoles, protect } from '../middlewares/auth.middleware.js';

const router = Router();

router.get('/', protect, authorizeRoles('ADMIN', 'HQ_MANAGER', 'BRANCH_MANAGER', 'CHEF'), listInventory);
router.post('/', protect, authorizeRoles('ADMIN', 'HQ_MANAGER', 'BRANCH_MANAGER', 'CHEF'), createInventory);
router.patch('/:id', protect, authorizeRoles('ADMIN', 'HQ_MANAGER', 'BRANCH_MANAGER', 'CHEF'), updateInventory);
router.delete('/:id', protect, authorizeRoles('ADMIN', 'HQ_MANAGER', 'BRANCH_MANAGER', 'CHEF'), deleteInventory);

export default router;
