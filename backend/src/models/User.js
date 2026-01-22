const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

/**
 * User Schema - Base model for both Employees and Employers
 * Handles authentication and basic profile information
 */
const userSchema = new mongoose.Schema(
  {
    // User Type
    userType: {
      type: String,
      enum: ['employee', 'employer', 'admin'],
      required: [true, 'User type is required']
    },

    // Authentication
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid email']
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      unique: true,
      trim: true,
      match: [/^[0-9]{10}$/, 'Please provide a valid 10-digit phone number']
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false // Don't return password by default
    },

    // Verification Status
    isEmailVerified: {
      type: Boolean,
      default: false
    },
    isPhoneVerified: {
      type: Boolean,
      default: false
    },
    isActive: {
      type: Boolean,
      default: true
    },

    // Basic Profile
    profile: {
      firstName: {
        type: String,
        required: [true, 'First name is required'],
        trim: true
      },
      lastName: {
        type: String,
        required: [true, 'Last name is required'],
        trim: true
      },
      avatar: {
        type: String,
        default: null
      },
      dateOfBirth: {
        type: Date,
        default: null
      },
      gender: {
        type: String,
        enum: ['male', 'female', 'other', null],
        default: null
      },
      address: {
        street: String,
        city: String,
        state: String,
        pincode: String,
        country: {
          type: String,
          default: 'India'
        }
      }
    },

    // Geolocation (for proximity-based matching)
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point'
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        default: [0, 0]
      },
      address: String
    },

    // Password Reset
    resetPasswordToken: String,
    resetPasswordExpire: Date,

    // Email Verification
    emailVerificationToken: String,
    emailVerificationExpire: Date,

    // Phone Verification
    phoneOTP: String,
    phoneOTPExpire: Date,

    // Last Activity
    lastLoginAt: Date,
    lastActiveAt: Date,

    // Notification Preferences
    notificationPreferences: {
      inApp: {
        contract: { type: Boolean, default: true },
        payment: { type: Boolean, default: true },
        application: { type: Boolean, default: true },
        review: { type: Boolean, default: true },
        dispute: { type: Boolean, default: true },
        message: { type: Boolean, default: true }
      },
      push: {
        contract: { type: Boolean, default: true },
        payment: { type: Boolean, default: true },
        application: { type: Boolean, default: true },
        review: { type: Boolean, default: true },
        dispute: { type: Boolean, default: true },
        message: { type: Boolean, default: true }
      }
    },

    // Saved Searches
    savedSearches: [
      {
        name: {
          type: String,
          required: true,
          trim: true
        },
        searchType: {
          type: String,
          enum: ['jobs', 'employees', 'employers'],
          required: true
        },
        filters: {
          type: mongoose.Schema.Types.Mixed,
          required: true
        },
        notifyOnMatch: {
          type: Boolean,
          default: false
        },
        lastUsed: {
          type: Date,
          default: Date.now
        },
        createdAt: {
          type: Date,
          default: Date.now
        }
      }
    ]
  },
  {
    timestamps: true, // Adds createdAt and updatedAt
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Indexes for performance
userSchema.index({ email: 1 });
userSchema.index({ phone: 1 });
userSchema.index({ userType: 1 });
userSchema.index({ location: '2dsphere' }); // Geospatial index

// Virtual for full name
userSchema.virtual('fullName').get(function () {
  return `${this.profile.firstName} ${this.profile.lastName}`;
});

// Hash password before saving
userSchema.pre('save', async function (next) {
  // Only hash if password is modified
  if (!this.isModified('password')) {
    return next();
  }

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Method to compare password
userSchema.methods.comparePassword = async function (candidatePassword) {
  try {
    return await bcrypt.compare(candidatePassword, this.password);
  } catch (error) {
    throw new Error('Password comparison failed');
  }
};

// Method to check if user is verified
userSchema.methods.isVerified = function () {
  return this.isEmailVerified && this.isPhoneVerified;
};

// Static method to find by email or phone
userSchema.statics.findByCredentials = async function (emailOrPhone) {
  const user = await this.findOne({
    $or: [{ email: emailOrPhone }, { phone: emailOrPhone }]
  }).select('+password');
  
  return user;
};

module.exports = mongoose.model('User', userSchema);
