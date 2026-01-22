const Razorpay = require('razorpay');
const crypto = require('crypto');
const Payment = require('../models/Payment');
const Contract = require('../models/Contract');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const logger = require('../utils/logger');

// Initialize Razorpay
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

/**
 * @desc    Create Razorpay order for contract payment
 * @route   POST /api/v1/payments/create-order
 * @access  Private (Employer only)
 */
exports.createPaymentOrder = async (req, res, next) => {
  try {
    const { contractId, amount, milestoneId, paymentType } = req.body;

    // Verify contract
    const contract = await Contract.findById(contractId);
    if (!contract) {
      throw new ApiError(404, 'Contract not found');
    }

    if (contract.employerId.toString() !== req.user._id.toString()) {
      throw new ApiError(403, 'Not authorized to make payment for this contract');
    }

    if (contract.status !== 'active') {
      throw new ApiError(400, 'Cannot make payment for non-active contract');
    }

    // Calculate platform fee and GST
    const platformFeePercentage = 5; // 5% platform fee
    const gstPercentage = 18; // 18% GST on platform fee

    const platformFeeAmount = amount * (platformFeePercentage / 100);
    const gstAmount = platformFeeAmount * (gstPercentage / 100);
    const totalAmount = amount + platformFeeAmount + gstAmount;

    // Create Razorpay order
    const options = {
      amount: Math.round(totalAmount * 100), // Convert to paise
      currency: 'INR',
      receipt: `order_${contractId}_${Date.now()}`,
      notes: {
        contractId: contractId.toString(),
        employerId: req.user._id.toString(),
        employeeId: contract.employeeId.toString(),
        milestoneId: milestoneId || 'N/A',
        paymentType: paymentType || 'contract'
      }
    };

    const order = await razorpay.orders.create(options);

    // Create payment record
    const payment = await Payment.create({
      contractId,
      employerId: req.user._id,
      employeeId: contract.employeeId,
      milestoneId,
      paymentType: paymentType || 'contract',
      amount,
      platformFee: {
        amount: platformFeeAmount,
        percentage: platformFeePercentage,
        gst: {
          amount: gstAmount,
          percentage: gstPercentage
        }
      },
      totalAmount,
      currency: 'INR',
      gatewayOrderId: order.id,
      status: 'pending'
    });

    logger.info(`Payment order created: ${order.id} for contract ${contractId} by employer ${req.user._id}`);

    res.status(201).json({
      success: true,
      message: 'Payment order created successfully',
      data: {
        orderId: order.id,
        amount: totalAmount,
        currency: order.currency,
        paymentId: payment._id,
        breakdown: {
          baseAmount: amount,
          platformFee: platformFeeAmount,
          gst: gstAmount,
          total: totalAmount
        }
      }
    });
  } catch (error) {
    logger.error('Razorpay order creation error:', error);
    next(error);
  }
};

/**
 * @desc    Verify Razorpay payment signature
 * @route   POST /api/v1/payments/verify
 * @access  Private (Employer only)
 */
exports.verifyPayment = async (req, res, next) => {
  try {
    const { 
      razorpay_order_id, 
      razorpay_payment_id, 
      razorpay_signature,
      paymentId 
    } = req.body;

    // Generate signature
    const body = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body.toString())
      .digest('hex');

    // Verify signature
    const isValid = expectedSignature === razorpay_signature;

    if (!isValid) {
      throw new ApiError(400, 'Invalid payment signature');
    }

    // Update payment record
    const payment = await Payment.findById(paymentId);
    if (!payment) {
      throw new ApiError(404, 'Payment record not found');
    }

    payment.gatewayPaymentId = razorpay_payment_id;
    payment.status = 'completed';
    payment.paidAt = new Date();

    // Move amount to escrow
    payment.escrowStatus = 'held';
    payment.escrowHeldAt = new Date();

    await payment.save();

    // Update contract escrow amount
    const contract = await Contract.findById(payment.contractId);
    contract.escrowAmount = (contract.escrowAmount || 0) + payment.amount;
    contract.totalPaid = (contract.totalPaid || 0) + payment.totalAmount;
    await contract.save();

    // Update milestone if applicable
    if (payment.milestoneId) {
      await contract.updateMilestone(payment.milestoneId, {
        status: 'paid',
        paidAt: new Date()
      });
    }

    logger.info(`Payment verified: ${razorpay_payment_id} for contract ${payment.contractId}`);

    res.json({
      success: true,
      message: 'Payment verified successfully',
      data: payment
    });
  } catch (error) {
    logger.error('Payment verification error:', error);
    next(error);
  }
};

