const User = require('../models/User');
const EmployeeProfile = require('../models/EmployeeProfile');
const EmployerProfile = require('../models/EmployerProfile');
const Job = require('../models/Job');
const Application = require('../models/Application');
const Contract = require('../models/Contract');
const Payment = require('../models/Payment');
const Review = require('../models/Review');
const Notification = require('../models/Notification');
const ApiError = require('../utils/ApiError');
const logger = require('../utils/logger');

/**
 * Get platform statistics dashboard
 * @route GET /api/v1/admin/dashboard
 * @access Private (Admin only)
 */
exports.getDashboard = async (req, res, next) => {
  try {
    const [
      totalUsers,
      employeeCount,
      employerCount,
      activeUsers,
      totalJobs,
      activeJobs,
      totalApplications,
      totalContracts,
      activeContracts,
      completedContracts,
      totalPayments,
      totalRevenue,
      pendingDisputes,
      totalReviews
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ userType: 'employee' }),
      User.countDocuments({ userType: 'employer' }),
      User.countDocuments({ isActive: true }),
      Job.countDocuments(),
      Job.countDocuments({ status: 'open' }),
      Application.countDocuments(),
      Contract.countDocuments(),
      Contract.countDocuments({ status: 'active' }),
      Contract.countDocuments({ status: 'completed' }),
      Payment.countDocuments(),
      Payment.aggregate([
        { $match: { status: 'completed' } },
        { $group: { _id: null, total: { $sum: '$platformFeeAmount' } } }
      ]),
      Contract.countDocuments({ 'dispute.isDisputed': true, 'dispute.status': 'pending' }),
      Review.countDocuments()
    ]);

    // User growth (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const newUsers = await User.aggregate([
      {
        $match: { createdAt: { $gte: thirtyDaysAgo } }
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Revenue by month (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const revenueByMonth = await Payment.aggregate([
      {
        $match: { 
          status: 'completed',
          createdAt: { $gte: sixMonthsAgo }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          revenue: { $sum: '$platformFeeAmount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.status(200).json({
      success: true,
      data: {
        users: {
          total: totalUsers,
          employees: employeeCount,
          employers: employerCount,
          active: activeUsers
        },
        jobs: {
          total: totalJobs,
          active: activeJobs
        },
        applications: {
          total: totalApplications
        },
        contracts: {
          total: totalContracts,
          active: activeContracts,
          completed: completedContracts
        },
        payments: {
          total: totalPayments,
          revenue: totalRevenue[0]?.total || 0
        },
        disputes: {
          pending: pendingDisputes
        },
        reviews: {
          total: totalReviews
        },
        growth: {
          newUsersLast30Days: newUsers
        },
        revenue: {
          byMonth: revenueByMonth
        }
      }
    });
  } catch (error) {
    logger.error('Get dashboard error:', error);
    next(error);
  }
};

/**
 * Get all users with filters
 * @route GET /api/v1/admin/users
 * @access Private (Admin only)
 */
exports.getAllUsers = async (req, res, next) => {
  try {
    const {
      userType,
      isActive,
      isEmailVerified,
      isPhoneVerified,
      search,
      sortBy = 'createdAt',
      order = 'desc',
      page = 1,
      limit = 20
    } = req.query;

    const query = {};

    // Filters
    if (userType) query.userType = userType;
    if (isActive !== undefined) query.isActive = isActive === 'true';
    if (isEmailVerified !== undefined) query.isEmailVerified = isEmailVerified === 'true';
    if (isPhoneVerified !== undefined) query.isPhoneVerified = isPhoneVerified === 'true';

    // Search
    if (search) {
      query.$or = [
        { name: new RegExp(search, 'i') },
        { email: new RegExp(search, 'i') },
        { phone: new RegExp(search, 'i') }
      ];
    }

    const sort = {};
    sort[sortBy] = order === 'desc' ? -1 : 1;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [users, total] = await Promise.all([
      User.find(query)
        .select('-password')
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      User.countDocuments(query)
    ]);

    res.status(200).json({
      success: true,
      data: {
        users,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        }
      }
    });
  } catch (error) {
    logger.error('Get all users error:', error);
    next(error);
  }
};

/**
 * Get user details by ID
 * @route GET /api/v1/admin/users/:userId
 * @access Private (Admin only)
 */
exports.getUserDetails = async (req, res, next) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId).select('-password').lean();

    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    // Get profile based on user type
    let profile = null;
    if (user.userType === 'employee') {
      profile = await EmployeeProfile.findOne({ userId }).lean();
    } else if (user.userType === 'employer') {
      profile = await EmployerProfile.findOne({ userId }).lean();
    }

    // Get user statistics
    const [jobsPosted, applicationsSubmitted, contractsAsEmployee, contractsAsEmployer, totalReviews] = await Promise.all([
      user.userType === 'employer' ? Job.countDocuments({ postedBy: userId }) : 0,
      user.userType === 'employee' ? Application.countDocuments({ employee: userId }) : 0,
      Contract.countDocuments({ employee: userId }),
      Contract.countDocuments({ employer: userId }),
      Review.countDocuments({ $or: [{ reviewer: userId }, { reviewedUser: userId }] })
    ]);

    res.status(200).json({
      success: true,
      data: {
        user,
        profile,
        statistics: {
          jobsPosted,
          applicationsSubmitted,
          contractsAsEmployee,
          contractsAsEmployer,
          totalReviews
        }
      }
    });
  } catch (error) {
    logger.error('Get user details error:', error);
    next(error);
  }
};

