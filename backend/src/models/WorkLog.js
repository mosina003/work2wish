const mongoose = require('mongoose');

/**
 * Work Log Schema
 * Tracks daily work entries, time logs, and location check-ins
 * Used for attendance, time tracking, and work verification
 */
const workLogSchema = new mongoose.Schema(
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
      required: [true, 'Job ID is required']
    },
    employeeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Employee ID is required']
    },
    employerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Employer ID is required']
    },

    // Date
    date: {
      type: Date,
      required: [true, 'Date is required'],
      default: Date.now
    },

    // Time Tracking
    checkIn: {
      time: {
        type: Date,
        required: [true, 'Check-in time is required']
      },
      location: {
        type: {
          type: String,
          enum: ['Point'],
          default: 'Point'
        },
        coordinates: {
          type: [Number], // [longitude, latitude]
          required: true
        }
      },
      address: String,
      photo: String, // Optional check-in photo
      notes: String
    },

    checkOut: {
      time: Date,
      location: {
        type: {
          type: String,
          enum: ['Point'],
          default: 'Point'
        },
        coordinates: [Number] // [longitude, latitude]
      },
      address: String,
      photo: String,
      notes: String
    },

    // Hours Calculation
    hoursWorked: {
      type: Number,
      default: 0,
      min: 0
    },
    breakTime: {
      type: Number, // in minutes
      default: 0
    },
    effectiveHours: {
      type: Number,
      default: 0
    },

    // Work Details
    workDescription: {
      type: String,
      maxlength: [1000, 'Work description cannot exceed 1000 characters'],
      trim: true
    },
    tasksCompleted: [
      {
        task: String,
        completedAt: Date
      }
    ],

    // Work Photos/Evidence
    photos: [
      {
        url: {
          type: String,
          required: true
        },
        caption: String,
        uploadedAt: {
          type: Date,
          default: Date.now
        }
      }
    ],

    // Status
    status: {
      type: String,
      enum: ['pending', 'submitted', 'approved', 'rejected', 'disputed'],
      default: 'pending'
    },

    // Approval
    approval: {
      approvedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      approvedAt: Date,
      rejectionReason: String,
      notes: String
    },

    // Dispute
    dispute: {
      isDisputed: {
        type: Boolean,
        default: false
      },
      reason: String,
      raisedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      raisedAt: Date,
      resolvedAt: Date,
      resolution: String
    },

    // Payment Calculation
    payment: {
      rateType: {
        type: String,
        enum: ['hourly', 'daily', 'fixed']
      },
      rate: Number,
      amount: {
        type: Number,
        default: 0
      },
      isPaid: {
        type: Boolean,
        default: false
      },
      paidAt: Date
    },

    // Location Verification
    locationVerification: {
      isVerified: {
        type: Boolean,
        default: false
      },
      distanceFromJobSite: Number, // in meters
      withinRange: {
        type: Boolean,
        default: true
      }
    },

    // Additional Info
    weather: {
      condition: String,
      temperature: Number
    },
    equipment: [String],
    materials: [String],

    // Flags
    isLateCheckIn: {
      type: Boolean,
      default: false
    },
    isEarlyCheckOut: {
      type: Boolean,
      default: false
    },
    isOvertime: {
      type: Boolean,
      default: false
    },

    // Notes (internal)
    employerNotes: String,
    employeeNotes: String
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Indexes
workLogSchema.index({ contractId: 1, date: -1 });
workLogSchema.index({ employeeId: 1, date: -1 });
workLogSchema.index({ employerId: 1 });
workLogSchema.index({ status: 1 });
workLogSchema.index({ 'checkIn.location': '2dsphere' });

// Calculate hours worked on save
workLogSchema.pre('save', function (next) {
  if (this.checkIn.time && this.checkOut.time) {
    const diffMs = this.checkOut.time - this.checkIn.time;
    const diffHrs = diffMs / (1000 * 60 * 60);
    this.hoursWorked = Math.round(diffHrs * 100) / 100;
    
    // Calculate effective hours (excluding break time)
    const breakHours = this.breakTime / 60;
    this.effectiveHours = Math.max(0, this.hoursWorked - breakHours);
    
    // Calculate payment if rate is set
    if (this.payment.rate && this.payment.rateType === 'hourly') {
      this.payment.amount = this.effectiveHours * this.payment.rate;
    }
  }
  next();
});

// Virtual for work duration string
workLogSchema.virtual('workDuration').get(function () {
  if (this.hoursWorked) {
    const hours = Math.floor(this.hoursWorked);
    const minutes = Math.round((this.hoursWorked - hours) * 60);
    return `${hours}h ${minutes}m`;
  }
  return 'N/A';
});

// Check if work log is approved
workLogSchema.methods.isApproved = function () {
  return this.status === 'approved';
};

// Check if checked out
workLogSchema.methods.isCheckedOut = function () {
  return this.checkOut && this.checkOut.time !== null;
};

// Approve work log
workLogSchema.methods.approve = async function (approverId, notes = null) {
  this.status = 'approved';
  this.approval = {
    approvedBy: approverId,
    approvedAt: new Date(),
    notes
  };
  await this.save();
  return this;
};

// Reject work log
workLogSchema.methods.reject = async function (rejectorId, reason) {
  this.status = 'rejected';
  this.approval = {
    approvedBy: rejectorId,
    approvedAt: new Date(),
    rejectionReason: reason
  };
  await this.save();
  return this;
};

// Checkout method
workLogSchema.methods.checkout = async function (location, address, photo = null, notes = null) {
  this.checkOut = {
    time: new Date(),
    location,
    address,
    photo,
    notes
  };
  this.status = 'submitted';
  await this.save();
  return this;
};

// Static method to get work logs for a contract
workLogSchema.statics.getContractLogs = function (contractId, status = null) {
  const query = { contractId };
  if (status) {
    query.status = status;
  }
  return this.find(query).sort({ date: -1 });
};

// Static method to calculate total hours for a contract
workLogSchema.statics.getTotalHours = async function (contractId) {
  const result = await this.aggregate([
    {
      $match: {
        contractId: mongoose.Types.ObjectId(contractId),
        status: 'approved'
      }
    },
    {
      $group: {
        _id: null,
        totalHours: { $sum: '$effectiveHours' },
        totalAmount: { $sum: '$payment.amount' }
      }
    }
  ]);
  
  return result[0] || { totalHours: 0, totalAmount: 0 };
};

module.exports = mongoose.model('WorkLog', workLogSchema);
