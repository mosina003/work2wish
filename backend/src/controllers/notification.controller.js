const Notification = require('../models/Notification');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const logger = require('../utils/logger');

/**
 * Get all notifications for authenticated user
 * @route GET /api/v1/notifications
 * @access Private
 */
exports.getMyNotifications = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 20,
      type,
      isRead,
      priority
    } = req.query;

    const query = { recipient: req.user._id };

    // Apply filters
    if (type) query.type = type;
    if (isRead !== undefined) query.isRead = isRead === 'true';
    if (priority) query.priority = priority;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [notifications, total] = await Promise.all([
      Notification.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .populate('relatedUser', 'name email avatar')
        .lean(),
      Notification.countDocuments(query)
    ]);

    // Get unread count
    const unreadCount = await Notification.countDocuments({
      recipient: req.user._id,
      isRead: false
    });

    res.status(200).json({
      success: true,
      data: {
        notifications,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        },
        unreadCount
      }
    });
  } catch (error) {
    logger.error('Get notifications error:', error);
    next(error);
  }
};

/**
 * Get single notification
 * @route GET /api/v1/notifications/:id
 * @access Private
 */
exports.getNotification = async (req, res, next) => {
  try {
    const notification = await Notification.findOne({
      _id: req.params.id,
      recipient: req.user._id
    }).populate('relatedUser', 'name email avatar');

    if (!notification) {
      throw new ApiError(404, 'Notification not found');
    }

    // Mark as read if not already
    if (!notification.isRead) {
      notification.isRead = true;
      notification.readAt = new Date();
      await notification.save();
    }

    res.status(200).json({
      success: true,
      data: notification
    });
  } catch (error) {
    logger.error('Get notification error:', error);
    next(error);
  }
};

/**
 * Mark notification as read
 * @route PATCH /api/v1/notifications/:id/read
 * @access Private
 */
exports.markAsRead = async (req, res, next) => {
  try {
    const notification = await Notification.findOne({
      _id: req.params.id,
      recipient: req.user._id
    });

    if (!notification) {
      throw new ApiError(404, 'Notification not found');
    }

    if (!notification.isRead) {
      notification.isRead = true;
      notification.readAt = new Date();
      await notification.save();
    }

    res.status(200).json({
      success: true,
      message: 'Notification marked as read',
      data: notification
    });
  } catch (error) {
    logger.error('Mark as read error:', error);
    next(error);
  }
};

/**
 * Mark notification as unread
 * @route PATCH /api/v1/notifications/:id/unread
 * @access Private
 */
exports.markAsUnread = async (req, res, next) => {
  try {
    const notification = await Notification.findOne({
      _id: req.params.id,
      recipient: req.user._id
    });

    if (!notification) {
      throw new ApiError(404, 'Notification not found');
    }

    notification.isRead = false;
    notification.readAt = null;
    await notification.save();

    res.status(200).json({
      success: true,
      message: 'Notification marked as unread',
      data: notification
    });
  } catch (error) {
    logger.error('Mark as unread error:', error);
    next(error);
  }
};

/**
 * Mark all notifications as read
 * @route PATCH /api/v1/notifications/mark-all-read
 * @access Private
 */
exports.markAllAsRead = async (req, res, next) => {
  try {
    const result = await Notification.updateMany(
      {
        recipient: req.user._id,
        isRead: false
      },
      {
        $set: {
          isRead: true,
          readAt: new Date()
        }
      }
    );

    res.status(200).json({
      success: true,
      message: `${result.modifiedCount} notifications marked as read`,
      data: { modifiedCount: result.modifiedCount }
    });
  } catch (error) {
    logger.error('Mark all as read error:', error);
    next(error);
  }
};

/**
 * Delete notification
 * @route DELETE /api/v1/notifications/:id
 * @access Private
 */
exports.deleteNotification = async (req, res, next) => {
  try {
    const notification = await Notification.findOne({
      _id: req.params.id,
      recipient: req.user._id
    });

    if (!notification) {
      throw new ApiError(404, 'Notification not found');
    }

    await notification.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Notification deleted successfully'
    });
  } catch (error) {
    logger.error('Delete notification error:', error);
    next(error);
  }
};

/**
 * Delete all read notifications
 * @route DELETE /api/v1/notifications/delete-read
 * @access Private
 */