/**
 * Suspend/Activate user account
 * @route PATCH /api/v1/admin/users/:userId/status
 * @access Private (Admin only)
 */
exports.updateUserStatus = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { isActive, reason } = req.body;

    const user = await User.findById(userId);

    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    user.isActive = isActive;
    await user.save();

    // Log action
    logger.info(`Admin ${req.user._id} ${isActive ? 'activated' : 'suspended'} user ${userId}. Reason: ${reason}`);

    // Send notification to user
    const { createNotification } = require('../services/notificationService');
    await createNotification({
      recipient: userId,
      type: 'system',
      title: isActive ? 'Account Activated' : 'Account Suspended',
      message: isActive 
        ? 'Your account has been activated. You can now access all features.' 
        : `Your account has been suspended. Reason: ${reason}`,
      priority: 'high'
    });

    res.status(200).json({
      success: true,
      message: `User ${isActive ? 'activated' : 'suspended'} successfully`,
      data: { userId, isActive }
    });
  } catch (error) {
    logger.error('Update user status error:', error);
    next(error);
  }
};

/**
 * Verify user email/phone manually
 * @route PATCH /api/v1/admin/users/:userId/verify
 * @access Private (Admin only)
 */
exports.verifyUser = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { verificationType } = req.body; // 'email' or 'phone'

    const user = await User.findById(userId);

    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    if (verificationType === 'email') {
      user.isEmailVerified = true;
      user.emailVerificationToken = undefined;
      user.emailVerificationExpire = undefined;
    } else if (verificationType === 'phone') {
      user.isPhoneVerified = true;
      user.phoneOTP = undefined;
      user.phoneOTPExpire = undefined;
    } else {
      throw new ApiError(400, 'Invalid verification type');
    }

    await user.save();

    logger.info(`Admin ${req.user._id} manually verified ${verificationType} for user ${userId}`);

    res.status(200).json({
      success: true,
      message: `${verificationType} verified successfully`,
      data: {
        userId,
        isEmailVerified: user.isEmailVerified,
        isPhoneVerified: user.isPhoneVerified
      }
    });
  } catch (error) {
    logger.error('Verify user error:', error);
    next(error);
  }
};

/**
 * Delete user account
 * @route DELETE /api/v1/admin/users/:userId
 * @access Private (Admin only)
 */
exports.deleteUser = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { hardDelete = false } = req.body;

    const user = await User.findById(userId);

    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    if (hardDelete) {
      // Permanently delete user and all related data
      await Promise.all([
        User.findByIdAndDelete(userId),
        EmployeeProfile.deleteMany({ userId }),
        EmployerProfile.deleteMany({ userId }),
        Job.deleteMany({ postedBy: userId }),
        Application.deleteMany({ employee: userId }),
        Review.deleteMany({ $or: [{ reviewer: userId }, { reviewedUser: userId }] }),
        Notification.deleteMany({ recipient: userId })
      ]);

      logger.warn(`Admin ${req.user._id} HARD DELETED user ${userId}`);
    } else {
      // Soft delete - just deactivate
      user.isActive = false;
      await user.save();

      logger.info(`Admin ${req.user._id} soft deleted (deactivated) user ${userId}`);
    }

    res.status(200).json({
      success: true,
      message: hardDelete ? 'User permanently deleted' : 'User account deactivated',
      data: { userId, hardDelete }
    });
  } catch (error) {
    logger.error('Delete user error:', error);
    next(error);
  }
};

