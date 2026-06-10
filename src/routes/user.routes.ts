import { Router } from 'express';
import {
  createUser,
  deleteUser,
  getUserById,
  listUsers,
  updateUserRole,
  updateUser,
} from '../controllers/user.controller.js';
import { authorizeRoles, protect } from '../middlewares/auth.middleware.js';

const router = Router();

router.post('/', protect, authorizeRoles('ADMIN'), createUser);
router.get('/', protect, authorizeRoles('ADMIN', 'HQ_MANAGER'), listUsers);
router.get('/:id', protect, authorizeRoles('ADMIN', 'HQ_MANAGER', 'BRANCH_MANAGER'), getUserById);
router.patch('/:id/role', protect, authorizeRoles('ADMIN'), updateUserRole);
router.patch('/:id', protect, authorizeRoles('ADMIN'), updateUser);
router.delete('/:id', protect, authorizeRoles('ADMIN'), deleteUser);

export default router;
