import { Router } from 'express';
import {
  createTransaction,
  getTransactions,
  getTransaction,
  updateTransaction,
  deleteTransaction
} from '../controllers/transactionController';
import { authenticate, authorize } from '../middleware/auth';
import { transactionValidation, paginationValidation } from '../middleware/validation';
import { UserRole } from '../types';

const router = Router();

router.use(authenticate);

// Viewers and Analysts can read, but only Analysts and Admins can write
router.post('/', 
  authorize(UserRole.ANALYST, UserRole.ADMIN),
  transactionValidation, 
  createTransaction
);

router.get('/', 
  paginationValidation,
  getTransactions
);

router.get('/:id', getTransaction);

router.put('/:id',
  authorize(UserRole.ANALYST, UserRole.ADMIN),
  updateTransaction
);

router.delete('/:id',
  authorize(UserRole.ANALYST, UserRole.ADMIN),
  deleteTransaction
);

export default router;