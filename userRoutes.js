import express from 'express';
import { getBalance, transferMoney, getTransactions, depositMoney } from '../controllers/userController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { updatePin } from '../controllers/userController.js';
import auth from '../middleware/auth.js';

const router = express.Router();

router.get('/balance', authenticate, getBalance);
router.post('/transfer', authenticate, transferMoney);
router.get('/transactions', authenticate, getTransactions);
router.post('/deposit', authenticate, depositMoney);
router.post('/update-pin', auth, updatePin);


export default router;
