const express  = require('express');
const router   = express.Router();
const User     = require('../models/User');
const crypto   = require('crypto');
const bcrypt   = require('bcryptjs');
const sendEmail = require('../utils/sendEmail');
const admin    = require('../config/firebaseAdmin');

const { register, login, getMe, changePassword } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

router.post('/register', register);
router.post('/login',    login);
router.get('/me',        protect, getMe);
router.put('/password',  protect, changePassword);

// ─── Google Login ─────────────────────────────────────────────────────────────
router.post('/google', async (req, res, next) => {
  try {
    const { idToken } = req.body;

    if (!idToken) {
      return res.status(400).json({ success: false, message: 'ID token is required' });
    }

    // 1. Verify the Firebase ID token
    const decoded = await admin.auth().verifyIdToken(idToken);
    const { email, name, uid } = decoded;

    // 2. Find existing user or create a new one
    let user = await User.findOne({ email });

    if (!user) {
      // New Google user — create with a random unusable password
      const randomPassword = crypto.randomBytes(32).toString('hex');
      user = await User.create({
        name:     name || email.split('@')[0],
        email,
        password: randomPassword,
        role:     'cashier', // default role for Google sign-ins
        isActive: true,
      });
    }

    // 3. Update lastLogin
    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });

    // 4. Issue your app's own JWT (same shape as normal login)
    const token = user.getSignedToken();

    res.status(200).json({
      success: true,
      token,
      user: {
        _id:      user._id,
        name:     user.name,
        email:    user.email,
        role:     user.role,
        isActive: user.isActive,
      },
    });

  } catch (err) {
    // Firebase token verification failure
    if (err.code?.startsWith('auth/')) {
      return res.status(401).json({ success: false, message: 'Invalid Google token' });
    }
    next(err);
  }
});

// ─── Forgot Password ──────────────────────────────────────────────────────────
router.post('/forgot-password', async (req, res, next) => {
  try {
    const user = await User.findOne({ email: req.body.email });

    if (!user) {
      return res.status(404).json({ success: false, message: 'No user with that email' });
    }

    const resetToken = crypto.randomBytes(20).toString('hex');

    user.resetPasswordToken  = crypto.createHash('sha256').update(resetToken).digest('hex');
    user.resetPasswordExpire = Date.now() + 10 * 60 * 1000;

    await user.save();

    const resetUrl = `http://localhost:3000/password-reset/${resetToken}`;
    const message  = `Please click: \n\n ${resetUrl}`;

    console.log('User found:', user.email);
    console.log('Attempting to send email with:', process.env.EMAIL_USER);

    try {
      await sendEmail({ email: user.email, subject: 'Password Reset Request', message });
      console.log('Sending reset email to:', user.email);
      res.status(200).json({ success: true, message: 'Email sent' });
    } catch (err) {
      console.error('Email Error:', err.message);
      user.resetPasswordToken  = undefined;
      user.resetPasswordExpire = undefined;
      await user.save();
      return res.status(500).json({ success: false, message: 'Email could not be sent' });
    }
  } catch (err) {
    next(err);
  }
});

// ─── Reset Password ───────────────────────────────────────────────────────────
router.put('/reset-password/:resetToken', async (req, res, next) => {
  try {
    const resetPasswordToken = crypto
      .createHash('sha256')
      .update(req.params.resetToken)
      .digest('hex');

    const user = await User.findOne({
      resetPasswordToken,
      resetPasswordExpire: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ success: false, message: 'Invalid or expired token' });
    }

    user.password            = req.body.password;
    user.resetPasswordToken  = undefined;
    user.resetPasswordExpire = undefined;

    await user.save();

    res.status(200).json({ success: true, message: 'Password updated successfully' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;