const mongoose = require('mongoose');

/**
 * Contract Schema
 * Represents formal work agreements between employers and employees
 * Manages terms, milestones, and contract lifecycle
 */
const contractSchema = new mongoose.Schema(
  {
    // References
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: [true, 'Job ID is required']
    },
    employerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Employer ID is required']
    },
    employeeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Employee ID is required']
    },
    applicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Application'
    },

    // Contract Number (unique identifier)
    contractNumber: {
      type: String,
      unique: true,
      required: true
    },

    // Contract Terms
    terms: {
      startDate: {
        type: Date,
        required: [true, 'Start date is required']
      },
      endDate: {
        type: Date,
        required: [true, 'End date is required']
      },
      workingHours: {
        hoursPerDay: Number,
        daysPerWeek: Number,
        totalHours: Number
      },
      rate: {
        type: {
          type: String,
          enum: ['fixed', 'hourly', 'daily'],
          required: true
        },
        amount: {
          type: Number,
          required: true,
          min: 0
        },
        currency: {
          type: String,
          default: 'INR'
        }
      },
      totalAmount: {
        type: Number,
        required: true,
        min: 0
      },
      paymentSchedule: {
        type: String,
        enum: ['immediate', 'weekly', 'biweekly', 'monthly', 'on_completion', 'milestone'],
        default: 'on_completion'
      }
    },

    // Milestones (for milestone-based payments)
    milestones: [
      {
        title: {
          type: String,
          required: true,
          trim: true
        },
        description: {
          type: String,
          maxlength: 500
        },
        amount: {
          type: Number,
          required: true,
          min: 0
        },
        dueDate: Date,
        status: {
          type: String,
          enum: ['pending', 'in_progress', 'completed', 'approved', 'paid'],
          default: 'pending'
        },
        completedDate: Date,
        approvedDate: Date,
        paidDate: Date,
        notes: String
      }
    ],

    // Contract Status
    status: {
      type: String,
      enum: [
        'draft',
        'pending_signatures',
        'active',
        'in_progress',
        'completed',
        'cancelled',
        'disputed',
        'terminated'
      ],
      default: 'draft'
    },

    // Digital Signatures
    signatures: {
      employer: {
        signed: {
          type: Boolean,
          default: false
        },
        signedAt: Date,
        signedBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User'
        },
        signature: String, // Base64 or URL
        ipAddress: String
      },
      employee: {
        signed: {
          type: Boolean,
          default: false
        },
        signedAt: Date,
        signedBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User'
        },
        signature: String,
        ipAddress: String
      }
    },

    // Contract Documents
    documents: [
      {
        name: String,
        url: {
          type: String,
          required: true
        },
        type: {
          type: String,
          enum: ['contract', 'agreement', 'attachment', 'other']
        },
        uploadedAt: {
          type: Date,
          default: Date.now
        },
        uploadedBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User'
        }
      }
    ],

    // Work Details
    workDescription: {
      type: String,
      maxlength: 2000
    },
    deliverables: [String],
    location: {
      type: String,
      required: true
    },

    // Payment Tracking
    payments: {
      totalPaid: {
        type: Number,
        default: 0
      },
      totalDue: {
        type: Number,
        default: 0
      },
      lastPaymentDate: Date,
      nextPaymentDate: Date
    },

    // Progress Tracking
    progress: {
      percentage: {
        type: Number,
        default: 0,
        min: 0,
        max: 100
      },
      milestonesCompleted: {
        type: Number,
        default: 0
      },
      hoursWorked: {
        type: Number,
        default: 0
      },
      lastUpdated: Date
    },

    // Cancellation/Termination
    cancellation: {
      cancelledBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      reason: String,
      cancelledAt: Date,
      refundAmount: Number
    },

    // Dispute
    dispute: {
      isDisputed: {
        type: Boolean,
        default: false
      },
      raisedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      reason: String,
      raisedAt: Date,
      resolvedAt: Date,
      resolution: String
    },

    // Terms & Conditions
    termsAccepted: {
      employer: {
        type: Boolean,
        default: false
      },
      employee: {
        type: Boolean,
        default: false
      }
    },

    // Special Clauses
    specialClauses: [String],
    confidentialityRequired: {
      type: Boolean,
      default: false
    },

    // Dates
    createdAt: {
      type: Date,
      default: Date.now
    },
    activatedAt: Date,
    completedAt: Date
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Indexes
contractSchema.index({ contractNumber: 1 }, { unique: true });
contractSchema.index({ jobId: 1 });
contractSchema.index({ employerId: 1, status: 1 });
contractSchema.index({ employeeId: 1, status: 1 });
contractSchema.index({ 'terms.startDate': 1 });
contractSchema.index({ createdAt: -1 });

// Generate unique contract number before saving
contractSchema.pre('save', async function (next) {
  if (this.isNew && !this.contractNumber) {
    const year = new Date().getFullYear();
    const random = Math.floor(100000 + Math.random() * 900000);
    this.contractNumber = `W2W-${year}-${random}`;
  }
  next();
});

// Virtual for checking if fully signed
contractSchema.virtual('isFullySigned').get(function () {
  return this.signatures.employer.signed && this.signatures.employee.signed;
});

// Virtual for remaining amount
contractSchema.virtual('remainingAmount').get(function () {
  return this.terms.totalAmount - this.payments.totalPaid;
});

// Check if contract is active
contractSchema.methods.isActive = function () {
  return this.status === 'active' || this.status === 'in_progress';
};

// Check if contract is completed
contractSchema.methods.isCompleted = function () {
  return this.status === 'completed';
};

// Sign contract
contractSchema.methods.signContract = async function (userId, userType, signature, ipAddress) {
  if (userType === 'employer') {
    this.signatures.employer = {
      signed: true,
      signedAt: new Date(),
      signedBy: userId,
      signature,
      ipAddress
    };
  } else if (userType === 'employee') {
    this.signatures.employee = {
      signed: true,
      signedAt: new Date(),
      signedBy: userId,
      signature,
      ipAddress
    };
  }

  // If both signed, activate contract
  if (this.signatures.employer.signed && this.signatures.employee.signed) {
    this.status = 'active';
    this.activatedAt = new Date();
  }

  await this.save();
  return this;
};

// Update progress
contractSchema.methods.updateProgress = async function (percentage, hoursWorked = null) {
  this.progress.percentage = percentage;
  if (hoursWorked !== null) {
    this.progress.hoursWorked = hoursWorked;
  }
  this.progress.lastUpdated = new Date();
  await this.save();
};

// Complete milestone
contractSchema.methods.completeMilestone = async function (milestoneId) {
  const milestone = this.milestones.id(milestoneId);
  if (milestone) {
    milestone.status = 'completed';
    milestone.completedDate = new Date();
    this.progress.milestonesCompleted += 1;
    await this.save();
  }
  return this;
};

module.exports = mongoose.model('Contract', contractSchema);
