const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const User = require('../models/User');

const JWT_SECRET = process.env.JWT_SECRET || 'expense_tracker_secret_key_12345';

// Configure Nodemailer Transporter
const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 465,
  secure: true,
  auth: {
    user: process.env.EMAIL_USER ? process.env.EMAIL_USER.trim().toLowerCase() : '',
    pass: process.env.EMAIL_PASS ? process.env.EMAIL_PASS.replace(/\s+/g, '').toLowerCase() : ''
  }
});

// Helper function to send OTP email
const sendOtpEmail = async (email, otp) => {
  console.log(`[AUTH] Generated 6-Digit OTP for ${email}: ${otp}`);
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.log('[AUTH] Nodemailer credentials not configured in environment variables.');
    return;
  }

  const mailOptions = {
    from: `"Expense Tracker" <${process.env.EMAIL_USER.trim()}>`,
    to: email,
    subject: 'Verification Code - Expense Tracker',
    html: `
      <div style="font-family: Arial, sans-serif; padding: 25px; color: #f8fafc; background-color: #0f172a; border-radius: 12px; border: 1px solid rgba(255,255,255,0.1);">
        <h2 style="color: #6366f1; font-size: 24px; margin-bottom: 10px;">Verify Your Account</h2>
        <p style="color: #cbd5e1; font-size: 16px;">Your 6-digit email verification code is:</p>
        <div style="font-size: 36px; font-weight: bold; letter-spacing: 6px; color: #10b981; margin: 20px 0; background: rgba(16, 185, 129, 0.1); padding: 15px; border-radius: 8px; text-align: center; display: inline-block;">${otp}</div>
        <p style="color: #94a3b8; font-size: 14px; margin-top: 15px;">This OTP will expire in 10 minutes. If you did not request this, please ignore this email.</p>
      </div>
    `
  };

  // Send email asynchronously in background so HTTP response is instant!
  transporter.sendMail(mailOptions)
    .then(info => console.log('[AUTH] Email sent successfully:', info.messageId))
    .catch(err => console.error('[AUTH] SMTP Error (non-blocking):', err.message));
};

// 1. SIGNUP Route
router.post('/signup', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    let existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser && existingUser.isVerified) {
      return res.status(400).json({ message: 'An account with this email already exists. Please login.' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 mins

    if (existingUser && !existingUser.isVerified) {
      existingUser.password = hashedPassword;
      existingUser.otp = otp;
      existingUser.otpExpires = otpExpires;
      await existingUser.save();
    } else {
      existingUser = new User({
        email: email.toLowerCase(),
        password: hashedPassword,
        otp,
        otpExpires
      });
      await existingUser.save();
    }

    await sendOtpEmail(existingUser.email, otp);

    res.status(200).json({ 
      message: 'Signup successful! OTP verification code sent to your email.', 
      email: existingUser.email,
      otpForTesting: otp // Included for instant testing feedback
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 2. VERIFY OTP Route
router.post('/verify-otp', async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) {
      return res.status(400).json({ message: 'Email and OTP are required.' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    if (user.otp !== otp || user.otpExpires < new Date()) {
      return res.status(400).json({ message: 'Invalid or expired OTP verification code.' });
    }

    user.isVerified = true;
    user.otp = undefined;
    user.otpExpires = undefined;
    await user.save();

    const token = jwt.sign({ id: user._id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });

    res.json({
      message: 'Email verified successfully!',
      token,
      user: { id: user._id, email: user.email }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 3. LOGIN Route
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(400).json({ message: 'Invalid email or password.' });
    }

    if (!user.isVerified) {
      return res.status(403).json({ 
        message: 'Account not verified. Please verify your email with OTP.',
        needsVerification: true,
        email: user.email
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid email or password.' });
    }

    const token = jwt.sign({ id: user._id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });

    res.json({
      message: 'Login successful!',
      token,
      user: { id: user._id, email: user.email }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 4. RESEND OTP Route
router.post('/resend-otp', async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.otp = otp;
    user.otpExpires = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    await sendOtpEmail(user.email, otp);

    res.json({ 
      message: 'New OTP code sent to your email.',
      otpForTesting: otp
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
