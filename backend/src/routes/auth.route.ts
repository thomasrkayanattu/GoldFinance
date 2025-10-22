import { Router } from 'express';
import { register, login, getProfile, promoteToAdmin } from '../controllers/auth.controller';
import { authenticateToken } from '../middleware/auth';

const router = Router();

// Public routes
router.post('/register', register);
router.post('/login', login);
router.post('/promote-admin', promoteToAdmin);

// Protected routes
router.get('/profile', authenticateToken, getProfile);

export default router;
