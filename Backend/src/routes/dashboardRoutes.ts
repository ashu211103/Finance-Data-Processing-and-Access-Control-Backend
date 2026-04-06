import { Router } from 'express';
import { getDashboardSummary, getCategoryBreakdown } from '../controllers/dashboardController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);
router.get('/summary', getDashboardSummary);
router.get('/category-breakdown', getCategoryBreakdown);

export default router;