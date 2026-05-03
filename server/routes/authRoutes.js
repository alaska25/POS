const express = require('express');
const router = express.Router();
const User = require('../models/User');
const crypto = require('crypto');
const bcrypt = require('bcryptjs'); 
const sendEmail = require('../utils/sendEmail');

const { register, login, getMe, changePassword } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);
router.put('/password', protect, changePassword);

// FORGOT PASSWORD ROUTE
router.post('/forgot-password', async (req, res, next) => {
  try {
    const user = await User.findOne({ email: req.body.email });

    if (!user) {
      return res.status(404).json({ success: false, message: 'No user with that email' });
    }

    const resetToken = crypto.randomBytes(20).toString('hex');

    user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    user.resetPasswordExpire = Date.now() + 10 * 60 * 1000; 

    await user.save();

    const resetUrl = `http://localhost:3000/password-reset/${resetToken}`;
    const message = `Please click: \n\n ${resetUrl}`;

    // ✅ DEBUG LOGS GO INSIDE THE TRY BLOCK
    console.log('User found:', user.email);
    console.log('Attempting to send email with:', process.env.EMAIL_USER);

    try {
      await sendEmail({
        email: user.email,
        subject: 'Password Reset Request',
        message
      });
      console.log('Sending reset email to:', user.email);
      res.status(200).json({ success: true, message: 'Email sent' });
    } catch (err) {
      console.error('Email Error:', err.message); // Log the actual error to your terminal
      user.resetPasswordToken = undefined;
      user.resetPasswordExpire = undefined;
      await user.save();
      return res.status(500).json({ success: false, message: 'Email could not be sent' });
    }
  } catch (err) {
    next(err);
  }
});

// RESET PASSWORD ROUTE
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

    user.password = req.body.password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    
    await user.save();

    res.status(200).json({ success: true, message: 'Password updated successfully' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
