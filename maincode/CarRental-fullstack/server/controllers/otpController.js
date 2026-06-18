import nodemailer from 'nodemailer';
import crypto from 'crypto';
import Otp from '../models/Otp.js';

// Nodemailer transporter configuration
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.SMTP_EMAIL,
    pass: process.env.SMTP_PASSWORD,
  },
});

// Generate 6-digit OTP
function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// Send OTP email
export const sendOtp = async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ success: false, message: 'Email is required' });

  try {
    const otpCode = generateOTP();

    // Hash OTP
    const hash = crypto.createHash('sha256').update(otpCode).digest('hex');

    // Save or update OTP in DB with timestamp
    await Otp.findOneAndUpdate(
      { email },
      { otp: hash, createdAt: Date.now() },
      { upsert: true, new: true }
    );

    // Send OTP email
    await transporter.sendMail({
      from: process.env.SMTP_EMAIL,
      to: email,
      subject: 'Your OTP code',
      text: `Your OTP for email verification is: ${otpCode}`,
    });

    res.json({ success: true, message: 'OTP sent to email' });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: 'Failed to send OTP' });
  }
};

// Verify OTP
export const verifyOtp = async (req, res) => {
  const { email, otp } = req.body;
  if (!email || !otp) return res.status(400).json({ success: false, message: 'Email and OTP required' });

  try {
    const record = await Otp.findOne({ email });
    if (!record) return res.status(400).json({ success: false, message: 'OTP expired or not found' });

    const now = Date.now();
    if (now - record.createdAt.getTime() > 10 * 60 * 1000) { // 10min expiry
      await Otp.deleteOne({ email });
      return res.status(400).json({ success: false, message: 'OTP expired' });
    }

    const hashedOtp = crypto.createHash('sha256').update(otp).digest('hex');
    if (hashedOtp !== record.otp) {
      return res.status(400).json({ success: false, message: 'Invalid OTP' });
    }

    await Otp.deleteOne({ email });

    res.json({ success: true, message: 'OTP verified' });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: 'OTP verification failed' });
  }
};

