import { Router } from 'express';
import authRouter from './auth.route';
import healthRouter from './health.route';
import kycRouter from './kyc.route';
import loanRouter from './loan.route';
import notificationRouter from './notification.route';
import adminRouter from './admin.route';

const router = Router();

router.use('/auth', authRouter);
router.use('/health', healthRouter);
router.use('/kyc', kycRouter);
router.use('/loans', loanRouter);
router.use('/notifications', notificationRouter);
router.use('/admin', adminRouter);

export default router;
