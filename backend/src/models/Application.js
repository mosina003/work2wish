const mongoose = require('mongoose');

/**
 * Application Schema
 * Tracks job applications from employees to employers
 * Manages application status and related data
 */
const applicationSchema = new mongoose.Schema(
  {
    // References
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

    // Application Details
    coverLetter: {
      type: String,
      maxlength: [1000, 'Cover letter cannot exceed 1000 characters'],
      trim: true
    },
    proposedRate: {
      amount: {
        type: Number,
        min: 0
      },
      currency: {
        type: String,
        default: 'INR'
      }
    },

    // Availability
    availability: {
      startDate: {
        type: Date,
        required: [true, 'Start date is required']
      },
      endDate: Date,
      isFlexible: {
        type: Boolean,
        default: false
      }
    },

    // Status
    status: {
      type: String,
      enum: ['pending', 'shortlisted', 'accepted', 'rejected', 'withdrawn', 'expired'],
      default: 'pending'
    },

    // Attachments (Resume, Certificates, etc.)
    attachments: [
      {
        name: String,
        url: String,
        type: String,
        uploadedAt: {
          type: Date,
          default: Date.now
        }
      }
    ],

    // Timestamps
    appliedAt: {
      type: Date,
      default: Date.now
    },
    respondedAt: {
      type: Date,
      default: null
    },
    viewedAt: {
      type: Date,
      default: null
    },

    // Employer Response
    employerResponse: {
      message: String,
      respondedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      respondedAt: Date
    },

    // Interview Details (if applicable)
    interview: {
      scheduled: {
        type: Boolean,
        default: false
      },
      scheduledAt: Date,
      location: String,
      meetingLink: String,
      notes: String
    },

    // Matching Score (calculated by algorithm)
    matchScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },

    // Notes (internal - only visible to employer)
    employerNotes: {
      type: String,
      maxlength: 500
    },

    // Notification Status
    notifications: {
      employeeSent: {
        type: Boolean,
        default: false
      },
      employerSent: {
        type: Boolean,
        default: false
      }
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Indexes
applicationSchema.index({ jobId: 1, employeeId: 1 }, { unique: true }); // Prevent duplicate applications
applicationSchema.index({ employeeId: 1, status: 1 });
applicationSchema.index({ employerId: 1, status: 1 });
applicationSchema.index({ appliedAt: -1 });
applicationSchema.index({ matchScore: -1 });

// Virtual populate for job details
applicationSchema.virtual('job', {
  ref: 'Job',
  localField: 'jobId',
  foreignField: '_id',
  justOne: true
});

// Virtual populate for employee details
applicationSchema.virtual('employee', {
  ref: 'User',
  localField: 'employeeId',
  foreignField: '_id',
  justOne: true
});

// Virtual populate for employer details
applicationSchema.virtual('employer', {
  ref: 'User',
  localField: 'employerId',
  foreignField: '_id',
  justOne: true
});

// Check if application is pending
applicationSchema.methods.isPending = function () {
  return this.status === 'pending';
};

// Check if application is viewed
applicationSchema.methods.isViewed = function () {
  return this.viewedAt !== null;
};

// Mark as viewed
applicationSchema.methods.markAsViewed = async function () {
  if (!this.viewedAt) {
    this.viewedAt = new Date();
    await this.save();
  }
};

// Update status with timestamp
applicationSchema.methods.updateStatus = async function (newStatus, message = null) {
  this.status = newStatus;
  this.respondedAt = new Date();
  
  if (message) {
    this.employerResponse = {
      message,
      respondedAt: new Date()
    };
  }
  
  await this.save();
  return this;
};

// Static method to get applications for a job
applicationSchema.statics.getJobApplications = function (jobId, status = null) {
  const query = { jobId };
  if (status) {
    query.status = status;
  }
  return this.find(query)
    .populate('employeeId', 'profile email phone rating')
    .sort({ appliedAt: -1 });
};

// Static method to get employee's applications
applicationSchema.statics.getEmployeeApplications = function (employeeId, status = null) {
  const query = { employeeId };
  if (status) {
    query.status = status;
  }
  return this.find(query)
    .populate('jobId', 'title category location budget status')
    .sort({ appliedAt: -1 });
};

module.exports = mongoose.model('Application', applicationSchema);
