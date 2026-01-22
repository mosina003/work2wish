const { body, param, query } = require('express-validator');

exports.createPaymentOrderValidation = [
  body('contractId')
    .notEmpty().withMessage('Contract ID is required')
    .isMongoId().withMessage('Invalid contract ID'),
  body('amount')
    .notEmpty().withMessage('Amount is required')
    .isFloat({ min: 100 }).withMessage('Amount must be at least ₹100'),
  body('milestoneId')
    .optional()
    .isMongoId().withMessage('Invalid milestone ID'),
  body('paymentType')
    .optional()
    .isIn(['contract', 'milestone', 'hourly', 'bonus']).withMessage('Invalid payment type')
];

exports.verifyPaymentValidation = [
  body('razorpay_order_id')
    .notEmpty().withMessage('Razorpay order ID is required')
    .isString().withMessage('Invalid order ID'),
  body('razorpay_payment_id')
    .notEmpty().withMessage('Razorpay payment ID is required')
    .isString().withMessage('Invalid payment ID'),
  body('razorpay_signature')
    .notEmpty().withMessage('Razorpay signature is required')
    .isString().withMessage('Invalid signature'),
  body('paymentId')
    .notEmpty().withMessage('Payment ID is required')
    .isMongoId().withMessage('Invalid payment ID')
];

exports.releasePaymentValidation = [
  param('id')
    .isMongoId().withMessage('Invalid payment ID')
];

exports.refundPaymentValidation = [
  param('id')
    .isMongoId().withMessage('Invalid payment ID'),
  body('reason')
    .notEmpty().withMessage('Refund reason is required')
    .trim()
    .isLength({ min: 10 }).withMessage('Reason must be at least 10 characters'),
  body('amount')
    .optional()
    .isFloat({ min: 1 }).withMessage('Amount must be positive')
];

exports.getPaymentValidation = [
  param('id')
    .isMongoId().withMessage('Invalid payment ID')
];

exports.getContractPaymentsValidation = [
  param('contractId')
    .isMongoId().withMessage('Invalid contract ID'),
  query('status')
    .optional()
    .isIn(['pending', 'completed', 'failed', 'refunded'])
    .withMessage('Invalid status'),
  query('page')
    .optional()
    .isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100')
];

exports.getMyPaymentsValidation = [
  query('status')
    .optional()
    .isIn(['pending', 'completed', 'failed', 'refunded'])
    .withMessage('Invalid status'),
  query('paymentType')
    .optional()
    .isIn(['contract', 'milestone', 'hourly', 'bonus'])
    .withMessage('Invalid payment type'),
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
