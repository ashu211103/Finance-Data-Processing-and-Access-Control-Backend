import { Router } from 'express';
import { register, login, getCurrentUser } from '../controllers/authController';
import { authenticate } from '../middleware/auth';
import { userValidation } from '../middleware/validation';

const router = Router();

router.post('/register', userValidation, register);
router.post('/login', login);
router.get('/me', authenticate, getCurrentUser);

export default router;