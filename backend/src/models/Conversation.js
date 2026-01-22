const mongoose = require('mongoose');

const conversationSchema = new mongoose.Schema({
  participants: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }],
  
  participantDetails: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    name: {
      type: String,
      required: true
    },
    userType: {
      type: String,
      enum: ['employee', 'employer'],
      required: true
    },
    lastReadAt: {
      type: Date,
      default: Date.now
    },
    unreadCount: {
      type: Number,
      default: 0,
      min: 0
    },
    isArchived: {
      type: Boolean,
      default: false
    },
    isMuted: {
      type: Boolean,
      default: false
    }
  }],

  lastMessage: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Message'
  },

  lastMessageAt: {
    type: Date,
    default: Date.now
  },

  // Context for the conversation (optional)
  contextType: {
    type: String,
    enum: ['job', 'contract', 'application', 'general'],
    default: 'general'
  },

  contextId: {
    type: mongoose.Schema.Types.ObjectId,
    refPath: 'contextType'
  },

  // Conversation metadata
  totalMessages: {
    type: Number,
    default: 0,
    min: 0
  },

  isActive: {
    type: Boolean,
    default: true
  }

}, {
  timestamps: true
});

// Indexes
conversationSchema.index({ participants: 1 });
conversationSchema.index({ lastMessageAt: -1 });
conversationSchema.index({ 'participantDetails.userId': 1 });
conversationSchema.index({ contextType: 1, contextId: 1 });

// Validate participants array length
conversationSchema.pre('validate', function(next) {
  if (this.participants.length !== 2) {
    next(new Error('Conversation must have exactly 2 participants'));
  }
  if (this.participantDetails.length !== 2) {
    next(new Error('Conversation must have exactly 2 participant details'));
  }
  next();
});

// Ensure unique participants
conversationSchema.pre('save', function(next) {
  const uniqueParticipants = [...new Set(this.participants.map(p => p.toString()))];
  if (uniqueParticipants.length !== 2) {
    next(new Error('Conversation participants must be unique'));
  }
  next();
});

const Conversation = mongoose.model('Conversation', conversationSchema);

module.exports = Conversation;
