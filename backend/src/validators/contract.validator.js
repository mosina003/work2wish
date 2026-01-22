const { body, param, query } = require('express-validator');

exports.createContractValidation = [
  body('jobId')
    .notEmpty().withMessage('Job ID is required')
    .isMongoId().withMessage('Invalid job ID'),
  body('employeeId')
    .notEmpty().withMessage('Employee ID is required')
    .isMongoId().withMessage('Invalid employee ID'),
  body('applicationId')
    .optional()
    .isMongoId().withMessage('Invalid application ID'),
  body('title')
    .notEmpty().withMessage('Contract title is required')
    .trim()
    .isLength({ min: 5, max: 200 }).withMessage('Title must be between 5-200 characters'),
  body('description')
    .notEmpty().withMessage('Description is required')
    .trim()
    .isLength({ min: 20 }).withMessage('Description must be at least 20 characters'),
  body('scope')
    .notEmpty().withMessage('Scope is required')
    .trim(),
  body('totalAmount')
    .notEmpty().withMessage('Total amount is required')
    .isFloat({ min: 100 }).withMessage('Amount must be at least ₹100'),
  body('paymentType')
    .notEmpty().withMessage('Payment type is required')
    .isIn(['fixed', 'hourly', 'milestone']).withMessage('Invalid payment type'),
  body('hourlyRate')
    .optional()
    .isFloat({ min: 50 }).withMessage('Hourly rate must be at least ₹50'),
  body('estimatedHours')
    .optional()
    .isInt({ min: 1 }).withMessage('Estimated hours must be at least 1'),
  body('milestones')
    .optional()
    .isArray().withMessage('Milestones must be an array'),
  body('milestones.*.title')
    .optional()
    .trim()
    .notEmpty().withMessage('Milestone title is required'),
  body('milestones.*.amount')
    .optional()
    .isFloat({ min: 0 }).withMessage('Milestone amount must be positive'),
  body('startDate')
    .notEmpty().withMessage('Start date is required')
    .isISO8601().withMessage('Invalid start date'),
  body('endDate')
    .notEmpty().withMessage('End date is required')
    .isISO8601().withMessage('Invalid end date')
];

exports.updateContractValidation = [
  param('id')
    .isMongoId().withMessage('Invalid contract ID'),
  body('description')
    .optional()
    .trim()
    .isLength({ min: 20 }).withMessage('Description must be at least 20 characters'),
  body('scope')
    .optional()
    .trim(),
  body('workSchedule')
    .optional()
    .isObject().withMessage('Work schedule must be an object'),
  body('terms')
    .optional()
    .isArray().withMessage('Terms must be an array')
];

exports.signContractValidation = [
  param('id')
    .isMongoId().withMessage('Invalid contract ID'),
  body('signatureUrl')
    .optional()
    .isURL().withMessage('Invalid signature URL')
];

exports.updateMilestoneValidation = [
  param('id')
    .isMongoId().withMessage('Invalid contract ID'),
  param('milestoneId')
    .isMongoId().withMessage('Invalid milestone ID'),
  body('status')
    .notEmpty().withMessage('Status is required')
    .isIn(['submitted', 'approved']).withMessage('Invalid status'),
  body('notes')
    .optional()
    .trim(),
  body('deliverables')
    .optional()
    .isArray().withMessage('Deliverables must be an array')
];

exports.terminateContractValidation = [
  param('id')
    .isMongoId().withMessage('Invalid contract ID'),
  body('reason')
    .notEmpty().withMessage('Termination reason is required')
    .trim()
    .isLength({ min: 10 }).withMessage('Reason must be at least 10 characters')
];

exports.raiseDisputeValidation = [
  param('id')
    .isMongoId().withMessage('Invalid contract ID'),
  body('reason')
    .notEmpty().withMessage('Dispute reason is required')
    .trim()
    .isLength({ min: 20 }).withMessage('Reason must be at least 20 characters')
];

exports.resolveDisputeValidation = [
  param('id')
    .isMongoId().withMessage('Invalid contract ID'),
  body('resolution')
    .notEmpty().withMessage('Resolution is required')
    .trim()
    .isLength({ min: 20 }).withMessage('Resolution must be at least 20 characters')
];

exports.addDocumentValidation = [
  param('id')
    .isMongoId().withMessage('Invalid contract ID'),
  body('name')
    .notEmpty().withMessage('Document name is required')
    .trim(),
  body('url')
    .notEmpty().withMessage('Document URL is required')
    .isURL().withMessage('Invalid document URL'),
  body('type')
    .notEmpty().withMessage('Document type is required')
    .isIn(['agreement', 'invoice', 'receipt', 'deliverable', 'other']).withMessage('Invalid document type')
];

exports.getContractValidation = [
  param('id')
    .isMongoId().withMessage('Invalid contract ID')
];

exports.getContractsValidation = [
  query('status')
    .optional()
    .isIn(['draft', 'pending-employer', 'pending-employee', 'active', 'completed', 'terminated', 'disputed'])
    .withMessage('Invalid status'),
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

module.exports = exports;
