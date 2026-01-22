const Notification = require('../models/Notification');
const User = require('../models/User');
const logger = require('../utils/logger');

/**
 * Create a notification
 * @param {Object} notificationData - Notification data
 * @returns {Promise<Object>} Created notification
 */
const createNotification = async (notificationData) => {
  try {
    const {
      recipient,
      type,
      title,
      message,
      relatedUser,
      relatedId,
      actionUrl,
      priority = 'medium',
      metadata = {}
    } = notificationData;

    // Check if recipient exists
    const user = await User.findById(recipient);
    if (!user) {
      throw new Error('Recipient user not found');
    }

    // Check user preferences
    if (user.notificationPreferences?.inApp?.[type] === false) {
      logger.info(`Notification skipped for user ${recipient} - ${type} disabled in preferences`);
      return null;
    }

    // Create notification
    const notification = await Notification.create({
      recipient,
      type,
      title,
      message,
      relatedUser,
      relatedId,
      actionUrl,
      priority,
      metadata
    });

    // Emit to Socket.io if available
    const io = global.io;
    if (io) {
      io.to(`user_${recipient}`).emit('notification', {
        notification,
        unreadCount: await Notification.countDocuments({
          recipient,
          isRead: false
        })
      });
    }

    logger.info(`Notification created for user ${recipient}: ${type}`);
    return notification;
  } catch (error) {
    logger.error('Create notification error:', error);
    throw error;
  }
};

/**
 * Create multiple notifications
 * @param {Array} notificationsData - Array of notification data objects
 * @returns {Promise<Array>} Created notifications
 */
const createBulkNotifications = async (notificationsData) => {
  try {
    const notifications = [];

    for (const data of notificationsData) {
      try {
        const notification = await createNotification(data);
        if (notification) {
          notifications.push(notification);
        }
      } catch (error) {
        logger.error(`Failed to create notification for ${data.recipient}:`, error);
      }
    }

    return notifications;
  } catch (error) {
    logger.error('Create bulk notifications error:', error);
    throw error;
  }
};

/**
 * Notify contract signed
 */
const notifyContractSigned = async (contract, signedBy) => {
  const otherParty = contract.employer.toString() === signedBy.toString()
    ? contract.employee
    : contract.employer;

  return createNotification({
    recipient: otherParty,
    type: 'contract',
    title: 'Contract Signed',
    message: `${signedBy.name || 'User'} has signed the contract "${contract.title}"`,
    relatedUser: signedBy,
    relatedId: contract._id,
    actionUrl: `/contracts/${contract._id}`,
    priority: 'high'
  });
};

/**
 * Notify contract completed
 */
const notifyContractCompleted = async (contract) => {
  return createBulkNotifications([
    {
      recipient: contract.employee,
      type: 'contract',
      title: 'Contract Completed',
      message: `Contract "${contract.title}" has been marked as completed`,
      relatedId: contract._id,
      actionUrl: `/contracts/${contract._id}`,
      priority: 'high'
    },
    {
      recipient: contract.employer,
      type: 'contract',
      title: 'Contract Completed',
      message: `Contract "${contract.title}" has been completed`,
      relatedId: contract._id,
      actionUrl: `/contracts/${contract._id}`,
      priority: 'medium'
    }
  ]);
};

/**
 * Notify payment received
 */
const notifyPaymentReceived = async (payment, contract) => {
  return createNotification({
    recipient: contract.employee,
    type: 'payment',
    title: 'Payment Received',
    message: `Payment of ₹${payment.amount} has been received for "${contract.title}"`,
    relatedUser: contract.employer,
    relatedId: payment._id,
    actionUrl: `/payments/${payment._id}`,
    priority: 'high',
    metadata: {
      amount: payment.amount,
      contractId: contract._id
    }
  });
};

/**
 * Notify payment released from escrow
 */
const notifyPaymentReleased = async (payment, contract) => {
  return createNotification({
    recipient: contract.employee,
    type: 'payment',
    title: 'Payment Released',
    message: `Payment of ₹${payment.employeeAmount} has been released for "${contract.title}"`,
    relatedUser: contract.employer,
    relatedId: payment._id,
    actionUrl: `/payments/${payment._id}`,
    priority: 'high',
    metadata: {
      amount: payment.employeeAmount,
      contractId: contract._id
    }
  });
};

/**
 * Notify application status changed
 */
