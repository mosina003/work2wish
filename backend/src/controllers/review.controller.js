const Review = require('../models/Review');
const Contract = require('../models/Contract');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const logger = require('../utils/logger');

/**
 * @desc    Create a new review
 * @route   POST /api/v1/reviews
 * @access  Private
 */
exports.createReview = async (req, res, next) => {
  try {
    const {
      contractId,
      jobId,
      reviewedUser,
      rating,
      comment,
      punctuality,
      communication,
      quality,
      professionalism
    } = req.body;

    // Check if contract exists and is completed
    const contract = await Contract.findById(contractId);
    if (!contract) {
      throw new ApiError(404, 'Contract not found');
    }

    if (contract.status !== 'completed') {
      throw new ApiError(400, 'Can only review completed contracts');
    }

    // Verify user is part of the contract
    const isEmployer = contract.employerId.toString() === req.user._id.toString();
    const isEmployee = contract.employeeId.toString() === req.user._id.toString();

    if (!isEmployer && !isEmployee) {
      throw new ApiError(403, 'You are not part of this contract');
    }

    // Verify reviewedUser is the other party
    const expectedReviewedUser = isEmployer ? contract.employeeId : contract.employerId;
    if (reviewedUser !== expectedReviewedUser.toString()) {
      throw new ApiError(400, 'Invalid reviewed user for this contract');
    }

    // Check for duplicate review
    const existingReview = await Review.findOne({
      contractId,
      reviewedBy: req.user._id
    });

    if (existingReview) {
      throw new ApiError(400, 'You have already reviewed this contract');
    }

    // Determine review type
    const reviewType = isEmployer ? 'employer_to_employee' : 'employee_to_employer';

    // Create review object
    const reviewData = {
      jobId,
      contractId,
      reviewedBy: req.user._id,
      reviewedUser,
      reviewType,
      comment,
      rating: {
        overall: rating
      }
    };

    // Add specific ratings based on review type
    if (reviewType === 'employer_to_employee') {
      reviewData.rating.punctuality = punctuality;
      reviewData.rating.quality = quality;
      reviewData.rating.communication = communication;
      reviewData.rating.professionalism = professionalism;
    } else {
      reviewData.rating.communication = communication;
      reviewData.rating.paymentPromptness = req.body.paymentPromptness;
      reviewData.rating.clarity = req.body.clarity;
      reviewData.rating.professionalism = professionalism;
    }

    const review = await Review.create(reviewData);

    // Update user's average rating
    await updateUserAverageRating(reviewedUser);

    logger.info(`Review created: ${review._id} by user ${req.user._id}`);

    res.status(201).json({
      success: true,
      message: 'Review created successfully',
      data: review
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single review
 * @route   GET /api/v1/reviews/:id
 * @access  Public
 */
exports.getReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id)
      .populate('reviewedBy', 'firstName lastName profilePicture')
      .populate('reviewedUser', 'firstName lastName profilePicture')
      .populate('jobId', 'title')
      .populate('contractId', 'contractNumber');

    if (!review) {
      throw new ApiError(404, 'Review not found');
    }

    res.status(200).json({
      success: true,
      data: review
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get reviews for a specific user
 * @route   GET /api/v1/reviews/user/:userId
 * @access  Public
 */
exports.getUserReviews = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { page = 1, limit = 10, sort = '-createdAt' } = req.query;

    const user = await User.findById(userId);
    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    const reviews = await Review.find({ reviewedUser: userId })
      .populate('reviewedBy', 'firstName lastName profilePicture')
      .populate('jobId', 'title')
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Review.countDocuments({ reviewedUser: userId });

    res.status(200).json({
      success: true,
      data: reviews,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get reviews received by current user
 * @route   GET /api/v1/reviews/my/received
 * @access  Private
 */
exports.getMyReceivedReviews = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, sort = '-createdAt' } = req.query;

    const reviews = await Review.find({ reviewedUser: req.user._id })
      .populate('reviewedBy', 'firstName lastName profilePicture userType')
      .populate('jobId', 'title')
      .populate('contractId', 'contractNumber')
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Review.countDocuments({ reviewedUser: req.user._id });

    res.status(200).json({
      success: true,
      data: reviews,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get reviews given by current user
 * @route   GET /api/v1/reviews/my/given
 * @access  Private
 */
exports.getMyGivenReviews = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, sort = '-createdAt' } = req.query;

    const reviews = await Review.find({ reviewedBy: req.user._id })
      .populate('reviewedUser', 'firstName lastName profilePicture userType')
      .populate('jobId', 'title')
      .populate('contractId', 'contractNumber')
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Review.countDocuments({ reviewedBy: req.user._id });

    res.status(200).json({
      success: true,
      data: reviews,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update review
 * @route   PUT /api/v1/reviews/:id
 * @access  Private
 */
exports.updateReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      throw new ApiError(404, 'Review not found');
    }

    // Check if user owns the review
    if (review.reviewedBy.toString() !== req.user._id.toString()) {
      throw new ApiError(403, 'You can only update your own reviews');
    }

    // Check if review is within edit window (7 days)
    const daysSinceCreation = (Date.now() - review.createdAt) / (1000 * 60 * 60 * 24);
    if (daysSinceCreation > 7) {
      throw new ApiError(400, 'Review can only be edited within 7 days of creation');
    }

    // Update allowed fields
    const allowedUpdates = ['comment', 'rating'];
    const updates = {};

    if (req.body.comment) updates.comment = req.body.comment;
    if (req.body.rating) {
      updates.rating = { ...review.rating, overall: req.body.rating };
      
      // Update specific ratings if provided
      if (req.body.punctuality) updates.rating.punctuality = req.body.punctuality;
      if (req.body.quality) updates.rating.quality = req.body.quality;
      if (req.body.communication) updates.rating.communication = req.body.communication;
      if (req.body.professionalism) updates.rating.professionalism = req.body.professionalism;
      if (req.body.paymentPromptness) updates.rating.paymentPromptness = req.body.paymentPromptness;
      if (req.body.clarity) updates.rating.clarity = req.body.clarity;
    }

    const updatedReview = await Review.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    // Update user's average rating
    await updateUserAverageRating(review.reviewedUser);

    logger.info(`Review updated: ${review._id} by user ${req.user._id}`);

    res.status(200).json({
      success: true,
      message: 'Review updated successfully',
      data: updatedReview
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete review
 * @route   DELETE /api/v1/reviews/:id
 * @access  Private
 */
exports.deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      throw new ApiError(404, 'Review not found');
    }

    // Check if user owns the review or is admin
    if (review.reviewedBy.toString() !== req.user._id.toString() && req.user.userType !== 'admin') {
      throw new ApiError(403, 'You can only delete your own reviews');
    }

    const reviewedUserId = review.reviewedUser;
    await review.deleteOne();

    // Update user's average rating
    await updateUserAverageRating(reviewedUserId);

    logger.info(`Review deleted: ${req.params.id} by user ${req.user._id}`);

    res.status(200).json({
      success: true,
      message: 'Review deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Reply to a review
 * @route   POST /api/v1/reviews/:id/reply
 * @access  Private
 */
exports.replyToReview = async (req, res, next) => {
  try {
    const { reply } = req.body;
    const review = await Review.findById(req.params.id);

    if (!review) {
      throw new ApiError(404, 'Review not found');
    }

    // Check if user is the reviewed person
    if (review.reviewedUser.toString() !== req.user._id.toString()) {
      throw new ApiError(403, 'You can only reply to reviews about you');
    }

    if (review.response && review.response.text) {
      throw new ApiError(400, 'You have already replied to this review');
    }

    review.response = {
      text: reply,
      respondedAt: Date.now()
    };

    await review.save();

    logger.info(`Review reply added: ${review._id} by user ${req.user._id}`);

    res.status(200).json({
      success: true,
      message: 'Reply added successfully',
      data: review
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get review statistics for a user
 * @route   GET /api/v1/reviews/statistics/:userId
 * @access  Public
 */
exports.getReviewStatistics = async (req, res, next) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId);
    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    const reviews = await Review.find({ reviewedUser: userId });

    if (reviews.length === 0) {
      return res.status(200).json({
        success: true,
        data: {
          totalReviews: 0,
          averageRating: 0,
          ratingDistribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
          categoryAverages: {}
        }
      });
    }

    // Calculate averages
    const totalReviews = reviews.length;
    const sumRating = reviews.reduce((sum, r) => sum + r.rating.overall, 0);
    const averageRating = (sumRating / totalReviews).toFixed(2);

    // Rating distribution
    const ratingDistribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    reviews.forEach(r => {
      ratingDistribution[Math.floor(r.rating.overall)]++;
    });

    // Category averages
    const categoryAverages = {};
    const categories = ['punctuality', 'quality', 'communication', 'professionalism', 'paymentPromptness', 'clarity'];
    
    categories.forEach(category => {
      const categoryReviews = reviews.filter(r => r.rating[category] != null);
      if (categoryReviews.length > 0) {
        const sum = categoryReviews.reduce((acc, r) => acc + r.rating[category], 0);
        categoryAverages[category] = (sum / categoryReviews.length).toFixed(2);
      }
    });

    res.status(200).json({
      success: true,
      data: {
        totalReviews,
        averageRating: parseFloat(averageRating),
        ratingDistribution,
        categoryAverages
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Report a review
 * @route   POST /api/v1/reviews/:id/report
 * @access  Private
 */
exports.reportReview = async (req, res, next) => {
  try {
    const { reason } = req.body;
    const review = await Review.findById(req.params.id);

    if (!review) {
      throw new ApiError(404, 'Review not found');
    }

    // Check if user has already reported this review
    const alreadyReported = review.reports.some(
      report => report.reportedBy.toString() === req.user._id.toString()
    );

    if (alreadyReported) {
      throw new ApiError(400, 'You have already reported this review');
    }

    review.reports.push({
      reportedBy: req.user._id,
      reason,
      reportedAt: Date.now()
    });

    // Mark as flagged if multiple reports
    if (review.reports.length >= 3) {
      review.status = 'flagged';
    }

    await review.save();

    logger.info(`Review reported: ${review._id} by user ${req.user._id}`);

    res.status(200).json({
      success: true,
      message: 'Review reported successfully. Our team will review it.'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Helper function to update user's average rating
 */
async function updateUserAverageRating(userId) {
  try {
    const reviews = await Review.find({ reviewedUser: userId, status: 'active' });
    
    if (reviews.length > 0) {
      const sumRating = reviews.reduce((sum, r) => sum + r.rating.overall, 0);
      const averageRating = sumRating / reviews.length;

      await User.findByIdAndUpdate(userId, {
        averageRating: averageRating.toFixed(2),
        totalReviews: reviews.length
      });
    } else {
      await User.findByIdAndUpdate(userId, {
        averageRating: 0,
        totalReviews: 0
      });
    }
  } catch (error) {
    logger.error(`Error updating user average rating: ${error.message}`);
  }
}
