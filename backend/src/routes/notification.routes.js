const express = require('express');
const router = express.Router();
const { authenticate } = require('../middlewares/auth');
const {
  getMyNotifications,
  getNotification,
  markAsRead,
  markAsUnread,
  markAllAsRead,
  deleteNotification,
  deleteAllRead,
  deleteAllNotifications,
  getPreferences,
  updatePreferences,
  getStatistics
} = require('../controllers/notification.controller');
const {
  getNotificationsValidation,
  getNotificationValidation,
  updatePreferencesValidation
} = require('../validators/notification.validator');

// All routes require authentication
router.use(authenticate);

// Preferences routes (before parameterized routes)
router.get('/preferences', getPreferences);
router.put('/preferences', updatePreferencesValidation, updatePreferences);

// Statistics
router.get('/statistics', getStatistics);

// Bulk actions (before parameterized routes)
router.patch('/mark-all-read', markAllAsRead);
router.delete('/delete-read', deleteAllRead);
router.delete('/delete-all', deleteAllNotifications);

// Get all notifications for user
router.get('/', getNotificationsValidation, getMyNotifications);

// Single notification operations
router.get('/:id', getNotificationValidation, getNotification);
router.patch('/:id/read', getNotificationValidation, markAsRead);
router.patch('/:id/unread', getNotificationValidation, markAsUnread);
router.delete('/:id', getNotificationValidation, deleteNotification);

module.exports = router;
