import { Router } from 'express';
import { approveLoan, completeLoan, getMyLoans, listLoans, rejectLoan, submitLoan, makePayment } from '../controllers/loan.controller';
import { authenticateToken, requireRole } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticateToken);

// Customer
router.post('/submit', submitLoan);
router.get('/me', getMyLoans);
router.post('/payment', makePayment);

// Staff
router.get('/', requireRole('staff'), listLoans);
router.post('/:id/approve', requireRole('staff'), approveLoan);
router.post('/:id/reject', requireRole('staff'), rejectLoan);
router.post('/:id/complete', requireRole('staff'), completeLoan);

export default router;
