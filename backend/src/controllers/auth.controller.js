const { User, EmployeeProfile, EmployerProfile } = require('../models');
const { generateTokens, verifyRefreshToken, generateResetToken, generateVerificationToken } = require('../utils/jwt');
const { generateOTPWithExpiry, verifyOTP } = require('../utils/otp');
const logger = require('../utils/logger');

/**
 * Authentication Controller
 * Handles user registration, login, logout, and password management
 */

/**
 * @desc    Register new employee
 * @route   POST /api/auth/register/employee
 * @access  Public
 */
const registerEmployee = async (req, res) => {
  try {
    const { email, phone, password, firstName, lastName } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ email }, { phone }]
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: existingUser.email === email 
          ? 'Email already registered' 
          : 'Phone number already registered'
      });
    }

    // Create user
    const user = new User({
      email,
      phone,
      password,
      userType: 'employee',
      profile: {
        firstName,
        lastName
      }
    });

    await user.save();

    // Create employee profile
    const employeeProfile = new EmployeeProfile({
      userId: user._id
    });

    await employeeProfile.save();

    // Generate verification token
    const verificationToken = generateVerificationToken(user);

    // TODO: Send verification email
    logger.info(`Verification token for ${email}: ${verificationToken}`);

    // Generate tokens
    const tokens = generateTokens(user);

    // Return response (without password)
    const userResponse = user.toObject();
    delete userResponse.password;

    res.status(201).json({
      success: true,
      message: 'Employee registered successfully',
      data: {
        user: userResponse,
        tokens
      }
    });

  } catch (error) {
    logger.error('Register employee error:', error);
    res.status(500).json({
      success: false,
      message: 'Registration failed',
      error: error.message
    });
  }
};

/**
 * @desc    Register new employer
 * @route   POST /api/auth/register/employer
 * @access  Public
 */
const registerEmployer = async (req, res) => {
  try {
    const { email, phone, password, firstName, lastName, companyName } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ email }, { phone }]
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: existingUser.email === email 
          ? 'Email already registered' 
          : 'Phone number already registered'
      });
    }

    // Create user
    const user = new User({
      email,
      phone,
      password,
      userType: 'employer',
      profile: {
        firstName,
        lastName
      }
    });

    await user.save();

    // Create employer profile
    const employerProfile = new EmployerProfile({
      userId: user._id,
      companyName
    });

    await employerProfile.save();

    // Generate verification token
    const verificationToken = generateVerificationToken(user);

    // TODO: Send verification email
    logger.info(`Verification token for ${email}: ${verificationToken}`);

    // Generate tokens
    const tokens = generateTokens(user);

    // Return response
    const userResponse = user.toObject();
    delete userResponse.password;

    res.status(201).json({
      success: true,
      message: 'Employer registered successfully',
      data: {
        user: userResponse,
        tokens
      }
    });

  } catch (error) {
    logger.error('Register employer error:', error);
    res.status(500).json({
      success: false,
      message: 'Registration failed',
      error: error.message
    });
  }
};

/**
 * @desc    Login user
 * @route   POST /api/auth/login
 * @access  Public
 */
const login = async (req, res) => {
  try {
    const { emailOrPhone, password } = req.body;

    // Find user by email or phone
    const user = await User.findByCredentials(emailOrPhone);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Check if account is active
    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Account has been deactivated'
      });
    }

    // Verify password
    const isPasswordValid = await user.comparePassword(password);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Update last login
    user.lastLoginAt = new Date();
    await user.save();

    // Generate tokens
    const tokens = generateTokens(user);

    // Return response
    const userResponse = user.toObject();
    delete userResponse.password;

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: userResponse,
        tokens
      }
    });

  } catch (error) {
    logger.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Login failed',
      error: error.message
    });
  }
};

/**
 * @desc    Logout user
 * @route   POST /api/auth/logout
 * @access  Private
 */
const logout = async (req, res) => {
  try {
    // In JWT, logout is handled client-side by removing token
    // Optionally, implement token blacklist here

    res.json({
      success: true,
      message: 'Logout successful'
    });

  } catch (error) {
    logger.error('Logout error:', error);
    res.status(500).json({
      success: false,
      message: 'Logout failed'
    });
  }
};

/**
 * @desc    Refresh access token
 * @route   POST /api/auth/refresh-token
 * @access  Public
 */
