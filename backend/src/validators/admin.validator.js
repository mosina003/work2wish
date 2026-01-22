const { query, param, body, validationResult } = require('express-validator');
const { isValidObjectId } = require('mongoose');

// Validation middleware wrapper
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array()
    });
  }
  next();
};

// Get users validation
exports.getUsersValidation = [
  query('userType')
    .optional()
    .isIn(['employee', 'employer'])
    .withMessage('User type must be employee or employer'),
  query('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be a boolean'),
  query('isEmailVerified')
    .optional()
    .isBoolean()
    .withMessage('isEmailVerified must be a boolean'),
  query('isPhoneVerified')
    .optional()
    .isBoolean()
    .withMessage('isPhoneVerified must be a boolean'),
  query('search')
    .optional()
    .isString()
    .trim(),
  query('sortBy')
    .optional()
    .isIn(['createdAt', 'name', 'email', 'lastLoginAt'])
    .withMessage('Invalid sort field'),
  query('order')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('Order must be asc or desc'),
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  validate
];

// Get user details validation
exports.getUserDetailsValidation = [
  param('userId')
    .custom(value => isValidObjectId(value))
    .withMessage('Invalid user ID'),
  validate
];

// Update user status validation
exports.updateUserStatusValidation = [
  param('userId')
    .custom(value => isValidObjectId(value))
    .withMessage('Invalid user ID'),
  body('isActive')
    .isBoolean()
    .withMessage('isActive must be a boolean'),
  body('reason')
    .optional()
    .isString()
    .trim()
    .isLength({ min: 10, max: 500 })
    .withMessage('Reason must be between 10 and 500 characters'),
  validate
];

// Verify user validation
exports.verifyUserValidation = [
  param('userId')
    .custom(value => isValidObjectId(value))
    .withMessage('Invalid user ID'),
  body('verificationType')
    .isIn(['email', 'phone'])
    .withMessage('Verification type must be email or phone'),
  validate
];

// Delete user validation
exports.deleteUserValidation = [
  param('userId')
    .custom(value => isValidObjectId(value))
    .withMessage('Invalid user ID'),
  body('hardDelete')
    .optional()
    .isBoolean()
    .withMessage('hardDelete must be a boolean'),
  validate
];

// Get disputes validation
exports.getDisputesValidation = [
  query('status')
    .optional()
    .isIn(['pending', 'in_review', 'resolved'])
    .withMessage('Invalid dispute status'),
  query('priority')
    .optional()
    .isIn(['low', 'medium', 'high', 'urgent'])
    .withMessage('Invalid priority'),
  query('sortBy')
    .optional()
    .isIn(['createdAt', 'dispute.raisedAt'])
    .withMessage('Invalid sort field'),
  query('order')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('Order must be asc or desc'),
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  validate
];

// Resolve dispute validation
exports.resolveDisputeValidation = [
  param('contractId')
    .custom(value => isValidObjectId(value))
    .withMessage('Invalid contract ID'),
  body('resolution')
    .trim()
    .notEmpty()
    .withMessage('Resolution is required')
    .isLength({ min: 20, max: 1000 })
    .withMessage('Resolution must be between 20 and 1000 characters'),
  body('favoredParty')
    .optional()
    .isIn(['employee', 'employer', 'mutual'])
    .withMessage('Favored party must be employee, employer, or mutual'),
  body('refundAmount')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Refund amount must be a positive number'),
  validate
];

// Get reports validation
exports.getReportsValidation = [
  query('status')
    .optional()
    .isIn(['pending', 'reviewed'])
    .withMessage('Status must be pending or reviewed'),
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  validate
];

// Handle report validation
exports.handleReportValidation = [
  param('reviewId')
    .custom(value => isValidObjectId(value))
    .withMessage('Invalid review ID'),
  body('action')
    .isIn(['approve', 'remove'])
    .withMessage('Action must be approve or remove'),
  body('reason')
    .optional()
    .isString()
    .trim()
    .isLength({ min: 10, max: 500 })
    .withMessage('Reason must be between 10 and 500 characters'),
  validate
];

// Get payments validation
exports.getPaymentsValidation = [
  query('status')
    .optional()
    .isIn(['pending', 'completed', 'failed', 'refunded'])
    .withMessage('Invalid payment status'),
  query('paymentMethod')
    .optional()
    .isString()
    .trim(),
  query('minAmount')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Minimum amount must be a positive number'),
  query('maxAmount')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Maximum amount must be a positive number'),
  query('startDate')
    .optional()
    .isISO8601()
    .withMessage('Start date must be a valid date'),
  query('endDate')
    .optional()
    .isISO8601()
    .withMessage('End date must be a valid date'),
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  validate
];

// Get revenue stats validation
exports.getRevenueStatsValidation = [
  query('startDate')
    .optional()
    .isISO8601()
    .withMessage('Start date must be a valid date'),
  query('endDate')
    .optional()
    .isISO8601()
    .withMessage('End date must be a valid date'),
  validate
];

// Verify employer validation
exports.verifyEmployerValidation = [
  param('employerId')
    .custom(value => isValidObjectId(value))
    .withMessage('Invalid employer ID'),
  body('isVerified')
    .isBoolean()
    .withMessage('isVerified must be a boolean'),
  body('rejectionReason')
    .optional()
    .isString()
    .trim()
    .isLength({ min: 10, max: 500 })
    .withMessage('Rejection reason must be between 10 and 500 characters'),
  validate
];
