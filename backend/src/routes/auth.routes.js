const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const { authenticate } = require('../middlewares/auth');
const { validate } = require('../middlewares/validate');
const { authLimiter, passwordResetLimiter, otpLimiter } = require('../middlewares/rateLimiter');
const {
  registerEmployeeValidation,
  registerEmployerValidation,
  loginValidation,
  forgotPasswordValidation,
  resetPasswordValidation,
  verifyEmailValidation,
  verifyPhoneValidation,
  refreshTokenValidation
} = require('../validators/auth.validator');

/**
 * Authentication Routes
 * Base path: /api/auth
 */

// Public Routes

// Register (with rate limiting)
router.post(
  '/register/employee',
  authLimiter,
  registerEmployeeValidation,
  validate,
  authController.registerEmployee
);

router.post(
  '/register/employer',
  authLimiter,
  registerEmployerValidation,
  validate,
  authController.registerEmployer
);

// Login (with strict rate limiting)
router.post(
  '/login',
  authLimiter,
  loginValidation,
  validate,
  authController.login
);

// Password Management (with stricter rate limiting)
router.post(
  '/forgot-password',
  passwordResetLimiter,
  forgotPasswordValidation,
  validate,
  authController.forgotPassword
);

router.post(
  '/reset-password',
  passwordResetLimiter,
  resetPasswordValidation,
  validate,
  authController.resetPassword
);

// Token Refresh
router.post(
  '/refresh-token',
  refreshTokenValidation,
  validate,
  authController.refreshToken
);

// Email Verification
router.post(
  '/verify-email',
  otpLimiter,
  verifyEmailValidation,
  validate,
  authController.verifyEmail
);

// Protected Routes (require authentication)

// Logout
router.post('/logout', authenticate, authController.logout);

// Current User
router.get('/me', authenticate, authController.getCurrentUser);

// Phone Verification (with OTP rate limiting)
router.post('/send-phone-otp', authenticate, otpLimiter, authController.sendPhoneOTP);

router.post(
  '/verify-phone',
  authenticate,
  otpLimiter,
  verifyPhoneValidation,
  validate,
  authController.verifyPhone
);

module.exports = router;