/**
 * Get all disputes
 * @route GET /api/v1/admin/disputes
 * @access Private (Admin only)
 */
exports.getAllDisputes = async (req, res, next) => {
  try {
    const {
      status,
      priority,
      sortBy = 'createdAt',
      order = 'desc',
      page = 1,
      limit = 20
    } = req.query;

    const query = { 'dispute.isDisputed': true };

    // Filters
    if (status) query['dispute.status'] = status;
    if (priority) query['dispute.priority'] = priority;

    const sort = {};
    sort[sortBy] = order === 'desc' ? -1 : 1;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [disputes, total] = await Promise.all([
      Contract.find(query)
        .populate('employee', 'name email avatar')
        .populate('employer', 'name email avatar')
        .populate('dispute.raisedBy', 'name email')
        .populate('dispute.resolvedBy', 'name email')
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      Contract.countDocuments(query)
    ]);

    res.status(200).json({
      success: true,
      data: {
        disputes,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        }
      }
    });
  } catch (error) {
    logger.error('Get all disputes error:', error);
    next(error);
  }
};

/**
 * Resolve dispute
 * @route POST /api/v1/admin/disputes/:contractId/resolve
 * @access Private (Admin only)
 */
exports.resolveDispute = async (req, res, next) => {
  try {
    const { contractId } = req.params;
    const { resolution, favoredParty, refundAmount } = req.body;

    const contract = await Contract.findById(contractId);

    if (!contract) {
      throw new ApiError(404, 'Contract not found');
    }

    if (!contract.dispute || !contract.dispute.isDisputed) {
      throw new ApiError(400, 'No active dispute found for this contract');
    }

    contract.dispute.status = 'resolved';
    contract.dispute.resolution = resolution;
    contract.dispute.resolvedBy = req.user._id;
    contract.dispute.resolvedAt = new Date();

    await contract.save();

    // Send notifications to both parties
    const { createBulkNotifications } = require('../services/notificationService');
    await createBulkNotifications([
      {
        recipient: contract.employee,
        type: 'dispute',
        title: 'Dispute Resolved',
        message: `The dispute on contract "${contract.title}" has been resolved by admin`,
        relatedId: contract._id,
        actionUrl: `/contracts/${contract._id}`,
        priority: 'high'
      },
      {
        recipient: contract.employer,
        type: 'dispute',
        title: 'Dispute Resolved',
        message: `The dispute on contract "${contract.title}" has been resolved by admin`,
        relatedId: contract._id,
        actionUrl: `/contracts/${contract._id}`,
        priority: 'high'
      }
    ]);

    logger.info(`Admin ${req.user._id} resolved dispute for contract ${contractId}`);

    res.status(200).json({
      success: true,
      message: 'Dispute resolved successfully',
      data: contract
    });
  } catch (error) {
    logger.error('Resolve dispute error:', error);
    next(error);
  }
};

/**
 * Get all reported content
 * @route GET /api/v1/admin/reports
 * @access Private (Admin only)
 */
