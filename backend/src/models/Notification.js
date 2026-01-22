const mongoose = require('mongoose');

/**
 * Notification Schema
 * Manages all types of notifications for users
 * Supports in-app, email, and SMS notifications
 */
const notificationSchema = new mongoose.Schema(
  {
    // Recipient
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required']
    },

    // Notification Type
    type: {
      type: String,
      enum: [
        'job_alert',
        'application_received',
        'application_status',
        'job_assigned',
        'contract_created',
        'contract_signed',
        'payment_received',
        'payment_sent',
        'payment_pending',
        'worklog_submitted',
        'worklog_approved',
        'worklog_rejected',
        'review_received',
        'message_received',
        'job_completed',
        'milestone_completed',
        'dispute_raised',
        'account_verified',
        'profile_update',
        'system_update',
        'promotion',
        'reminder'
      ],
      required: true
    },

    // Content
    title: {
      type: String,
      required: [true, 'Title is required'],
      maxlength: 100,
      trim: true
    },
    message: {
      type: String,
      required: [true, 'Message is required'],
      maxlength: 500,
      trim: true
    },

    // Additional Data (flexible JSON)
    data: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },

    // Related References
    relatedJob: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job'
    },
    relatedContract: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Contract'
    },
    relatedUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    relatedApplication: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Application'
    },
    relatedPayment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Payment'
    },

    // Status
    isRead: {
      type: Boolean,
      default: false
    },
    readAt: {
      type: Date,
      default: null
    },

    // Priority
    priority: {
      type: String,
      enum: ['low', 'normal', 'high', 'urgent'],
      default: 'normal'
    },

    // Action Button (optional)
    action: {
      label: String,
      url: String,
      type: {
        type: String,
        enum: ['navigate', 'external_link', 'api_call']
      }
    },

    // Icon/Image
    icon: String,
    image: String,

    // Delivery Channels
    channels: {
      inApp: {
        sent: {
          type: Boolean,
          default: true
        },
        sentAt: {
          type: Date,
          default: Date.now
        }
      },
      email: {
        sent: {
          type: Boolean,
          default: false
        },
        sentAt: Date,
        emailId: String
      },
      sms: {
        sent: {
          type: Boolean,
          default: false
        },
        sentAt: Date,
        messageId: String
      },
      push: {
        sent: {
          type: Boolean,
          default: false
        },
        sentAt: Date,
        messageId: String
      }
    },

    // Scheduling
    scheduledFor: {
      type: Date,
      default: null
    },
    expiresAt: {
      type: Date,
      default: null
    },

    // Grouping (for similar notifications)
    groupKey: String,
    isGrouped: {
      type: Boolean,
      default: false
    },

    // Metadata
    metadata: {
      source: {
        type: String,
        enum: ['system', 'user_action', 'scheduled', 'automation'],
        default: 'system'
      },
      category: String,
      tags: [String]
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Indexes
notificationSchema.index({ userId: 1, isRead: 1, createdAt: -1 });
notificationSchema.index({ type: 1 });
notificationSchema.index({ createdAt: -1 });
notificationSchema.index({ scheduledFor: 1 });
notificationSchema.index({ expiresAt: 1 });
notificationSchema.index({ groupKey: 1 });

// Virtual for time since creation
notificationSchema.virtual('timeAgo').get(function () {
  const now = new Date();
  const diffMs = now - this.createdAt;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return this.createdAt.toLocaleDateString();
});

// Check if notification is expired
notificationSchema.methods.isExpired = function () {
  if (!this.expiresAt) return false;
  return new Date() > this.expiresAt;
};

// Mark as read
notificationSchema.methods.markAsRead = async function () {
  if (!this.isRead) {
    this.isRead = true;
    this.readAt = new Date();
    await this.save();
  }
  return this;
};

// Mark as unread
notificationSchema.methods.markAsUnread = async function () {
  this.isRead = false;
  this.readAt = null;
  await this.save();
  return this;
};

// Static method to get unread count for user
notificationSchema.statics.getUnreadCount = async function (userId) {
  return await this.countDocuments({
    userId,
    isRead: false,
    $or: [{ expiresAt: null }, { expiresAt: { $gt: new Date() } }]
  });
};

// Static method to mark all as read for user
notificationSchema.statics.markAllAsRead = async function (userId) {
  return await this.updateMany(
    { userId, isRead: false },
    { isRead: true, readAt: new Date() }
  );
};

// Static method to get user notifications with pagination
notificationSchema.statics.getUserNotifications = function (userId, page = 1, limit = 20) {
  return this.find({
    userId,
    $or: [{ expiresAt: null }, { expiresAt: { $gt: new Date() } }]
  })
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .populate('relatedUser', 'profile.firstName profile.lastName profile.avatar')
    .populate('relatedJob', 'title category')
    .lean();
};

// Static method to create and send notification
notificationSchema.statics.createAndSend = async function (notificationData) {
  const notification = new this(notificationData);
  await notification.save();
  
  // TODO: Integrate with email/SMS/push notification services
  // await emailService.send(...)
  // await smsService.send(...)
  // await pushService.send(...)
  
  return notification;
};

// Static method to delete old read notifications (cleanup)
notificationSchema.statics.cleanupOldNotifications = async function (daysOld = 30) {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - daysOld);
  
  return await this.deleteMany({
    isRead: true,
    readAt: { $lt: cutoffDate }
  });
};

// Pre-save middleware to set expiry if not set
notificationSchema.pre('save', function (next) {
  if (this.isNew && !this.expiresAt) {
    // Set default expiry to 90 days
    this.expiresAt = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000);
  }
  next();
});

module.exports = mongoose.model('Notification', notificationSchema);