const refreshToken = async (req, res) => {
  try {
    const { refreshToken: token } = req.body;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Refresh token required'
      });
    }

    // Verify refresh token
    const decoded = verifyRefreshToken(token);

    // Find user
    const user = await User.findById(decoded.id);

    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'User not found or inactive'
      });
    }

    // Generate new tokens
    const tokens = generateTokens(user);

    res.json({
      success: true,
      message: 'Token refreshed successfully',
      data: { tokens }
    });

  } catch (error) {
    logger.error('Refresh token error:', error);
    res.status(401).json({
      success: false,
      message: 'Invalid or expired refresh token'
    });
  }
};

/**
 * @desc    Forgot password - send reset link
 * @route   POST /api/auth/forgot-password
 * @access  Public
 */
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    // Find user
    const user = await User.findOne({ email });

    if (!user) {
      // Don't reveal if user exists or not
      return res.json({
        success: true,
        message: 'If email exists, password reset link has been sent'
      });
    }

    // Generate reset token
    const resetToken = generateResetToken(user);

    // Save reset token to user
    user.resetPasswordToken = resetToken;
    user.resetPasswordExpire = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
    await user.save();

    // TODO: Send reset email
    logger.info(`Password reset token for ${email}: ${resetToken}`);

    res.json({
      success: true,
      message: 'Password reset link sent to email'
    });

  } catch (error) {
    logger.error('Forgot password error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to process request'
    });
  }
};

/**
 * @desc    Reset password
 * @route   POST /api/auth/reset-password
 * @access  Public
 */
const resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;

    // Find user with valid reset token
    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpire: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired reset token'
      });
    }

    // Update password
    user.password = newPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    res.json({
      success: true,
      message: 'Password reset successful'
    });

  } catch (error) {
    logger.error('Reset password error:', error);
    res.status(500).json({
      success: false,
      message: 'Password reset failed'
    });
  }
};

/**
 * @desc    Verify email
 * @route   POST /api/auth/verify-email
 * @access  Public
 */
const verifyEmail = async (req, res) => {
  try {
    const { token } = req.body;

    // Verify token and extract user ID
    const decoded = verifyRefreshToken(token);

    if (decoded.purpose !== 'email_verification') {
      return res.status(400).json({
        success: false,
        message: 'Invalid verification token'
      });
    }

    // Find and update user
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    user.isEmailVerified = true;
    await user.save();

    res.json({
      success: true,
      message: 'Email verified successfully'
    });

  } catch (error) {
    logger.error('Verify email error:', error);
    res.status(400).json({
      success: false,
      message: 'Email verification failed'
    });
  }
};

/**
 * @desc    Send phone OTP
 * @route   POST /api/auth/send-phone-otp
 * @access  Private
 */
const sendPhoneOTP = async (req, res) => {
  try {
    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Generate OTP
    const { otp, expiresAt } = generateOTPWithExpiry(10); // 10 minutes

    // Save OTP to user
    user.phoneOTP = otp;
    user.phoneOTPExpire = expiresAt;
    await user.save();

    // TODO: Send OTP via SMS
    logger.info(`Phone OTP for ${user.phone}: ${otp}`);

    res.json({
      success: true,
      message: 'OTP sent to phone number'
    });

  } catch (error) {
    logger.error('Send phone OTP error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send OTP'
    });
  }
};

/**
 * @desc    Verify phone OTP
 * @route   POST /api/auth/verify-phone
 * @access  Private
 */
const verifyPhone = async (req, res) => {
  try {
    const { otp } = req.body;

    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Verify OTP
    const isValid = verifyOTP(otp, user.phoneOTP, user.phoneOTPExpire);

    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired OTP'
      });
    }

    // Update user
    user.isPhoneVerified = true;
    user.phoneOTP = undefined;
    user.phoneOTPExpire = undefined;
    await user.save();

    res.json({
      success: true,
      message: 'Phone verified successfully'
    });

  } catch (error) {
    logger.error('Verify phone error:', error);
    res.status(500).json({
      success: false,
      message: 'Phone verification failed'
    });
  }
};

/**
 * @desc    Get current user
 * @route   GET /api/auth/me
 * @access  Private
 */
const getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Get user profile based on type
    let profile = null;
    if (user.userType === 'employee') {
      profile = await EmployeeProfile.findOne({ userId: user._id });
    } else if (user.userType === 'employer') {
      profile = await EmployerProfile.findOne({ userId: user._id });
    }

    res.json({
      success: true,
      data: {
        user,
        profile
      }
    });

  } catch (error) {
    logger.error('Get current user error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user'
    });
  }
};

module.exports = {
  registerEmployee,
  registerEmployer,
  login,
  logout,
  refreshToken,
  forgotPassword,
  resetPassword,
  verifyEmail,
  sendPhoneOTP,
  verifyPhone,
  getCurrentUser
};
