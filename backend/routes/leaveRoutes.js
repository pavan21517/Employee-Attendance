import express from 'express';
import {
  applyLeave, getMyLeaves, updateLeave, deleteLeave,
  getAllLeavesAdmin, approveRejectLeave,
} from '../controllers/leaveController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize, departmentGuard } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.route('/').post(protect, authorize('employee'), applyLeave);
router.get('/my-leaves', protect, authorize('employee'), getMyLeaves);
router.route('/:id').put(protect, authorize('employee'), updateLeave).delete(protect, authorize('employee'), deleteLeave);
router.get('/admin/all', protect, authorize('admin', 'superadmin'), departmentGuard, getAllLeavesAdmin);
router.patch('/admin/:id/action', protect, authorize('admin', 'superadmin'), departmentGuard, approveRejectLeave);

export default router;
