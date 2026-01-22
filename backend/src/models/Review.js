const mongoose = require('mongoose');

/**
 * Review Schema
 * Manages ratings and reviews between employers and employees
 * Supports multi-factor ratings and verification
 */
const reviewSchema = new mongoose.Schema(
  {
    // References
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: [true, 'Job ID is required']
    },
    contractId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Contract',
      required: [true, 'Contract ID is required']
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Reviewer ID is required']
    },
    reviewedUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Reviewed user ID is required']
    },

    // Review Type
    reviewType: {
      type: String,
      enum: ['employee_to_employer', 'employer_to_employee'],
      required: true
    },

    // Ratings (1-5 scale)
    rating: {
      overall: {
        type: Number,
        required: [true, 'Overall rating is required'],
        min: [1, 'Rating must be at least 1'],
        max: [5, 'Rating cannot exceed 5']
      },
      // For Employee Reviews
      punctuality: {
        type: Number,
        min: 1,
        max: 5
      },
      quality: {
        type: Number,
        min: 1,
        max: 5
      },
      communication: {
        type: Number,
        min: 1,
        max: 5
      },
      professionalism: {
        type: Number,
        min: 1,
        max: 5
      },
      skillLevel: {
        type: Number,
        min: 1,
        max: 5
      },
      // For Employer Reviews
      paymentPromptness: {
        type: Number,
        min: 1,
        max: 5
      },
      clarity: {
        type: Number,
        min: 1,
        max: 5
      },
      workEnvironment: {
        type: Number,
        min: 1,
        max: 5
      }
    },

    // Review Text
    review: {
      type: String,
      required: [true, 'Review text is required'],
      minlength: [10, 'Review must be at least 10 characters'],
      maxlength: [1000, 'Review cannot exceed 1000 characters'],
      trim: true
    },

    // Title (optional)
    title: {
      type: String,
      maxlength: 100,
      trim: true
    },

    // Photos/Evidence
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

    // Tags
    tags: [
      {
        type: String,
        enum: [
          'reliable',
          'skilled',
          'punctual',
          'professional',
          'communicative',
          'hardworking',
          'creative',
          'efficient',
          'friendly',
          'knowledgeable',
          'fair_payment',
          'clear_instructions',
          'good_communication',
          'safe_workplace',
          'respectful'
        ]
      }
    ],

    // Verification
    isVerified: {
      type: Boolean,
      default: false
    },
    verificationStatus: {
      type: String,
      enum: ['pending', 'verified', 'flagged', 'removed'],
      default: 'pending'
    },

    // Response from reviewed user
    response: {
      text: {
        type: String,
        maxlength: 500
      },
      respondedAt: Date
    },

    // Helpful votes
    helpful: {
      count: {
        type: Number,
        default: 0
      },
      users: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User'
        }
      ]
    },

    // Flags/Reports
    flags: {
      isFlagged: {
        type: Boolean,
        default: false
      },
      flaggedBy: [
        {
          userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
          },
          reason: String,
          flaggedAt: {
            type: Date,
            default: Date.now
          }
        }
      ]
    },

    // Visibility
    isPublic: {
      type: Boolean,
      default: true
    },
    isApproved: {
      type: Boolean,
      default: true
    },

    // Recommendation
    wouldRecommend: {
      type: Boolean,
      default: null
    },
    wouldWorkAgain: {
      type: Boolean,
      default: null
    },

    // Additional Context
    projectDuration: String,
    projectValue: Number,

    // Metadata
    editHistory: [
      {
        editedAt: Date,
        previousRating: Number,
        previousReview: String
      }
    ],
    lastEditedAt: Date
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Indexes
reviewSchema.index({ reviewedUser: 1, createdAt: -1 });
reviewSchema.index({ reviewedBy: 1 });
reviewSchema.index({ jobId: 1 });
reviewSchema.index({ contractId: 1 });
reviewSchema.index({ 'rating.overall': -1 });
reviewSchema.index({ isVerified: 1, isPublic: 1 });

// Ensure one review per contract per user
reviewSchema.index({ contractId: 1, reviewedBy: 1 }, { unique: true });

// Pre-save middleware to calculate overall rating if not provided
reviewSchema.pre('save', function (next) {
  if (this.isModified('rating') && !this.rating.overall) {
    const ratings = [];
    
    if (this.rating.punctuality) ratings.push(this.rating.punctuality);
    if (this.rating.quality) ratings.push(this.rating.quality);
    if (this.rating.communication) ratings.push(this.rating.communication);
    if (this.rating.professionalism) ratings.push(this.rating.professionalism);
    if (this.rating.skillLevel) ratings.push(this.rating.skillLevel);
    if (this.rating.paymentPromptness) ratings.push(this.rating.paymentPromptness);
    if (this.rating.clarity) ratings.push(this.rating.clarity);
    if (this.rating.workEnvironment) ratings.push(this.rating.workEnvironment);
    
    if (ratings.length > 0) {
      const sum = ratings.reduce((a, b) => a + b, 0);
      this.rating.overall = Math.round((sum / ratings.length) * 10) / 10;
    }
  }
  next();
});

// Virtual for rating average
reviewSchema.virtual('ratingAverage').get(function () {
  const ratings = [];
  
  Object.keys(this.rating).forEach(key => {
    if (key !== 'overall' && this.rating[key]) {
      ratings.push(this.rating[key]);
    }
  });
  
  if (ratings.length === 0) return this.rating.overall;
  
  const sum = ratings.reduce((a, b) => a + b, 0);
  return Math.round((sum / ratings.length) * 10) / 10;
});

// Method to add response
reviewSchema.methods.addResponse = async function (responseText) {
  this.response = {
    text: responseText,
    respondedAt: new Date()
  };
  await this.save();
  return this;
};

// Method to mark as helpful
reviewSchema.methods.markAsHelpful = async function (userId) {
  if (!this.helpful.users.includes(userId)) {
    this.helpful.users.push(userId);
    this.helpful.count += 1;
    await this.save();
  }
  return this;
};

// Method to flag review
reviewSchema.methods.flagReview = async function (userId, reason) {
  this.flags.isFlagged = true;
  this.flags.flaggedBy.push({
    userId,
    reason,
    flaggedAt: new Date()
  });
  await this.save();
  return this;
};

// Static method to calculate average rating for a user
reviewSchema.statics.getAverageRating = async function (userId) {
  const result = await this.aggregate([
    {
      $match: {
        reviewedUser: mongoose.Types.ObjectId(userId),
        isPublic: true,
        isApproved: true
      }
    },
    {
      $group: {
        _id: null,
        averageOverall: { $avg: '$rating.overall' },
        averagePunctuality: { $avg: '$rating.punctuality' },
        averageQuality: { $avg: '$rating.quality' },
        averageCommunication: { $avg: '$rating.communication' },
        averageProfessionalism: { $avg: '$rating.professionalism' },
        totalReviews: { $sum: 1 }
      }
    }
  ]);
  
  if (result.length === 0) {
    return {
      averageOverall: 0,
      totalReviews: 0
    };
  }
  
  return result[0];
};

// Static method to get reviews for a user
reviewSchema.statics.getUserReviews = function (userId, limit = 10) {
  return this.find({
    reviewedUser: userId,
    isPublic: true,
    isApproved: true
  })
    .populate('reviewedBy', 'profile.firstName profile.lastName profile.avatar')
    .sort({ createdAt: -1 })
    .limit(limit);
};

module.exports = mongoose.model('Review', reviewSchema);
