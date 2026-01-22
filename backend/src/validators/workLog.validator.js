const { body, param, query } = require('express-validator');

exports.clockInValidation = [
  body('contractId')
    .notEmpty().withMessage('Contract ID is required')
    .isMongoId().withMessage('Invalid contract ID'),
  body('location')
    .notEmpty().withMessage('Location is required')
    .isObject().withMessage('Location must be an object'),
  body('location.coordinates')
    .notEmpty().withMessage('GPS coordinates are required')
    .isArray({ min: 2, max: 2 }).withMessage('Coordinates must be [longitude, latitude]'),
  body('location.address')
    .optional()
    .trim(),
  body('notes')
    .optional()
    .trim(),
  body('photo')
    .optional()
    .isURL().withMessage('Invalid photo URL')
];

exports.clockOutValidation = [
  body('workLogId')
    .notEmpty().withMessage('Work log ID is required')
    .isMongoId().withMessage('Invalid work log ID'),
  body('location')
    .notEmpty().withMessage('Location is required')
    .isObject().withMessage('Location must be an object'),
  body('location.coordinates')
    .notEmpty().withMessage('GPS coordinates are required')
    .isArray({ min: 2, max: 2 }).withMessage('Coordinates must be [longitude, latitude]'),
  body('location.address')
    .optional()
    .trim(),
  body('notes')
    .optional()
    .trim(),
  body('photo')
    .optional()
    .isURL().withMessage('Invalid photo URL'),
  body('workDescription')
    .notEmpty().withMessage('Work description is required')
    .trim()
    .isLength({ min: 10 }).withMessage('Work description must be at least 10 characters')
];

exports.startBreakValidation = [
  param('id')
    .isMongoId().withMessage('Invalid work log ID'),
  body('reason')
    .optional()
    .trim()
    .isLength({ max: 100 }).withMessage('Reason must be less than 100 characters')
];

exports.approveWorkLogValidation = [
  param('id')
    .isMongoId().withMessage('Invalid work log ID'),
  body('approvedHours')
    .optional()
    .isFloat({ min: 0.1, max: 24 }).withMessage('Approved hours must be between 0.1 and 24'),
  body('notes')
    .optional()
    .trim()
];

exports.rejectWorkLogValidation = [
  param('id')
    .isMongoId().withMessage('Invalid work log ID'),
  body('reason')
    .notEmpty().withMessage('Rejection reason is required')
    .trim()
    .isLength({ min: 10 }).withMessage('Reason must be at least 10 characters')
];

exports.getContractWorkLogsValidation = [
  param('contractId')
    .isMongoId().withMessage('Invalid contract ID'),
  query('status')
    .optional()
    .isIn(['in-progress', 'pending-approval', 'approved', 'rejected'])
    .withMessage('Invalid status'),
  query('page')
    .optional()
    .isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100')
];

exports.getMyWorkLogsValidation = [
  query('status')
    .optional()
    .isIn(['in-progress', 'pending-approval', 'approved', 'rejected'])
    .withMessage('Invalid status'),
  query('contractId')
    .optional()
    .isMongoId().withMessage('Invalid contract ID'),
  query('page')
    .optional()
    .isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  query('sort')
    .optional()
    .isString().withMessage('Sort must be a string')
];

exports.getWorkLogValidation = [
  param('id')
    .isMongoId().withMessage('Invalid work log ID')
];

exports.updateWorkLogValidation = [
  param('id')
    .isMongoId().withMessage('Invalid work log ID'),
  body('workDescription')
    .optional()
    .trim()
    .isLength({ min: 10 }).withMessage('Work description must be at least 10 characters'),
  body('clockOutNotes')
    .optional()
    .trim()
];

exports.getStatisticsValidation = [
  query('contractId')
    .optional()
    .isMongoId().withMessage('Invalid contract ID'),
  query('startDate')
    .optional()
    .isISO8601().withMessage('Invalid start date'),
  query('endDate')
    .optional()
    .isISO8601().withMessage('Invalid end date')
];

module.exports = exports;
