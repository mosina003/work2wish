const mongoose = require('mongoose');

/**
 * Payment Schema
 * Tracks all financial transactions between employers and employees
 * Supports multiple payment methods and statuses
 */
const paymentSchema = new mongoose.Schema(
  {
    // References
    contractId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Contract',
      required: [true, 'Contract ID is required']
    },
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true
    },
    fromUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Payer user ID is required']
    },
    toUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Payee user ID is required']
    },

    // Payment Details
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0, 'Amount cannot be negative']
    },
    currency: {
      type: String,
      default: 'INR',
      enum: ['INR', 'USD', 'EUR']
    },

    // Payment Type
    type: {
      type: String,
      enum: ['milestone', 'full_payment', 'advance', 'bonus', 'refund', 'penalty'],
      required: true
    },
    
    // Milestone Reference (if applicable)
    milestoneId: {
      type: mongoose.Schema.Types.ObjectId
    },
    milestoneName: String,

    // Payment Method
    paymentMethod: {
      type: String,
      enum: ['razorpay', 'stripe', 'paypal', 'bank_transfer', 'upi', 'wallet', 'cash'],
      required: true
    },

    // Gateway Transaction Details
    transactionId: {
      type: String,
      unique: true,
      sparse: true // Allows null values while maintaining uniqueness for non-null values
    },
    gatewayOrderId: String,
    gatewayPaymentId: String,
    gatewaySignature: String,

    // Status
    status: {
      type: String,
      enum: [
        'pending',
        'processing',
        'completed',
        'failed',
        'cancelled',
        'refunded',
        'on_hold',
        'disputed'
      ],
      default: 'pending'
    },

    // Fee Breakdown
    fees: {
      platformFee: {
        type: Number,
        default: 0
      },
      platformFeePercentage: {
        type: Number,
        default: 5 // 5% platform fee
      },
      gatewayCharges: {
        type: Number,
        default: 0
      },
      gst: {
        type: Number,
        default: 0
      },
      totalFees: {
        type: Number,
        default: 0
      }
    },

    // Net Amount (amount after deducting fees)
    netAmount: {
      type: Number,
      required: true
    },

    // Description
    description: {
      type: String,
      maxlength: 500,
      trim: true
    },

    // Invoice
    invoice: {
      invoiceNumber: String,
      invoiceUrl: String,
      generatedAt: Date
    },

    // Payment Dates
    initiatedAt: {
      type: Date,
      default: Date.now
    },
    completedAt: Date,
    dueDate: Date,

    // Refund Details
    refund: {
      isRefunded: {
        type: Boolean,
        default: false
      },
      refundAmount: Number,
      refundReason: String,
      refundedAt: Date,
      refundTransactionId: String
    },

    // Dispute
    dispute: {
      isDisputed: {
        type: Boolean,
        default: false
      },
      disputeReason: String,
      disputedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      disputedAt: Date,
      resolvedAt: Date,
      resolution: String
    },

    // Payout Details (for employee)
    payout: {
      status: {
        type: String,
        enum: ['pending', 'processing', 'completed', 'failed'],
        default: 'pending'
      },
      accountNumber: String,
      ifscCode: String,
      upiId: String,
      payoutTransactionId: String,
      payoutCompletedAt: Date,
      payoutFailureReason: String
    },

    // Metadata
    metadata: {
      ipAddress: String,
      userAgent: String,
      paymentSource: {
        type: String,
        enum: ['web', 'mobile_app', 'admin']
      }
    },

    // Receipt
    receipt: {
      receiptNumber: String,
      receiptUrl: String,
      generatedAt: Date
    },

    // Notes
    notes: {
      internal: String, // Internal notes (admin only)
      customer: String // Customer-facing notes
    },

    // Payment Approval (if manual approval required)
    requiresApproval: {
      type: Boolean,
      default: false
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    approvedAt: Date
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Indexes
paymentSchema.index({ contractId: 1, status: 1 });
paymentSchema.index({ fromUser: 1, createdAt: -1 });
paymentSchema.index({ toUser: 1, createdAt: -1 });
paymentSchema.index({ transactionId: 1 }, { unique: true, sparse: true });
paymentSchema.index({ status: 1, initiatedAt: -1 });
paymentSchema.index({ 'invoice.invoiceNumber': 1 });

// Pre-save middleware to calculate fees and net amount
paymentSchema.pre('save', function (next) {
  if (this.isModified('amount')) {
    // Calculate platform fee
    this.fees.platformFee = (this.amount * this.fees.platformFeePercentage) / 100;
    
    // Calculate GST (18% on platform fee)
    this.fees.gst = (this.fees.platformFee * 18) / 100;
    
    // Calculate total fees
    this.fees.totalFees = this.fees.platformFee + this.fees.gst + this.fees.gatewayCharges;
    
    // Calculate net amount
    this.netAmount = this.amount - this.fees.totalFees;
  }
  next();
});

// Generate unique transaction ID
paymentSchema.pre('save', function (next) {
  if (this.isNew && !this.transactionId) {
    const timestamp = Date.now();
    const random = Math.floor(1000 + Math.random() * 9000);
    this.transactionId = `TXN${timestamp}${random}`;
  }
  next();
});

// Check if payment is completed
paymentSchema.methods.isCompleted = function () {
  return this.status === 'completed';
};

// Check if payment is pending
paymentSchema.methods.isPending = function () {
  return this.status === 'pending' || this.status === 'processing';
};

// Mark payment as completed
paymentSchema.methods.markAsCompleted = async function (gatewayPaymentId = null) {
  this.status = 'completed';
  this.completedAt = new Date();
  if (gatewayPaymentId) {
    this.gatewayPaymentId = gatewayPaymentId;
  }
  await this.save();
  return this;
};

// Mark payment as failed
paymentSchema.methods.markAsFailed = async function (reason = null) {
  this.status = 'failed';
  if (reason) {
    this.notes.internal = reason;
  }
  await this.save();
  return this;
};

// Process refund
paymentSchema.methods.processRefund = async function (refundAmount, reason) {
  this.refund = {
    isRefunded: true,
    refundAmount: refundAmount || this.amount,
    refundReason: reason,
    refundedAt: new Date()
  };
  this.status = 'refunded';
  await this.save();
  return this;
};

// Static method to calculate total earnings for a user
paymentSchema.statics.getTotalEarnings = async function (userId) {
  const result = await this.aggregate([
    {
      $match: {
        toUser: mongoose.Types.ObjectId(userId),
        status: 'completed'
      }
    },
    {
      $group: {
        _id: null,
        totalEarnings: { $sum: '$netAmount' },
        totalTransactions: { $sum: 1 }
      }
    }
  ]);
  
  return result[0] || { totalEarnings: 0, totalTransactions: 0 };
};

// Static method to calculate total spending for a user
paymentSchema.statics.getTotalSpending = async function (userId) {
  const result = await this.aggregate([
    {
      $match: {
        fromUser: mongoose.Types.ObjectId(userId),
        status: 'completed'
      }
    },
    {
      $group: {
        _id: null,
        totalSpending: { $sum: '$amount' },
        totalTransactions: { $sum: 1 }
      }
    }
  ]);
  
  return result[0] || { totalSpending: 0, totalTransactions: 0 };
};

module.exports = mongoose.model('Payment', paymentSchema);
