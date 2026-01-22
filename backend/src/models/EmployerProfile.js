const mongoose = require('mongoose');

/**
 * Employer Profile Schema
 * Extends User model with employer/company-specific information
 * Includes company details, verification status, and hiring history
 */
const employerProfileSchema = new mongoose.Schema(
  {
    // Reference to User
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },

    // Company Information
    companyName: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true
    },
    companyType: {
      type: String,
      enum: [
        'Private Limited',
        'Public Limited',
        'Partnership',
        'Sole Proprietorship',
        'LLP',
        'Individual',
        'Other'
      ],
      default: 'Private Limited'
    },
    companyLogo: {
      type: String,
      default: null
    },
    description: {
      type: String,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
      trim: true
    },
    website: {
      type: String,
      trim: true,
      match: [
        /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/,
        'Please provide a valid website URL'
      ]
    },
    foundedYear: {
      type: Number,
      min: 1900,
      max: new Date().getFullYear()
    },

    // Company Size
    companySize: {
      type: String,
      enum: ['1-10', '11-50', '51-200', '201-500', '501-1000', '1000+'],
      default: '1-10'
    },

    // Industries
    industries: [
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

    // Tax & Legal Information
    gstNumber: {
      type: String,
      trim: true,
      match: [
        /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/,
        'Please provide a valid GST number'
      ]
    },
    panNumber: {
      type: String,
      trim: true,
      match: [/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, 'Please provide a valid PAN number']
    },

    // Verification
    verificationStatus: {
      type: String,
      enum: ['pending', 'under_review', 'verified', 'rejected'],
      default: 'pending'
    },
    verifiedAt: {
      type: Date,
      default: null
    },
    verificationNotes: {
      type: String,
      default: null
    },

    // Documents
    documents: [
      {
        type: {
          type: String,
          enum: [
            'company_registration',
            'gst_certificate',
            'pan_card',
            'address_proof',
            'id_proof',
            'other'
          ],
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

    // Contact Information
    contactPerson: {
      name: String,
      designation: String,
      email: String,
      phone: String
    },

    // Company Address
    companyAddress: {
      street: String,
      city: String,
      state: String,
      pincode: String,
      country: {
        type: String,
        default: 'India'
      }
    },

    // Hiring Statistics
    hiringStats: {
      totalJobsPosted: {
        type: Number,
        default: 0
      },
      activeJobs: {
        type: Number,
        default: 0
      },
      completedJobs: {
        type: Number,
        default: 0
      },
      totalHires: {
        type: Number,
        default: 0
      },
      totalSpent: {
        type: Number,
        default: 0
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
        communication: { type: Number, default: 0 },
        paymentPromptness: { type: Number, default: 0 },
        clarity: { type: Number, default: 0 },
        professionalism: { type: Number, default: 0 }
      }
    },

    // Payment Settings
    paymentSettings: {
      preferredPaymentMethod: {
        type: String,
        enum: ['razorpay', 'stripe', 'bank_transfer', 'upi'],
        default: 'razorpay'
      },
      autoReleasePayment: {
        type: Boolean,
        default: false
      },
      paymentTermsDays: {
        type: Number,
        default: 0 // 0 means immediate
      }
    },

    // Preferences
    preferences: {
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
      },
      autoAcceptApplications: {
        type: Boolean,
        default: false
      }
    },

    // Social Media
    socialMedia: {
      linkedin: String,
      facebook: String,
      twitter: String,
      instagram: String
    },

    // Subscription (for premium features)
    subscription: {
      plan: {
        type: String,
        enum: ['free', 'basic', 'premium', 'enterprise'],
        default: 'free'
      },
      startDate: Date,
      endDate: Date,
      isActive: {
        type: Boolean,
        default: false
      }
    },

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
employerProfileSchema.index({ userId: 1 });
employerProfileSchema.index({ verificationStatus: 1 });
employerProfileSchema.index({ 'rating.average': -1 });
employerProfileSchema.index({ industries: 1 });
employerProfileSchema.index({ companyName: 'text', description: 'text' }); // Text search

// Calculate profile completion percentage
employerProfileSchema.methods.calculateProfileCompletion = function () {
  let completion = 0;
  const fields = [
    this.companyName,
    this.companyType,
    this.description,
    this.industries.length > 0,
    this.companyAddress.city,
    this.contactPerson.name,
    this.documents.length > 0,
    this.gstNumber || this.panNumber
  ];

  fields.forEach(field => {
    if (field) completion += 12.5;
  });

  this.profileCompletionPercentage = Math.round(completion);
  this.isProfileComplete = completion >= 80;
  return this.profileCompletionPercentage;
};

// Check if company is verified
employerProfileSchema.methods.isVerified = function () {
  return this.verificationStatus === 'verified';
};

// Virtual populate for user details
employerProfileSchema.virtual('user', {
  ref: 'User',
  localField: 'userId',
  foreignField: '_id',
  justOne: true
});

module.exports = mongoose.model('EmployerProfile', employerProfileSchema);
