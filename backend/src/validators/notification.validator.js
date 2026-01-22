const { body, param, query, validationResult } = require('express-validator');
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

// Get notifications validation
exports.getNotificationsValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  query('type')
    .optional()
    .isIn(['contract', 'payment', 'application', 'review', 'dispute', 'message', 'system'])
    .withMessage('Invalid notification type'),
  query('isRead')
    .optional()
    .isBoolean()
    .withMessage('isRead must be a boolean'),
  query('priority')
    .optional()
    .isIn(['low', 'medium', 'high', 'urgent'])
    .withMessage('Invalid priority level'),
  validate
];

// Get single notification validation
exports.getNotificationValidation = [
  param('id')
    .custom(value => isValidObjectId(value))
    .withMessage('Invalid notification ID'),
  validate
];

// Update preferences validation
exports.updatePreferencesValidation = [
  body('inApp')
    .optional()
    .isObject()
    .withMessage('inApp must be an object'),
  body('inApp.contract')
    .optional()
    .isBoolean()
    .withMessage('inApp.contract must be a boolean'),
  body('inApp.payment')
    .optional()
    .isBoolean()
    .withMessage('inApp.payment must be a boolean'),
  body('inApp.application')
    .optional()
    .isBoolean()
    .withMessage('inApp.application must be a boolean'),
  body('inApp.review')
    .optional()
    .isBoolean()
    .withMessage('inApp.review must be a boolean'),
  body('inApp.dispute')
    .optional()
    .isBoolean()
    .withMessage('inApp.dispute must be a boolean'),
  body('inApp.message')
    .optional()
    .isBoolean()
    .withMessage('inApp.message must be a boolean'),
  body('push')
    .optional()
    .isObject()
    .withMessage('push must be an object'),
  body('push.contract')
    .optional()
    .isBoolean()
    .withMessage('push.contract must be a boolean'),
  body('push.payment')
    .optional()
    .isBoolean()
    .withMessage('push.payment must be a boolean'),
  body('push.application')
    .optional()
    .isBoolean()
    .withMessage('push.application must be a boolean'),
  body('push.review')
    .optional()
    .isBoolean()
    .withMessage('push.review must be a boolean'),
  body('push.dispute')
    .optional()
    .isBoolean()
    .withMessage('push.dispute must be a boolean'),
  body('push.message')
    .optional()
    .isBoolean()
    .withMessage('push.message must be a boolean'),
  validate
];
