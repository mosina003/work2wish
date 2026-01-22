const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  conversation: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Conversation',
    required: true,
    index: true
  },

  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },

  recipient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },

  messageType: {
    type: String,
    enum: ['text', 'image', 'file', 'system'],
    default: 'text',
    required: true
  },

  content: {
    type: String,
    required: function() {
      return this.messageType === 'text' || this.messageType === 'system';
    },
    trim: true,
    maxlength: 5000
  },

  // For file/image attachments
  attachments: [{
    url: {
      type: String,
      required: true
    },
    fileName: {
      type: String,
      required: true
    },
    fileSize: {
      type: Number, // in bytes
      required: true
    },
    mimeType: {
      type: String,
      required: true
    },
    publicId: String // for Cloudinary
  }],

  // Message status
  isDelivered: {
    type: Boolean,
    default: false
  },

  deliveredAt: {
    type: Date
  },

  isRead: {
    type: Boolean,
    default: false
  },

  readAt: {
    type: Date
  },

  // For edited messages
  isEdited: {
    type: Boolean,
    default: false
  },

  editedAt: {
    type: Date
  },

  // For deleted messages
  isDeleted: {
    type: Boolean,
    default: false
  },

  deletedAt: {
    type: Date
  },

  deletedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },

  // For system messages (e.g., "User joined", "Contract signed")
  systemMessageType: {
    type: String,
    enum: ['contract_signed', 'contract_completed', 'payment_received', 'user_joined', 'user_left', 'other']
  },

  // Reply to another message
  replyTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Message'
  }

}, {
  timestamps: true
});

// Indexes for efficient queries
messageSchema.index({ conversation: 1, createdAt: -1 });
messageSchema.index({ sender: 1, createdAt: -1 });
messageSchema.index({ recipient: 1, isRead: 1 });
messageSchema.index({ conversation: 1, isDeleted: 1, createdAt: -1 });

// Virtual for checking if message has attachments
messageSchema.virtual('hasAttachments').get(function() {
  return this.attachments && this.attachments.length > 0;
});

// Method to mark as delivered
messageSchema.methods.markAsDelivered = function() {
  if (!this.isDelivered) {
    this.isDelivered = true;
    this.deliveredAt = new Date();
  }
  return this.save();
};

// Method to mark as read
messageSchema.methods.markAsRead = function() {
  if (!this.isRead) {
    this.isRead = true;
    this.readAt = new Date();
    if (!this.isDelivered) {
      this.isDelivered = true;
      this.deliveredAt = this.readAt;
    }
  }
  return this.save();
};

const Message = mongoose.model('Message', messageSchema);

module.exports = Message;
