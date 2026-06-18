import express from 'express';
import { registerUser, loginUser, getUserData, getCars } from '../controllers/userController.js';
import { sendOtp, verifyOtp } from '../controllers/otpController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/data', protect, getUserData);
router.get('/cars', getCars);

router.post('/send-otp', sendOtp);
router.post('/verify-otp', verifyOtp);

export default router;