exports.deleteAllRead = async (req, res, next) => {
  try {
    const result = await Notification.deleteMany({
      recipient: req.user._id,
      isRead: true
    });

    res.status(200).json({
      success: true,
      message: `${result.deletedCount} notifications deleted`,
      data: { deletedCount: result.deletedCount }
    });
  } catch (error) {
    logger.error('Delete all read error:', error);
    next(error);
  }
};

/**
 * Delete all notifications
 * @route DELETE /api/v1/notifications/delete-all
 * @access Private
 */
exports.deleteAllNotifications = async (req, res, next) => {
  try {
    const result = await Notification.deleteMany({
      recipient: req.user._id
    });

    res.status(200).json({
      success: true,
      message: `${result.deletedCount} notifications deleted`,
      data: { deletedCount: result.deletedCount }
    });
  } catch (error) {
    logger.error('Delete all notifications error:', error);
    next(error);
  }
};

/**
 * Get notification preferences
 * @route GET /api/v1/notifications/preferences
 * @access Private
 */
exports.getPreferences = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('notificationPreferences');

    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    // Set default preferences if not exists
    if (!user.notificationPreferences) {
      user.notificationPreferences = {
        inApp: {
          contract: true,
          payment: true,
          application: true,
          review: true,
          dispute: true,
          message: true
        },
        push: {
          contract: true,
          payment: true,
          application: true,
          review: true,
          dispute: true,
          message: true
        }
      };
      await user.save();
    }

    res.status(200).json({
      success: true,
      data: user.notificationPreferences
    });
  } catch (error) {
    logger.error('Get preferences error:', error);
    next(error);
  }
};

/**
 * Update notification preferences
 * @route PUT /api/v1/notifications/preferences
 * @access Private
 */
exports.updatePreferences = async (req, res, next) => {
  try {
    const { inApp, push } = req.body;

    const user = await User.findById(req.user._id);

    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    // Initialize if not exists
    if (!user.notificationPreferences) {
      user.notificationPreferences = {
        inApp: {},
        push: {}
      };
    }

    // Update preferences
    if (inApp) {
      user.notificationPreferences.inApp = {
        ...user.notificationPreferences.inApp,
        ...inApp
      };
    }

    if (push) {
      user.notificationPreferences.push = {
        ...user.notificationPreferences.push,
        ...push
      };
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Notification preferences updated successfully',
      data: user.notificationPreferences
    });
  } catch (error) {
    logger.error('Update preferences error:', error);
    next(error);
  }
};

/**
 * Get notification statistics
 * @route GET /api/v1/notifications/statistics
 * @access Private
 */
exports.getStatistics = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const [
      totalCount,
      unreadCount,
      typeDistribution,
      priorityDistribution,
      recentActivity
    ] = await Promise.all([
      // Total notifications
      Notification.countDocuments({ recipient: userId }),

      // Unread count
      Notification.countDocuments({ recipient: userId, isRead: false }),

      // Type distribution
      Notification.aggregate([
        { $match: { recipient: userId } },
        { $group: { _id: '$type', count: { $sum: 1 } } }
      ]),

      // Priority distribution
      Notification.aggregate([
        { $match: { recipient: userId } },
        { $group: { _id: '$priority', count: { $sum: 1 } } }
      ]),

      // Recent activity (last 7 days)
      Notification.aggregate([
        {
          $match: {
            recipient: userId,
            createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
          }
        },
        {
          $group: {
            _id: {
              $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
            },
            count: { $sum: 1 }
          }
        },
        { $sort: { _id: 1 } }
      ])
    ]);

    // Format distributions
    const typeStats = {};
    typeDistribution.forEach(item => {
      typeStats[item._id] = item.count;
    });

    const priorityStats = {};
    priorityDistribution.forEach(item => {
      priorityStats[item._id] = item.count;
    });

    const activityData = {};
    recentActivity.forEach(item => {
      activityData[item._id] = item.count;
    });

    res.status(200).json({
      success: true,
      data: {
        totalNotifications: totalCount,
        unreadNotifications: unreadCount,
        readPercentage: totalCount > 0 ? ((totalCount - unreadCount) / totalCount * 100).toFixed(2) : 0,
        typeDistribution: typeStats,
        priorityDistribution: priorityStats,
        last7DaysActivity: activityData
      }
    });
  } catch (error) {
    logger.error('Get statistics error:', error);
    next(error);
  }
};
