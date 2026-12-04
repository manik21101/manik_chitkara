const express = require('express');
const {
  register,
  login,
  getMe,
  updateAccount,
  forgotPassword,
  resetPassword
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { requireFields } = require('../middleware/validateMiddleware');

const router = express.Router();

router.post('/register', requireFields(['name', 'email', 'password']), register);
router.post('/login', requireFields(['email', 'password']), login);
router.get('/me', protect, getMe);
router.put('/profile', protect, updateAccount);
router.post('/forgot-password', requireFields(['email']), forgotPassword);
router.post('/reset-password/:token', requireFields(['password']), resetPassword);

module.exports = router;
