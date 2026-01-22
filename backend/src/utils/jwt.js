const jwt = require('jsonwebtoken');
const config = require('../config/env');

/**
 * JWT Utility Functions
 * Handles token generation, verification, and management
 */

/**
 * Generate Access Token
 * @param {Object} payload - Data to encode in token
 * @returns {String} JWT access token
 */
const generateAccessToken = (payload) => {
  return jwt.sign(payload, config.jwt.secret, {
    expiresIn: config.jwt.expire
  });
};

/**
 * Generate Refresh Token
 * @param {Object} payload - Data to encode in token
 * @returns {String} JWT refresh token
 */
const generateRefreshToken = (payload) => {
  return jwt.sign(payload, config.jwt.refreshSecret, {
    expiresIn: config.jwt.refreshExpire
  });
};

/**
 * Generate Both Tokens
 * @param {Object} user - User object
 * @returns {Object} { accessToken, refreshToken }
 */
const generateTokens = (user) => {
  const payload = {
    id: user._id,
    email: user.email,
    userType: user.userType
  };

  return {
    accessToken: generateAccessToken(payload),
    refreshToken: generateRefreshToken(payload)
  };
};

/**
 * Verify Access Token
 * @param {String} token - JWT token to verify
 * @returns {Object} Decoded token payload
 */
const verifyAccessToken = (token) => {
  try {
    return jwt.verify(token, config.jwt.secret);
  } catch (error) {
    throw new Error('Invalid or expired token');
  }
};

/**
 * Verify Refresh Token
 * @param {String} token - JWT refresh token to verify
 * @returns {Object} Decoded token payload
 */
const verifyRefreshToken = (token) => {
  try {
    return jwt.verify(token, config.jwt.refreshSecret);
  } catch (error) {
    throw new Error('Invalid or expired refresh token');
  }
};

/**
 * Generate Password Reset Token
 * @param {Object} user - User object
 * @returns {String} Reset token
 */
const generateResetToken = (user) => {
  const payload = {
    id: user._id,
    email: user.email,
    purpose: 'password_reset'
  };

  return jwt.sign(payload, config.jwt.secret, {
    expiresIn: '1h' // Reset tokens expire in 1 hour
  });
};

/**
 * Generate Email Verification Token
 * @param {Object} user - User object
 * @returns {String} Verification token
 */
const generateVerificationToken = (user) => {
  const payload = {
    id: user._id,
    email: user.email,
    purpose: 'email_verification'
  };

  return jwt.sign(payload, config.jwt.secret, {
    expiresIn: '24h' // Verification tokens expire in 24 hours
  });
};

/**
 * Decode Token Without Verification (for debugging)
 * @param {String} token - JWT token
 * @returns {Object} Decoded payload
 */
const decodeToken = (token) => {
  return jwt.decode(token);
};

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  generateTokens,
  verifyAccessToken,
  verifyRefreshToken,
  generateResetToken,
  generateVerificationToken,
  decodeToken
};