const notifyApplicationStatusChange = async (application, job) => {
  const statusMessages = {
    shortlisted: 'Your application has been shortlisted',
    rejected: 'Your application has been rejected',
    accepted: 'Congratulations! Your application has been accepted'
  };

  return createNotification({
    recipient: application.employee,
    type: 'application',
    title: 'Application Status Update',
    message: `${statusMessages[application.status]} for "${job.title}"`,
    relatedUser: job.postedBy,
    relatedId: application._id,
    actionUrl: `/applications/${application._id}`,
    priority: application.status === 'accepted' ? 'high' : 'medium'
  });
};

/**
 * Notify new application received
 */
const notifyNewApplication = async (application, job, employee) => {
  return createNotification({
    recipient: job.postedBy,
    type: 'application',
    title: 'New Application Received',
    message: `${employee.name} has applied for "${job.title}"`,
    relatedUser: employee._id,
    relatedId: application._id,
    actionUrl: `/applications/${application._id}`,
    priority: 'medium'
  });
};

/**
 * Notify new review received
 */
const notifyNewReview = async (review, reviewer, contract) => {
  return createNotification({
    recipient: review.reviewedUser,
    type: 'review',
    title: 'New Review Received',
    message: `${reviewer.name} left you a ${review.rating}-star review`,
    relatedUser: reviewer._id,
    relatedId: review._id,
    actionUrl: `/reviews/${review._id}`,
    priority: 'medium',
    metadata: {
      rating: review.rating,
      contractId: contract._id
    }
  });
};

/**
 * Notify review reply
 */
const notifyReviewReply = async (review, replier) => {
  return createNotification({
    recipient: review.reviewer,
    type: 'review',
    title: 'Reply to Your Review',
    message: `${replier.name} replied to your review`,
    relatedUser: replier._id,
    relatedId: review._id,
    actionUrl: `/reviews/${review._id}`,
    priority: 'low'
  });
};

/**
 * Notify work log submitted
 */
const notifyWorkLogSubmitted = async (workLog, contract, employee) => {
  return createNotification({
    recipient: contract.employer,
    type: 'contract',
    title: 'Work Log Submitted',
    message: `${employee.name} submitted work log for "${contract.title}"`,
    relatedUser: employee._id,
    relatedId: workLog._id,
    actionUrl: `/worklogs/${workLog._id}`,
    priority: 'medium'
  });
};

/**
 * Notify work log approved/rejected
 */
const notifyWorkLogStatus = async (workLog, contract, status) => {
  return createNotification({
    recipient: contract.employee,
    type: 'contract',
    title: `Work Log ${status === 'approved' ? 'Approved' : 'Rejected'}`,
    message: `Your work log for "${contract.title}" has been ${status}`,
    relatedUser: contract.employer,
    relatedId: workLog._id,
    actionUrl: `/worklogs/${workLog._id}`,
    priority: status === 'approved' ? 'medium' : 'high'
  });
};

/**
 * Notify dispute raised
 */
const notifyDisputeRaised = async (contract, raisedBy, otherParty) => {
  return createNotification({
    recipient: otherParty,
    type: 'dispute',
    title: 'Dispute Raised',
    message: `A dispute has been raised on contract "${contract.title}"`,
    relatedUser: raisedBy,
    relatedId: contract._id,
    actionUrl: `/contracts/${contract._id}`,
    priority: 'urgent'
  });
};

/**
 * Notify dispute resolved
 */
const notifyDisputeResolved = async (contract) => {
  return createBulkNotifications([
    {
      recipient: contract.employee,
      type: 'dispute',
      title: 'Dispute Resolved',
      message: `The dispute on contract "${contract.title}" has been resolved`,
      relatedId: contract._id,
      actionUrl: `/contracts/${contract._id}`,
      priority: 'high'
    },
    {
      recipient: contract.employer,
      type: 'dispute',
      title: 'Dispute Resolved',
      message: `The dispute on contract "${contract.title}" has been resolved`,
      relatedId: contract._id,
      actionUrl: `/contracts/${contract._id}`,
      priority: 'high'
    }
  ]);
};

module.exports = {
  createNotification,
  createBulkNotifications,
  notifyContractSigned,
  notifyContractCompleted,
  notifyPaymentReceived,
  notifyPaymentReleased,
  notifyApplicationStatusChange,
  notifyNewApplication,
  notifyNewReview,
  notifyReviewReply,
  notifyWorkLogSubmitted,
  notifyWorkLogStatus,
  notifyDisputeRaised,
  notifyDisputeResolved
};
