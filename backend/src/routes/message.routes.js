const express = require('express');
const router = express.Router();
const messageController = require('../controllers/message.controller');
const { authenticate } = require('../middlewares/auth');
const {
  sendMessageValidation,
  getConversationsValidation,
  getMessagesValidation,
  markAsReadValidation,
  deleteMessageValidation,
  editMessageValidation,
  toggleArchiveValidation,
  toggleMuteValidation,
  searchMessagesValidation,
  getOrCreateConversationValidation
} = require('../validators/message.validator');

// All routes require authentication
router.use(authenticate);

// Message operations
router.post('/', sendMessageValidation, messageController.sendMessage);
router.patch('/:messageId', editMessageValidation, messageController.editMessage);
router.delete('/:messageId', deleteMessageValidation, messageController.deleteMessage);

// Conversation operations
router.get('/conversations', getConversationsValidation, messageController.getConversations);
router.get('/conversations/:conversationId', getMessagesValidation, messageController.getMessages);
router.patch('/conversations/:conversationId/read', markAsReadValidation, messageController.markAsRead);
router.patch('/conversations/:conversationId/archive', toggleArchiveValidation, messageController.toggleArchive);
router.patch('/conversations/:conversationId/mute', toggleMuteValidation, messageController.toggleMute);
router.post('/conversations/user/:userId', getOrCreateConversationValidation, messageController.getOrCreateConversation);

// Search and utility
router.get('/search', searchMessagesValidation, messageController.searchMessages);
router.get('/unread/count', messageController.getUnreadCount);

module.exports = router;