/**
 * @desc    Release payment from escrow to employee
 * @route   POST /api/v1/payments/:id/release
 * @access  Private (Employer only)
 */
exports.releasePayment = async (req, res, next) => {
  try {
    const payment = await Payment.findById(req.params.id);

    if (!payment) {
      throw new ApiError(404, 'Payment not found');
    }

    if (payment.employerId.toString() !== req.user._id.toString()) {
      throw new ApiError(403, 'Not authorized to release this payment');
    }

    if (payment.status !== 'completed') {
      throw new ApiError(400, 'Can only release completed payments');
    }

    if (payment.escrowStatus !== 'held') {
      throw new ApiError(400, 'Payment is not in escrow');
    }

    // Release from escrow
    payment.escrowStatus = 'released';
    payment.escrowReleasedAt = new Date();
    payment.releasedBy = req.user._id;
    await payment.save();

    // Update contract escrow amount
    const contract = await Contract.findById(payment.contractId);
    contract.escrowAmount = (contract.escrowAmount || 0) - payment.amount;
    contract.totalPending = (contract.totalPending || 0) - payment.amount;
    await contract.save();

    // TODO: Create payout request to transfer money to employee account

    logger.info(`Payment released from escrow: ${payment._id} for employee ${payment.employeeId}`);

    res.json({
      success: true,
      message: 'Payment released from escrow successfully',
      data: payment
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Refund payment
 * @route   POST /api/v1/payments/:id/refund
 * @access  Private (Admin or in case of dispute)
 */
exports.refundPayment = async (req, res, next) => {
  try {
    const { reason, amount } = req.body;
    const payment = await Payment.findById(req.params.id);

    if (!payment) {
      throw new ApiError(404, 'Payment not found');
    }

    // Only employer or admin can request refund
    const isEmployer = payment.employerId.toString() === req.user._id.toString();
    if (!isEmployer && req.user.role !== 'admin') {
      throw new ApiError(403, 'Not authorized to refund this payment');
    }

    if (payment.status === 'refunded') {
      throw new ApiError(400, 'Payment already refunded');
    }

    if (payment.status !== 'completed') {
      throw new ApiError(400, 'Can only refund completed payments');
    }

    // Initiate Razorpay refund
    const refundAmount = amount || payment.totalAmount;
    const refund = await razorpay.payments.refund(payment.gatewayPaymentId, {
      amount: Math.round(refundAmount * 100), // Convert to paise
      notes: {
        reason,
        refundedBy: req.user._id.toString()
      }
    });

    // Update payment record
    payment.refund = {
      amount: refundAmount / 100,
      reason,
      refundedAt: new Date(),
      refundedBy: req.user._id,
      gatewayRefundId: refund.id
    };
    payment.status = 'refunded';
    payment.escrowStatus = 'refunded';

    await payment.save();

    // Update contract escrow if payment was in escrow
    if (payment.escrowStatus === 'held') {
      const contract = await Contract.findById(payment.contractId);
      contract.escrowAmount = (contract.escrowAmount || 0) - payment.amount;
      await contract.save();
    }

    logger.info(`Payment refunded: ${payment._id} - Amount: ${refundAmount} - Reason: ${reason}`);

    res.json({
      success: true,
      message: 'Payment refunded successfully',
      data: payment
    });
  } catch (error) {
    logger.error('Refund error:', error);
    next(error);
  }
};

/**
 * @desc    Get payment by ID
 * @route   GET /api/v1/payments/:id
 * @access  Private (Payment parties only)
 */
exports.getPayment = async (req, res, next) => {
  try {
    const payment = await Payment.findById(req.params.id)
      .populate('contractId', 'contractNumber title')
      .populate('employerId', 'name email')
      .populate('employeeId', 'name email');

    if (!payment) {
      throw new ApiError(404, 'Payment not found');
    }

    const userId = req.user._id.toString();
    if (payment.employerId._id.toString() !== userId &&
        payment.employeeId._id.toString() !== userId &&
        req.user.role !== 'admin') {
      throw new ApiError(403, 'Not authorized to view this payment');
    }

    res.json({
      success: true,
      data: payment
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all payments for a contract
 * @route   GET /api/v1/payments/contract/:contractId
 * @access  Private (Contract parties only)
 */
exports.getContractPayments = async (req, res, next) => {
  try {
    const { contractId } = req.params;
    const { status, page = 1, limit = 10 } = req.query;

    // Verify contract access
    const contract = await Contract.findById(contractId);
    if (!contract) {
      throw new ApiError(404, 'Contract not found');
    }

    const userId = req.user._id.toString();
    if (contract.employerId.toString() !== userId &&
        contract.employeeId.toString() !== userId &&
        req.user.role !== 'admin') {
      throw new ApiError(403, 'Not authorized to view payments for this contract');
    }

    const query = { contractId };
    if (status) {
      query.status = status;
    }

    const skip = (page - 1) * limit;

    const [payments, total] = await Promise.all([
      Payment.find(query)
        .populate('employerId', 'name email')
        .populate('employeeId', 'name email')
        .sort('-createdAt')
        .skip(skip)
        .limit(Number(limit)),
      Payment.countDocuments(query)
    ]);

    res.json({
      success: true,
      count: payments.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
      data: payments
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get my payments
 * @route   GET /api/v1/payments/my/payments
 * @access  Private
 */
exports.getMyPayments = async (req, res, next) => {
  try {
    const { status, paymentType, page = 1, limit = 10, sort = '-createdAt' } = req.query;

    const query = {};

    // Filter based on user role
    if (req.user.role === 'employer') {
      query.employerId = req.user._id;
    } else if (req.user.role === 'employee') {
      query.employeeId = req.user._id;
    }

    if (status) {
      query.status = status;
    }

    if (paymentType) {
      query.paymentType = paymentType;
    }

    const skip = (page - 1) * limit;

    const [payments, total] = await Promise.all([
      Payment.find(query)
        .populate('contractId', 'contractNumber title')
        .populate('employerId', 'name email')
        .populate('employeeId', 'name email')
        .sort(sort)
        .skip(skip)
        .limit(Number(limit)),
      Payment.countDocuments(query)
    ]);

    res.json({
      success: true,
      count: payments.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
      data: payments
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get payment statistics
 * @route   GET /api/v1/payments/statistics
 * @access  Private
 */
exports.getStatistics = async (req, res, next) => {
  try {
    const { contractId, startDate, endDate } = req.query;

    const query = {};

    // Filter based on user role
    if (req.user.role === 'employer') {
      query.employerId = req.user._id;
    } else if (req.user.role === 'employee') {
      query.employeeId = req.user._id;
    }

    if (contractId) {
      query.contractId = contractId;
    }

    if (startDate && endDate) {
      query.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const [totalPayments, completedPayments, pendingPayments, summary] = await Promise.all([
      Payment.countDocuments(query),
      Payment.countDocuments({ ...query, status: 'completed' }),
      Payment.countDocuments({ ...query, status: 'pending' }),
      Payment.aggregate([
        { $match: query },
        {
          $group: {
            _id: null,
            totalAmount: { $sum: '$totalAmount' },
            totalBaseAmount: { $sum: '$amount' },
            totalPlatformFee: { $sum: '$platformFee.amount' },
            totalGST: { $sum: '$platformFee.gst.amount' },
            totalEscrow: {
              $sum: {
                $cond: [{ $eq: ['$escrowStatus', 'held'] }, '$amount', 0]
              }
            },
            totalReleased: {
              $sum: {
                $cond: [{ $eq: ['$escrowStatus', 'released'] }, '$amount', 0]
              }
            },
            totalRefunded: {
              $sum: {
                $cond: [{ $eq: ['$status', 'refunded'] }, '$refund.amount', 0]
              }
            }
          }
        }
      ])
    ]);

    const stats = summary[0] || {
      totalAmount: 0,
      totalBaseAmount: 0,
      totalPlatformFee: 0,
      totalGST: 0,
      totalEscrow: 0,
      totalReleased: 0,
      totalRefunded: 0
    };

    res.json({
      success: true,
      data: {
        counts: {
          total: totalPayments,
          completed: completedPayments,
          pending: pendingPayments
        },
        amounts: {
          totalPaid: Math.round(stats.totalAmount * 100) / 100,
          baseAmount: Math.round(stats.totalBaseAmount * 100) / 100,
          platformFee: Math.round(stats.totalPlatformFee * 100) / 100,
          gst: Math.round(stats.totalGST * 100) / 100,
          inEscrow: Math.round(stats.totalEscrow * 100) / 100,
          released: Math.round(stats.totalReleased * 100) / 100,
          refunded: Math.round(stats.totalRefunded * 100) / 100
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Handle Razorpay webhook
 * @route   POST /api/v1/payments/webhook
 * @access  Public (Razorpay webhook)
 */
exports.handleWebhook = async (req, res, next) => {
  try {
    const signature = req.headers['x-razorpay-signature'];
    const body = JSON.stringify(req.body);

    // Verify webhook signature
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET)
      .update(body)
      .digest('hex');

    if (signature !== expectedSignature) {
      throw new ApiError(400, 'Invalid webhook signature');
    }

    const event = req.body.event;
    const payload = req.body.payload.payment.entity;

    logger.info(`Razorpay webhook received: ${event}`);

    // Handle different events
    switch (event) {
      case 'payment.captured':
        // Payment was captured successfully
        await handlePaymentCaptured(payload);
        break;

      case 'payment.failed':
        // Payment failed
        await handlePaymentFailed(payload);
        break;

      case 'refund.processed':
        // Refund was processed
        await handleRefundProcessed(payload);
        break;

      default:
        logger.info(`Unhandled webhook event: ${event}`);
    }

    res.json({ success: true });
  } catch (error) {
    logger.error('Webhook error:', error);
    next(error);
  }
};

// Helper functions
async function handlePaymentCaptured(payload) {
  const payment = await Payment.findOne({ gatewayPaymentId: payload.id });
  if (payment && payment.status === 'pending') {
    payment.status = 'completed';
    payment.paidAt = new Date();
    await payment.save();
    logger.info(`Payment captured via webhook: ${payment._id}`);
  }
}

async function handlePaymentFailed(payload) {
  const payment = await Payment.findOne({ gatewayOrderId: payload.order_id });
  if (payment && payment.status === 'pending') {
    payment.status = 'failed';
    payment.failureReason = payload.error_description;
    await payment.save();
    logger.warn(`Payment failed via webhook: ${payment._id} - ${payload.error_description}`);
  }
}

async function handleRefundProcessed(payload) {
  const payment = await Payment.findOne({ gatewayPaymentId: payload.payment_id });
  if (payment) {
    payment.refund.status = 'processed';
    await payment.save();
    logger.info(`Refund processed via webhook: ${payment._id}`);
  }
}

module.exports = exports;

