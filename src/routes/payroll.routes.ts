import { Router } from 'express';
import { createPayroll, listPayrolls, updatePayroll } from '../controllers/payroll.controller.js';
import { authorizeRoles, protect } from '../middlewares/auth.middleware.js';

const router = Router();

router.get('/', protect, authorizeRoles('ADMIN', 'HQ_MANAGER', 'BRANCH_MANAGER'), listPayrolls);
router.post('/', protect, authorizeRoles('ADMIN', 'HQ_MANAGER', 'BRANCH_MANAGER'), createPayroll);
router.patch('/:id', protect, authorizeRoles('ADMIN', 'HQ_MANAGER', 'BRANCH_MANAGER'), updatePayroll);

export default router;
