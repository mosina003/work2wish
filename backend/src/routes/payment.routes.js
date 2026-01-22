const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/payment.controller');
const { authenticate, authorize } = require('../middlewares/auth');
const { paymentLimiter } = require('../middlewares/rateLimiter');
const { validate } = require('../middlewares/validate');
const {
  createPaymentOrderValidation,
  verifyPaymentValidation,
  releasePaymentValidation,
  refundPaymentValidation,
  getPaymentValidation,
  getContractPaymentsValidation,
  getMyPaymentsValidation,
  getStatisticsValidation
} = require('../validators/payment.validator');

/**
 * @route   POST /api/v1/payments/webhook
 * @desc    Handle Razorpay webhook
 * @access  Public (Razorpay webhook)
 */
router.post(
  '/webhook',
  paymentController.handleWebhook
);

// All other routes require authentication
router.use(authenticate);

/**
 * @route   POST /api/v1/payments/create-order
 * @desc    Create Razorpay order for contract payment
 * @access  Private (Employer only)
 */
router.post(
  '/create-order',
  authorize('employer'),
  paymentLimiter,
  createPaymentOrderValidation,
  validate,
  paymentController.createPaymentOrder
);

/**
 * @route   POST /api/v1/payments/verify
 * @desc    Verify Razorpay payment signature
 * @access  Private (Employer only)
 */
router.post(
  '/verify',
  authorize('employer'),
  paymentLimiter,
  verifyPaymentValidation,
  validate,
  paymentController.verifyPayment
);

/**
 * @route   POST /api/v1/payments/:id/release
 * @desc    Release payment from escrow to employee
 * @access  Private (Employer only)
 */
router.post(
  '/:id/release',
  authorize('employer'),
  paymentLimiter,
  releasePaymentValidation,
  validate,
  paymentController.releasePayment
);

/**
 * @route   POST /api/v1/payments/:id/refund
 * @desc    Refund payment
 * @access  Private (Employer or Admin)
 */
router.post(
  '/:id/refund',
  refundPaymentValidation,
  validate,
  paymentController.refundPayment
);

/**
 * @route   GET /api/v1/payments/my/payments
 * @desc    Get my payments
 * @access  Private
 */
router.get(
  '/my/payments',
  getMyPaymentsValidation,
  validate,
  paymentController.getMyPayments
);

/**
 * @route   GET /api/v1/payments/statistics
 * @desc    Get payment statistics
 * @access  Private
 */
router.get(
  '/statistics',
  getStatisticsValidation,
  validate,
  paymentController.getStatistics
);

/**
 * @route   GET /api/v1/payments/contract/:contractId
 * @desc    Get all payments for a contract
 * @access  Private (Contract parties only)
 */
router.get(
  '/contract/:contractId',
  getContractPaymentsValidation,
  validate,
  paymentController.getContractPayments
);

/**
 * @route   GET /api/v1/payments/:id
 * @desc    Get payment by ID
 * @access  Private (Payment parties only)
 */
router.get(
  '/:id',
  getPaymentValidation,
  validate,
  paymentController.getPayment
);

module.exports = router;
