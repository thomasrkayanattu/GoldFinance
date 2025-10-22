import { Router } from 'express';
import { approveKyc, getMyKyc, listKyc, rejectKyc, submitKyc } from '../controllers/kyc.controller';
import { authenticateToken, requireRole } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticateToken);

// Customer
router.post('/submit', submitKyc);
router.get('/me', getMyKyc);

// Staff
router.get('/', requireRole('staff'), listKyc);
router.post('/:id/approve', requireRole('staff'), approveKyc);
router.post('/:id/reject', requireRole('staff'), rejectKyc);

export default router;
