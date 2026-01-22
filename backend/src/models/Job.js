const mongoose = require('mongoose');

/**
 * Job Schema
 * Represents job postings by employers
 * Includes job details, location, budget, and applicant tracking
 */
const jobSchema = new mongoose.Schema(
  {
    // Employer Reference
    employerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Employer ID is required']
    },

    // Job Basic Info
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      maxlength: [150, 'Job title cannot exceed 150 characters']
    },
    description: {
      type: String,
      required: [true, 'Job description is required'],
      maxlength: [5000, 'Description cannot exceed 5000 characters']
    },

    // Category & Skills
    category: {
      type: String,
      required: [true, 'Job category is required'],
      enum: [
        'Construction & Infrastructure',
        'Manufacturing & Fabrication',
        'Automotive & Auto Components',
        'Electrical & Electronics',
        'Healthcare & Medical Equipment',
        'Food Processing',
        'Textile & Apparel',
        'Logistics & Warehousing',
        'Renewable Energy',
        'Heavy Machinery',
        'Other'
      ]
    },
    skills: [
      {
        type: String,
        required: true,
        trim: true
      }
    ],

    // Location
    location: {
      address: {
        type: String,
        required: [true, 'Address is required']
      },
      city: {
        type: String,
        required: true
      },
      state: {
        type: String,
        required: true
      },
      pincode: String,
      country: {
        type: String,
        default: 'India'
      },
      coordinates: {
        type: {
          type: String,
          enum: ['Point'],
          default: 'Point'
        },
        coordinates: {
          type: [Number], // [longitude, latitude]
          required: true
        }
      }
    },

    // Job Type
    jobType: {
      type: String,
      enum: ['onsite', 'remote', 'hybrid'],
      default: 'onsite'
    },

    // Duration
    duration: {
      value: {
        type: Number,
        required: [true, 'Duration value is required']
      },
      unit: {
        type: String,
        enum: ['hours', 'days', 'weeks', 'months'],
        required: true
      }
    },

    // Budget
    budget: {
      type: {
        type: String,
        enum: ['fixed', 'hourly'],
        required: true
      },
      amount: {
        type: Number,
        required: [true, 'Budget amount is required'],
        min: 0
      },
      currency: {
        type: String,
        default: 'INR'
      },
      isNegotiable: {
        type: Boolean,
        default: false
      }
    },

    // Urgency
    urgency: {
      type: String,
      enum: ['immediate', 'within_week', 'within_month', 'flexible'],
      default: 'flexible'
    },

    // Work Schedule
    workSchedule: {
      startDate: {
        type: Date,
        required: true
      },
      endDate: Date,
      timeSlots: [
        {
          day: {
            type: String,
            enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
          },
          startTime: String, // Format: "09:00"
          endTime: String // Format: "18:00"
        }
      ],
      isFlexible: {
        type: Boolean,
        default: false
      }
    },

    // Requirements
    requiredEmployees: {
      type: Number,
      default: 1,
      min: 1
    },
    experienceLevel: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced', 'expert', 'any'],
      default: 'any'
    },
    requirements: {
      type: String,
      maxlength: 2000
    },

    // Attachments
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

    // Status
    status: {
      type: String,
      enum: ['draft', 'active', 'in_progress', 'completed', 'cancelled', 'expired'],
      default: 'draft'
    },

    // Applicants Tracking
    applicants: [
      {
        employeeId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User'
        },
        appliedAt: {
          type: Date,
          default: Date.now
        },
        status: {
          type: String,
          enum: ['pending', 'shortlisted', 'accepted', 'rejected', 'withdrawn'],
          default: 'pending'
        },
        respondedAt: Date
      }
    ],

    // Assigned Employees
    assignedTo: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      }
    ],

    // Views & Saves
    views: {
      type: Number,
      default: 0
    },
    savedBy: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      }
    ],

    // Posting Details
    postedAt: {
      type: Date,
      default: Date.now
    },
    expiresAt: {
      type: Date,
      required: true
    },
    lastUpdatedAt: {
      type: Date,
      default: Date.now
    },

    // Visibility
    isActive: {
      type: Boolean,
      default: true
    },
    isFeatured: {
      type: Boolean,
      default: false
    },

    // Additional Info
    benefits: [String],
    safetyRequirements: [String],
    equipmentProvided: {
      type: Boolean,
      default: false
    },
    equipmentDetails: String
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Indexes
jobSchema.index({ employerId: 1 });
jobSchema.index({ status: 1 });
jobSchema.index({ category: 1 });
jobSchema.index({ 'location.coordinates': '2dsphere' }); // Geospatial index
jobSchema.index({ skills: 1 });
jobSchema.index({ postedAt: -1 });
jobSchema.index({ expiresAt: 1 });
jobSchema.index({ title: 'text', description: 'text' }); // Text search

// Virtual for applicant count
jobSchema.virtual('applicantCount').get(function () {
  return this.applicants.length;
});

// Virtual for pending applicants
jobSchema.virtual('pendingApplicants').get(function () {
  return this.applicants.filter(app => app.status === 'pending').length;
});

// Check if job is expired
jobSchema.methods.isExpired = function () {
  return new Date() > this.expiresAt;
};

// Check if employee has applied
jobSchema.methods.hasApplied = function (employeeId) {
  return this.applicants.some(app => app.employeeId.toString() === employeeId.toString());
};

// Increment view count
jobSchema.methods.incrementViews = async function () {
  this.views += 1;
  await this.save();
};

// Pre-save middleware to auto-expire jobs
jobSchema.pre('save', function (next) {
  if (this.isNew && !this.expiresAt) {
    // Set expiry to 30 days from posting date
    this.expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  }
  next();
});

// Static method to find nearby jobs
jobSchema.statics.findNearby = function (longitude, latitude, maxDistance = 50000) {
  return this.find({
    'location.coordinates': {
      $near: {
        $geometry: {
          type: 'Point',
          coordinates: [longitude, latitude]
        },
        $maxDistance: maxDistance // in meters
      }
    },
    status: 'active',
    isActive: true,
    expiresAt: { $gt: new Date() }
  });
};

module.exports = mongoose.model('Job', jobSchema);
