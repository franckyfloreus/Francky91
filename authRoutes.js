import express from 'express';
import { register, login } from '../controllers/authController.js';
import { updatePin } from '../controllers/userController.js';
import auth from '../middleware/auth.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.post('/update-pin', auth, updatePin);


export default router;