exports.getReports = async (req, res, next) => {
  try {
    const { status = 'pending', page = 1, limit = 20 } = req.query;

    const query = { 'reports.0': { $exists: true } };
    
    if (status === 'pending') {
      query['reports'] = { 
        $elemMatch: { status: 'pending' } 
      };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [reports, total] = await Promise.all([
      Review.find(query)
        .populate('reviewer', 'name email')
        .populate('reviewedUser', 'name email')
        .populate('reports.reportedBy', 'name email')
        .sort({ 'reports.reportedAt': -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      Review.countDocuments(query)
    ]);

    res.status(200).json({
      success: true,
      data: {
        reports,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        }
      }
    });
  } catch (error) {
    logger.error('Get reports error:', error);
    next(error);
  }
};

/**
 * Handle reported content
 * @route POST /api/v1/admin/reports/:reviewId/action
 * @access Private (Admin only)
 */
exports.handleReport = async (req, res, next) => {
  try {
    const { reviewId } = req.params;
    const { action, reason } = req.body; // 'approve' or 'remove'

    const review = await Review.findById(reviewId);

    if (!review) {
      throw new ApiError(404, 'Review not found');
    }

    if (action === 'remove') {
      review.isHidden = true;
      review.hiddenReason = reason;
      review.hiddenBy = req.user._id;
      review.hiddenAt = new Date();
    } else if (action === 'approve') {
      // Mark all reports as reviewed
      review.reports.forEach(report => {
        report.status = 'reviewed';
        report.reviewedBy = req.user._id;
        report.reviewedAt = new Date();
      });
    }

    await review.save();

    logger.info(`Admin ${req.user._id} ${action}d review ${reviewId}`);

    res.status(200).json({
      success: true,
      message: `Review ${action}d successfully`,
      data: review
    });
  } catch (error) {
    logger.error('Handle report error:', error);
    next(error);
  }
};

/**
 * Get all payments with filters
 * @route GET /api/v1/admin/payments
 * @access Private (Admin only)
 */
exports.getAllPayments = async (req, res, next) => {
  try {
    const {
      status,
      paymentMethod,
      minAmount,
      maxAmount,
      startDate,
      endDate,
      page = 1,
      limit = 20
    } = req.query;

    const query = {};

    if (status) query.status = status;
    if (paymentMethod) query.paymentMethod = paymentMethod;
    if (minAmount || maxAmount) {
      query.amount = {};
      if (minAmount) query.amount.$gte = parseInt(minAmount);
      if (maxAmount) query.amount.$lte = parseInt(maxAmount);
    }
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [payments, total] = await Promise.all([
      Payment.find(query)
        .populate('paidBy', 'name email')
        .populate('contract', 'title contractNumber')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      Payment.countDocuments(query)
    ]);

    res.status(200).json({
      success: true,
      data: {
        payments,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        }
      }
    });
  } catch (error) {
    logger.error('Get all payments error:', error);
    next(error);
  }
};

/**
 * Get revenue statistics
 * @route GET /api/v1/admin/revenue
 * @access Private (Admin only)
 */
exports.getRevenueStats = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;

    const matchQuery = { status: 'completed' };
    
    if (startDate || endDate) {
      matchQuery.createdAt = {};
      if (startDate) matchQuery.createdAt.$gte = new Date(startDate);
      if (endDate) matchQuery.createdAt.$lte = new Date(endDate);
    }

    const [totalRevenue, revenueByMonth, revenueByCategory] = await Promise.all([
      Payment.aggregate([
        { $match: matchQuery },
        {
          $group: {
            _id: null,
            total: { $sum: '$platformFeeAmount' },
            gst: { $sum: '$gstAmount' },
            count: { $sum: 1 }
          }
        }
      ]),
      Payment.aggregate([
        { $match: matchQuery },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
            revenue: { $sum: '$platformFeeAmount' },
            count: { $sum: 1 }
          }
        },
        { $sort: { _id: 1 } }
      ]),
      Payment.aggregate([
        { $match: matchQuery },
        { $lookup: { from: 'contracts', localField: 'contract', foreignField: '_id', as: 'contractData' } },
        { $unwind: '$contractData' },
        {
          $group: {
            _id: '$contractData.paymentType',
            revenue: { $sum: '$platformFeeAmount' },
            count: { $sum: 1 }
          }
        }
      ])
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalRevenue: totalRevenue[0] || { total: 0, gst: 0, count: 0 },
        byMonth: revenueByMonth,
        byCategory: revenueByCategory
      }
    });
  } catch (error) {
    logger.error('Get revenue stats error:', error);
    next(error);
  }
};

/**
 * Verify employer profile
 * @route POST /api/v1/admin/employers/:employerId/verify
 * @access Private (Admin only)
 */
exports.verifyEmployer = async (req, res, next) => {
  try {
    const { employerId } = req.params;
    const { isVerified, rejectionReason } = req.body;

    const employerProfile = await EmployerProfile.findOne({ userId: employerId });

    if (!employerProfile) {
      throw new ApiError(404, 'Employer profile not found');
    }

    employerProfile.isVerified = isVerified;
    employerProfile.verificationStatus = isVerified ? 'verified' : 'rejected';
    
    if (!isVerified && rejectionReason) {
      employerProfile.verificationNotes = rejectionReason;
    }

    await employerProfile.save();

    // Send notification
    const { createNotification } = require('../services/notificationService');
    await createNotification({
      recipient: employerId,
      type: 'system',
      title: isVerified ? 'Profile Verified' : 'Verification Rejected',
      message: isVerified 
        ? 'Your employer profile has been verified!' 
        : `Your verification request was rejected. Reason: ${rejectionReason}`,
      priority: 'high'
    });

    logger.info(`Admin ${req.user._id} ${isVerified ? 'verified' : 'rejected'} employer ${employerId}`);

    res.status(200).json({
      success: true,
      message: `Employer ${isVerified ? 'verified' : 'rejected'} successfully`,
      data: employerProfile
    });
  } catch (error) {
    logger.error('Verify employer error:', error);
    next(error);
  }
};
