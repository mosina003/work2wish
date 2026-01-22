const Message = require('../models/Message');
const Conversation = require('../models/Conversation');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const logger = require('../utils/logger');

/**
 * @desc    Send a new message
 * @route   POST /api/v1/messages
 * @access  Private
 */
exports.sendMessage = async (req, res, next) => {
  try {
    const { recipientId, content, messageType, replyTo, contextType, contextId } = req.body;
    const senderId = req.user.id;

    // Validate recipient exists and is not the sender
    if (senderId === recipientId) {
      throw new ApiError('Cannot send message to yourself', 400);
    }

    const recipient = await User.findById(recipientId);
    if (!recipient) {
      throw new ApiError('Recipient not found', 404);
    }

    // Check if recipient is active
    if (!recipient.isActive) {
      throw new ApiError('Cannot send message to inactive user', 400);
    }

    // Find or create conversation
    let conversation = await Conversation.findOne({
      participants: { $all: [senderId, recipientId] }
    });

    if (!conversation) {
      // Create new conversation
      const sender = await User.findById(senderId);
      
      conversation = await Conversation.create({
        participants: [senderId, recipientId],
        participantDetails: [
          {
            userId: senderId,
            name: sender.profile.firstName + ' ' + sender.profile.lastName,
            userType: sender.userType
          },
          {
            userId: recipientId,
            name: recipient.profile.firstName + ' ' + recipient.profile.lastName,
            userType: recipient.userType
          }
        ],
        contextType: contextType || 'general',
        contextId: contextId || null
      });
    }

    // Create message
    const message = await Message.create({
      conversation: conversation._id,
      sender: senderId,
      recipient: recipientId,
      content,
      messageType: messageType || 'text',
      replyTo: replyTo || null
    });

    // Update conversation
    conversation.lastMessage = message._id;
    conversation.lastMessageAt = message.createdAt;
    conversation.totalMessages += 1;

    // Update unread count for recipient
    const recipientDetail = conversation.participantDetails.find(
      p => p.userId.toString() === recipientId
    );
    if (recipientDetail) {
      recipientDetail.unreadCount += 1;
    }

    await conversation.save();

    // Populate message details
    await message.populate([
      { path: 'sender', select: 'profile.firstName profile.lastName profile.avatar userType' },
      { path: 'recipient', select: 'profile.firstName profile.lastName profile.avatar userType' }
    ]);

    // Emit Socket.io event
    if (global.io) {
      global.io.to(`user_${recipientId}`).emit('message:new', {
        message,
        conversation: {
          _id: conversation._id,
          unreadCount: recipientDetail ? recipientDetail.unreadCount : 1
        }
      });

      // Notify sender the message was sent
      global.io.to(`user_${senderId}`).emit('message:sent', {
        message
      });
    }

    logger.info(`Message sent from ${senderId} to ${recipientId}`);

    res.status(201).json({
      success: true,
      message: 'Message sent successfully',
      data: message
    });

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all conversations for current user
 * @route   GET /api/v1/messages/conversations
 * @access  Private
 */
exports.getConversations = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 20, isArchived } = req.query;

    const query = { participants: userId };

    // Build filter for archived conversations
    if (isArchived === 'true') {
      query['participantDetails.userId'] = userId;
      query['participantDetails.isArchived'] = true;
    } else if (isArchived === 'false') {
      query['participantDetails'] = {
        $elemMatch: {
          userId: userId,
          isArchived: false
        }
      };
    }

    const conversations = await Conversation.find(query)
      .sort({ lastMessageAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .populate('lastMessage')
      .populate('participants', 'profile.firstName profile.lastName profile.avatar userType isActive')
      .lean();

    // Add user-specific unread count
    const conversationsWithUnread = conversations.map(conv => {
      const userDetail = conv.participantDetails.find(
        p => p.userId.toString() === userId
      );
      return {
        ...conv,
        unreadCount: userDetail ? userDetail.unreadCount : 0,
        isArchived: userDetail ? userDetail.isArchived : false,
        isMuted: userDetail ? userDetail.isMuted : false
      };
    });

    const totalConversations = await Conversation.countDocuments(query);

    res.status(200).json({
      success: true,
      data: conversationsWithUnread,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalConversations / limit),
        totalConversations,
        hasNextPage: page * limit < totalConversations
      }
    });

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get messages for a specific conversation
 * @route   GET /api/v1/messages/conversations/:conversationId
 * @access  Private
 */
exports.getMessages = async (req, res, next) => {
  try {
    const { conversationId } = req.params;
    const userId = req.user.id;
    const { page = 1, limit = 50, before } = req.query;

    // Verify user is participant
    const conversation = await Conversation.findOne({
      _id: conversationId,
      participants: userId
    });

    if (!conversation) {
      throw new ApiError('Conversation not found or access denied', 404);
    }

    // Build query
    const query = {
      conversation: conversationId,
      isDeleted: false
    };

    // If 'before' timestamp provided, get messages before that time
    if (before) {
      query.createdAt = { $lt: new Date(before) };
    }

    const messages = await Message.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .populate('sender', 'profile.firstName profile.lastName profile.avatar userType')
      .populate('replyTo', 'content sender createdAt')
      .lean();

    const totalMessages = await Message.countDocuments(query);

    // Mark messages as delivered
    await Message.updateMany(
      {
        conversation: conversationId,
        recipient: userId,
        isDelivered: false
      },
      {
        $set: {
          isDelivered: true,
          deliveredAt: new Date()
        }
      }
    );

    res.status(200).json({
      success: true,
      data: messages.reverse(), // Return in chronological order
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalMessages / limit),
        totalMessages,
        hasNextPage: page * limit < totalMessages
      }
    });

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Mark conversation messages as read
 * @route   PATCH /api/v1/messages/conversations/:conversationId/read
 * @access  Private
 */
exports.markAsRead = async (req, res, next) => {
  try {
    const { conversationId } = req.params;
    const userId = req.user.id;

    // Verify conversation and user is participant
    const conversation = await Conversation.findOne({
      _id: conversationId,
      participants: userId
    });

    if (!conversation) {
      throw new ApiError('Conversation not found or access denied', 404);
    }

    // Mark all unread messages as read
    const result = await Message.updateMany(
      {
        conversation: conversationId,
        recipient: userId,
        isRead: false
      },
      {
        $set: {
          isRead: true,
          readAt: new Date(),
          isDelivered: true,
          deliveredAt: new Date()
        }
      }
    );

    // Update conversation unread count
    const userDetail = conversation.participantDetails.find(
      p => p.userId.toString() === userId
    );
    if (userDetail) {
      userDetail.unreadCount = 0;
      userDetail.lastReadAt = new Date();
      await conversation.save();
    }

    // Emit Socket.io event to sender
    if (global.io) {
      const otherParticipant = conversation.participants.find(
        p => p.toString() !== userId
      );
      if (otherParticipant) {
        global.io.to(`user_${otherParticipant}`).emit('messages:read', {
          conversationId,
          readBy: userId,
          readAt: new Date()
        });
      }
    }

    logger.info(`User ${userId} marked ${result.modifiedCount} messages as read in conversation ${conversationId}`);

    res.status(200).json({
      success: true,
      message: 'Messages marked as read',
      data: {
        markedCount: result.modifiedCount
      }
    });

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a message
 * @route   DELETE /api/v1/messages/:messageId
 * @access  Private
 */
exports.deleteMessage = async (req, res, next) => {
  try {
    const { messageId } = req.params;
    const userId = req.user.id;

    const message = await Message.findById(messageId);

    if (!message) {
      throw new ApiError('Message not found', 404);
    }

    // Only sender can delete their message
    if (message.sender.toString() !== userId) {
      throw new ApiError('Not authorized to delete this message', 403);
    }

    // Soft delete
    message.isDeleted = true;
    message.deletedAt = new Date();
    message.deletedBy = userId;
    await message.save();

    // Emit Socket.io event
    if (global.io) {
      global.io.to(`user_${message.recipient}`).emit('message:deleted', {
        messageId: message._id,
        conversationId: message.conversation
      });
    }

    logger.info(`Message ${messageId} deleted by user ${userId}`);

    res.status(200).json({
      success: true,
      message: 'Message deleted successfully'
    });

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Edit a message
 * @route   PATCH /api/v1/messages/:messageId
 * @access  Private
 */
exports.editMessage = async (req, res, next) => {
  try {
    const { messageId } = req.params;
    const { content } = req.body;
    const userId = req.user.id;

    const message = await Message.findById(messageId);

    if (!message) {
      throw new ApiError('Message not found', 404);
    }

    // Only sender can edit their message
    if (message.sender.toString() !== userId) {
      throw new ApiError('Not authorized to edit this message', 403);
    }

    // Can only edit text messages
    if (message.messageType !== 'text') {
      throw new ApiError('Can only edit text messages', 400);
    }

    // Update message
    message.content = content;
    message.isEdited = true;
    message.editedAt = new Date();
    await message.save();

    await message.populate('sender', 'profile.firstName profile.lastName profile.avatar userType');

    // Emit Socket.io event
    if (global.io) {
      global.io.to(`user_${message.recipient}`).emit('message:edited', {
        message
      });
    }

    logger.info(`Message ${messageId} edited by user ${userId}`);

    res.status(200).json({
      success: true,
      message: 'Message updated successfully',
      data: message
    });

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Archive/Unarchive a conversation
 * @route   PATCH /api/v1/messages/conversations/:conversationId/archive
 * @access  Private
 */
exports.toggleArchive = async (req, res, next) => {
  try {
    const { conversationId } = req.params;
    const userId = req.user.id;
    const { isArchived } = req.body;

    const conversation = await Conversation.findOne({
      _id: conversationId,
      participants: userId
    });

    if (!conversation) {
      throw new ApiError('Conversation not found or access denied', 404);
    }

    // Update archive status for user
    const userDetail = conversation.participantDetails.find(
      p => p.userId.toString() === userId
    );

    if (userDetail) {
      userDetail.isArchived = isArchived;
      await conversation.save();
    }

    logger.info(`Conversation ${conversationId} ${isArchived ? 'archived' : 'unarchived'} by user ${userId}`);

    res.status(200).json({
      success: true,
      message: `Conversation ${isArchived ? 'archived' : 'unarchived'} successfully`
    });

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Mute/Unmute a conversation
 * @route   PATCH /api/v1/messages/conversations/:conversationId/mute
 * @access  Private
 */
exports.toggleMute = async (req, res, next) => {
  try {
    const { conversationId } = req.params;
    const userId = req.user.id;
    const { isMuted } = req.body;

    const conversation = await Conversation.findOne({
      _id: conversationId,
      participants: userId
    });

    if (!conversation) {
      throw new ApiError('Conversation not found or access denied', 404);
    }

    // Update mute status for user
    const userDetail = conversation.participantDetails.find(
      p => p.userId.toString() === userId
    );

    if (userDetail) {
      userDetail.isMuted = isMuted;
      await conversation.save();
    }

    logger.info(`Conversation ${conversationId} ${isMuted ? 'muted' : 'unmuted'} by user ${userId}`);

    res.status(200).json({
      success: true,
      message: `Conversation ${isMuted ? 'muted' : 'unmuted'} successfully`
    });

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Search messages
 * @route   GET /api/v1/messages/search
 * @access  Private
 */
exports.searchMessages = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { query, conversationId, page = 1, limit = 20 } = req.query;

    if (!query) {
      throw new ApiError('Search query is required', 400);
    }

    // Get user's conversations
    const userConversations = await Conversation.find({
      participants: userId
    }).select('_id');

    const conversationIds = userConversations.map(c => c._id);

    // Build search query
    const searchQuery = {
      conversation: conversationId ? conversationId : { $in: conversationIds },
      content: { $regex: query, $options: 'i' },
      messageType: 'text',
      isDeleted: false
    };

    const messages = await Message.find(searchQuery)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .populate('sender', 'profile.firstName profile.lastName profile.avatar')
      .populate('conversation', 'participants')
      .lean();

    const totalResults = await Message.countDocuments(searchQuery);

    res.status(200).json({
      success: true,
      data: messages,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalResults / limit),
        totalResults,
        hasNextPage: page * limit < totalResults
      }
    });

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get unread message count
 * @route   GET /api/v1/messages/unread/count
 * @access  Private
 */
exports.getUnreadCount = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const conversations = await Conversation.find({
      participants: userId
    }).lean();

    let totalUnread = 0;
    conversations.forEach(conv => {
      const userDetail = conv.participantDetails.find(
        p => p.userId.toString() === userId
      );
      if (userDetail) {
        totalUnread += userDetail.unreadCount || 0;
      }
    });

    res.status(200).json({
      success: true,
      data: {
        unreadCount: totalUnread,
        conversationsWithUnread: conversations.filter(conv => {
          const userDetail = conv.participantDetails.find(
            p => p.userId.toString() === userId
          );
          return userDetail && userDetail.unreadCount > 0;
        }).length
      }
    });

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get conversation by user ID (find or create)
 * @route   POST /api/v1/messages/conversations/user/:userId
 * @access  Private
 */
exports.getOrCreateConversation = async (req, res, next) => {
  try {
    const { userId: recipientId } = req.params;
    const senderId = req.user.id;

    if (senderId === recipientId) {
      throw new ApiError('Cannot create conversation with yourself', 400);
    }

    // Check if recipient exists
    const recipient = await User.findById(recipientId);
    if (!recipient) {
      throw new ApiError('User not found', 404);
    }

    // Find existing conversation
    let conversation = await Conversation.findOne({
      participants: { $all: [senderId, recipientId] }
    }).populate('participants', 'profile.firstName profile.lastName profile.avatar userType isActive')
      .populate('lastMessage');

    if (!conversation) {
      // Create new conversation
      const sender = await User.findById(senderId);
      
      conversation = await Conversation.create({
        participants: [senderId, recipientId],
        participantDetails: [
          {
            userId: senderId,
            name: sender.profile.firstName + ' ' + sender.profile.lastName,
            userType: sender.userType
          },
          {
            userId: recipientId,
            name: recipient.profile.firstName + ' ' + recipient.profile.lastName,
            userType: recipient.userType
          }
        ]
      });

      await conversation.populate('participants', 'profile.firstName profile.lastName profile.avatar userType isActive');
    }

    // Add user-specific details
    const userDetail = conversation.participantDetails.find(
      p => p.userId.toString() === senderId
    );

    const conversationData = conversation.toObject();
    conversationData.unreadCount = userDetail ? userDetail.unreadCount : 0;
    conversationData.isArchived = userDetail ? userDetail.isArchived : false;
    conversationData.isMuted = userDetail ? userDetail.isMuted : false;

    res.status(200).json({
      success: true,
      data: conversationData
    });

  } catch (error) {
    next(error);
  }
};
