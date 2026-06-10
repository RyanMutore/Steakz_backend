import { Router } from 'express';
import { createBranch, getBranches, getBranchDetails, deleteBranch } from '../controllers/branch.controller.js';
import { authorizeRoles, protect } from '../middlewares/auth.middleware.js';

const router = Router();

router.get('/', getBranches);
router.get('/:id', getBranchDetails);
router.post('/', protect, authorizeRoles('ADMIN'), createBranch);
router.delete('/:id', protect, authorizeRoles('ADMIN'), deleteBranch);

export default router;
