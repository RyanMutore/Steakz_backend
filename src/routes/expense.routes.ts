import { Router } from 'express';
import { createExpense, listExpenses, updateExpense } from '../controllers/expense.controller.js';
import { authorizeRoles, protect } from '../middlewares/auth.middleware.js';

const router = Router();

router.get('/', protect, authorizeRoles('ADMIN', 'HQ_MANAGER', 'BRANCH_MANAGER'), listExpenses);
router.post('/', protect, authorizeRoles('ADMIN', 'HQ_MANAGER', 'BRANCH_MANAGER'), createExpense);
router.patch('/:id', protect, authorizeRoles('ADMIN', 'HQ_MANAGER', 'BRANCH_MANAGER'), updateExpense);

export default router;
