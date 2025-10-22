import { Router } from 'express';
import { 
  getMyNotifications, 
  getUnreadCount, 
  markAsRead, 
  markAllAsRead,
  deleteNotification 
} from '../controllers/notification.controller';
import { emailController } from '../controllers/email.controller';
import { authenticateToken, isAdmin } from '../middleware/auth';
import { body } from 'express-validator';
import { validateRequest } from '../middleware/validate-request';

const router = Router();

// All notification routes require authentication
router.use(authenticateToken);

// Notification routes
router.get('/', getMyNotifications);
router.get('/unread-count', getUnreadCount);
router.put('/:id/read', markAsRead);
router.put('/mark-all-read', markAllAsRead);
router.delete('/:id', deleteNotification);

// Email notification routes (admin only)
router.post(
  '/email/kyc-verified',
  isAdmin,
  [
    body('email').isEmail().withMessage('Valid email is required'),
    body('name').notEmpty().withMessage('Name is required')
  ],
  validateRequest,
  emailController.sendKycVerifiedEmail
);

router.post(
  '/email/loan-approved',
  isAdmin,
  [
    body('email').isEmail().withMessage('Valid email is required'),
    body('name').notEmpty().withMessage('Name is required'),
    body('appointmentDate').isISO8601().withMessage('Valid appointment date is required'),
    body('location').notEmpty().withMessage('Location is required')
  ],
  validateRequest,
  emailController.sendLoanVerifiedEmail
);

router.post(
  '/email/emi-reminder',
  [
    body('email').isEmail().withMessage('Valid email is required'),
    body('name').notEmpty().withMessage('Name is required'),
    body('amount').isNumeric().withMessage('Valid amount is required'),
    body('dueDate').isISO8601().withMessage('Valid due date is required')
  ],
  validateRequest,
  emailController.sendEmiReminder
);

router.post(
  '/email/staff-approved',
  isAdmin,
  [
    body('email').isEmail().withMessage('Valid email is required'),
    body('name').notEmpty().withMessage('Name is required')
  ],
  validateRequest,
  emailController.sendStaffRegistrationApproved
);

export default router;
