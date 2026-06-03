import express from 'express';
import { getEmployeeDashboardStats, getAdminDashboardStats } from '../controllers/dashboardController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize, departmentGuard } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.get('/employee/stats', protect, authorize('employee'), getEmployeeDashboardStats);
router.get('/admin/stats', protect, authorize('admin', 'superadmin'), departmentGuard, getAdminDashboardStats);

export default router;
