const crypto = require('crypto');

/**
 * OTP Utility Functions
 * Generates and validates One-Time Passwords
 */

/**
 * Generate 6-digit OTP
 * @returns {String} 6-digit OTP
 */
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

/**
 * Generate OTP with expiry
 * @param {Number} expiryMinutes - Expiry time in minutes (default: 10)
 * @returns {Object} { otp, expiresAt }
 */
const generateOTPWithExpiry = (expiryMinutes = 10) => {
  const otp = generateOTP();
  const expiresAt = new Date(Date.now() + expiryMinutes * 60 * 1000);
  
  return { otp, expiresAt };
};

/**
 * Generate Secure Random Token
 * @param {Number} length - Token length (default: 32)
 * @returns {String} Random token
 */
const generateSecureToken = (length = 32) => {
  return crypto.randomBytes(length).toString('hex');
};

/**
 * Hash Token for Storage
 * @param {String} token - Token to hash
 * @returns {String} Hashed token
 */
const hashToken = (token) => {
  return crypto.createHash('sha256').update(token).digest('hex');
};

/**
 * Verify OTP
 * @param {String} inputOTP - User provided OTP
 * @param {String} storedOTP - Stored OTP
 * @param {Date} expiresAt - OTP expiry time
 * @returns {Boolean} true if valid
 */
const verifyOTP = (inputOTP, storedOTP, expiresAt) => {
  if (!inputOTP || !storedOTP || !expiresAt) {
    return false;
  }

  // Check if OTP is expired
  if (new Date() > expiresAt) {
    return false;
  }

  // Check if OTP matches
  return inputOTP === storedOTP;
};

module.exports = {
  generateOTP,
  generateOTPWithExpiry,
  generateSecureToken,
  hashToken,
  verifyOTP
};
