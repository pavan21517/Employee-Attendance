import express from 'express';
import {
  checkIn,
  checkOut,
  getTodayAttendance,
  getMyAttendanceHistory,
  getAllAttendance,
} from '../controllers/attendanceController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize, departmentGuard } from '../middleware/roleMiddleware.js';

const router = express.Router();

// Employee routes
router.post('/check-in', protect, authorize('employee'), checkIn);
router.post('/check-out', protect, authorize('employee'), checkOut);
router.get('/today', protect, authorize('employee'), getTodayAttendance);
router.get('/my-history', protect, authorize('employee'), getMyAttendanceHistory);

// Admin routes
router.get('/admin/all', protect, authorize('admin', 'superadmin'), departmentGuard, getAllAttendance);

export default router;
