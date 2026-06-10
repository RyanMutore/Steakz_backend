import { Router } from 'express';
import { getBranchReport, getCompanyReport } from '../controllers/report.controller.js';
import { authorizeRoles, protect } from '../middlewares/auth.middleware.js';

const router = Router();

router.get('/branch/:branchId', protect, authorizeRoles('ADMIN', 'HQ_MANAGER', 'BRANCH_MANAGER'), getBranchReport);
router.get('/company', protect, authorizeRoles('ADMIN', 'HQ_MANAGER'), getCompanyReport);

export default router;
