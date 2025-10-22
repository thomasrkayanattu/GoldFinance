import { Router } from 'express';
import {
  getDashboardStats,
  getMonthlyData,
  getLoanStatusDistribution,
  getRecentActivities,
  getAllUsers,
  getAllLoans,
  getAnalyticsData,
  getLoginVerifications,
  updateLoginVerification,
  getStaffRegistrations,
  updateStaffApproval,
} from '../controllers/admin.controller';
import { authenticateToken, requireRole } from '../middleware/auth';

const router = Router();

// All admin routes require authentication and admin role
router.use(authenticateToken);
router.use(requireRole('admin'));

// Dashboard endpoints
router.get('/dashboard/stats', getDashboardStats);
router.get('/dashboard/monthly-data', getMonthlyData);
router.get('/dashboard/loan-status', getLoanStatusDistribution);
router.get('/dashboard/activities', getRecentActivities);

// Management endpoints
router.get('/users', getAllUsers);
router.get('/loans', getAllLoans);

// Login verification endpoints
router.get('/login-verifications', getLoginVerifications);
router.put('/login-verifications/:userId', updateLoginVerification);

// Staff registration approval endpoints
router.get('/staff-registrations', getStaffRegistrations);
router.put('/staff-registrations/:userId', updateStaffApproval);

// Analytics endpoints
router.get('/analytics', getAnalyticsData);

export default router;
