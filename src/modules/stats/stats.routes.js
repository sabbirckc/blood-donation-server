import { Router } from 'express';
import { requireRole, verifyToken } from '../../middlewares/auth.middleware.js';
import { getChartStats, getDashboardStats } from './stats.controller.js';

const router = Router();

router.get('/summary', verifyToken, requireRole('admin', 'volunteer'), getDashboardStats);
router.get('/charts', verifyToken, requireRole('admin', 'volunteer'), getChartStats);

export default router;
