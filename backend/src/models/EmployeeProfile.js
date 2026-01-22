const mongoose = require('mongoose');

/**
 * Employee Profile Schema
 * Extends User model with employee-specific information
 * Includes skills, portfolio, availability, and work history
 */
const employeeProfileSchema = new mongoose.Schema(
  {
    // Reference to User
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },

    // Skills & Expertise
    skills: [
      {
        name: {
          type: String,
          required: true,
          trim: true
        },
        level: {
          type: String,
          enum: ['beginner', 'intermediate', 'advanced', 'expert'],
          default: 'intermediate'
        },
        yearsOfExperience: {
          type: Number,
          default: 0,
          min: 0
        },
        verified: {
          type: Boolean,
          default: false
        }
      }
    ],

    // Industry Categories
    categories: [
      {
        type: String,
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
      }
    ],

    // Professional Details
    bio: {
      type: String,
      maxlength: [500, 'Bio cannot exceed 500 characters'],
      trim: true
    },
    hourlyRate: {
      type: Number,
      min: 0,
      default: null
    },
    currency: {
      type: String,
      default: 'INR'
    },

    // Availability
    availability: {
      isAvailable: {
        type: Boolean,
        default: true
      },
      availableDays: {
        type: [String],
        enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
        default: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
      },
      timeSlots: [
        {
          day: String,
          startTime: String, // Format: "09:00"
          endTime: String // Format: "18:00"
        }
      ],
      preferredWorkType: {
        type: String,
        enum: ['onsite', 'remote', 'hybrid', 'any'],
        default: 'any'
      }
    },

    // Documents & Verification
    documents: [
      {
        type: {
          type: String,
          enum: ['id_proof', 'address_proof', 'certificate', 'license', 'other'],
          required: true
        },
        name: String,
        url: {
          type: String,
          required: true
        },
        verificationStatus: {
          type: String,
          enum: ['pending', 'verified', 'rejected'],
          default: 'pending'
        },
        uploadedAt: {
          type: Date,
          default: Date.now
        }
      }
    ],

    // Portfolio
    portfolio: [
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
        images: [String],
        projectUrl: String,
        completedDate: Date,
        createdAt: {
          type: Date,
          default: Date.now
        }
      }
    ],

    // Work History Summary
    workHistory: {
      totalJobsCompleted: {
        type: Number,
        default: 0
      },
      totalEarnings: {
        type: Number,
        default: 0
      },
      successRate: {
        type: Number,
        default: 100,
        min: 0,
        max: 100
      }
    },

    // Ratings & Reviews
    rating: {
      average: {
        type: Number,
        default: 0,
        min: 0,
        max: 5
      },
      count: {
        type: Number,
        default: 0
      },
      breakdown: {
        punctuality: { type: Number, default: 0 },
        quality: { type: Number, default: 0 },
        communication: { type: Number, default: 0 },
        professionalism: { type: Number, default: 0 }
      }
    },

    // Bank Details (for payments)
    bankDetails: {
      accountHolderName: String,
      accountNumber: String,
      ifscCode: String,
      bankName: String,
      upiId: String,
      isVerified: {
        type: Boolean,
        default: false
      }
    },

    // Preferences
    preferences: {
      maxDistanceKm: {
        type: Number,
        default: 50
      },
      minBudget: {
        type: Number,
        default: 0
      },
      notificationsEnabled: {
        type: Boolean,
        default: true
      },
      emailNotifications: {
        type: Boolean,
        default: true
      },
      smsNotifications: {
        type: Boolean,
        default: true
      }
    },

    // Achievements & Badges
    badges: [
      {
        name: String,
        icon: String,
        earnedAt: {
          type: Date,
          default: Date.now
        }
      }
    ],

    // Account Status
    isProfileComplete: {
      type: Boolean,
      default: false
    },
    profileCompletionPercentage: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Indexes
employeeProfileSchema.index({ userId: 1 });
employeeProfileSchema.index({ 'skills.name': 1 });
employeeProfileSchema.index({ categories: 1 });
employeeProfileSchema.index({ 'rating.average': -1 });
employeeProfileSchema.index({ hourlyRate: 1 });
employeeProfileSchema.index({ 'location.coordinates': '2dsphere' }); // Geospatial index
employeeProfileSchema.index({ bio: 'text', 'skills.name': 'text' }); // Text search

// Calculate profile completion percentage
employeeProfileSchema.methods.calculateProfileCompletion = function () {
  let completion = 0;
  const fields = [
    this.bio,
    this.skills.length > 0,
    this.categories.length > 0,
    this.hourlyRate,
    this.portfolio.length > 0,
    this.documents.length > 0,
    this.bankDetails.accountNumber,
    this.availability.availableDays.length > 0
  ];

  fields.forEach(field => {
    if (field) completion += 12.5;
  });

  this.profileCompletionPercentage = Math.round(completion);
  this.isProfileComplete = completion >= 80;
  return this.profileCompletionPercentage;
};

// Virtual populate for user details
employeeProfileSchema.virtual('user', {
  ref: 'User',
  localField: 'userId',
  foreignField: '_id',
  justOne: true
});

module.exports = mongoose.model('EmployeeProfile', employeeProfileSchema);
