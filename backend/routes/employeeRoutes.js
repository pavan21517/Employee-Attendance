import express from 'express';
import {
  getEmployees,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  getEmployeeById,
  toggleEmployeeStatus,
} from '../controllers/employeeController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize, departmentGuard } from '../middleware/roleMiddleware.js';

const router = express.Router();

router
  .route('/')
  .get(protect, authorize('admin', 'superadmin'), departmentGuard, getEmployees)
  .post(protect, authorize('superadmin'), createEmployee);

router
  .route('/:id')
  .get(protect, authorize('admin', 'superadmin'), departmentGuard, getEmployeeById)
  .put(protect, authorize('superadmin'), updateEmployee)
  .delete(protect, authorize('superadmin'), deleteEmployee);

router.patch('/:id/toggle-status', protect, authorize('superadmin'), toggleEmployeeStatus);

export default router;
