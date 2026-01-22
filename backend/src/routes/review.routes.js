const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/review.controller');
const { authenticate } = require('../middlewares/auth');
const { validate } = require('../middlewares/validate');
const {
  createReviewValidation,
  updateReviewValidation,
  replyToReviewValidation,
  reportReviewValidation,
  getReviewValidation,
  getUserReviewsValidation
} = require('../validators/review.validator');

/**
 * @route   POST /api/v1/reviews
 * @desc    Create a new review
 * @access  Private
 */
router.post(
  '/',
  authenticate,
  createReviewValidation,
  validate,
  reviewController.createReview
);

/**
 * @route   GET /api/v1/reviews/my/received
 * @desc    Get reviews received by current user
 * @access  Private
 */
router.get(
  '/my/received',
  authenticate,
  reviewController.getMyReceivedReviews
);

/**
 * @route   GET /api/v1/reviews/my/given
 * @desc    Get reviews given by current user
 * @access  Private
 */
router.get(
  '/my/given',
  authenticate,
  reviewController.getMyGivenReviews
);

/**
 * @route   GET /api/v1/reviews/statistics/:userId
 * @desc    Get review statistics for a user
 * @access  Public
 */
router.get(
  '/statistics/:userId',
  getUserReviewsValidation,
  validate,
  reviewController.getReviewStatistics
);

/**
 * @route   GET /api/v1/reviews/user/:userId
 * @desc    Get all reviews for a specific user
 * @access  Public
 */
router.get(
  '/user/:userId',
  getUserReviewsValidation,
  validate,
  reviewController.getUserReviews
);

/**
 * @route   GET /api/v1/reviews/:id
 * @desc    Get single review by ID
 * @access  Public
 */
router.get(
  '/:id',
  getReviewValidation,
  validate,
  reviewController.getReview
);

/**
 * @route   PUT /api/v1/reviews/:id
 * @desc    Update a review
 * @access  Private (Review owner only)
 */
router.put(
  '/:id',
  authenticate,
  updateReviewValidation,
  validate,
  reviewController.updateReview
);

/**
 * @route   DELETE /api/v1/reviews/:id
 * @desc    Delete a review
 * @access  Private (Review owner or Admin)
 */
router.delete(
  '/:id',
  authenticate,
  getReviewValidation,
  validate,
  reviewController.deleteReview
);

/**
 * @route   POST /api/v1/reviews/:id/reply
 * @desc    Reply to a review
 * @access  Private (Reviewed user only)
 */
router.post(
  '/:id/reply',
  authenticate,
  replyToReviewValidation,
  validate,
  reviewController.replyToReview
);

/**
 * @route   POST /api/v1/reviews/:id/report
 * @desc    Report a review
 * @access  Private
 */
router.post(
  '/:id/report',
  authenticate,
  reportReviewValidation,
  validate,
  reviewController.reportReview
);

module.exports = router;
