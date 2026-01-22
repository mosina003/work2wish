const { body, param, query } = require('express-validator');

/**
 * Validation for creating a review
 */
exports.createReviewValidation = [
  body('contractId')
    .notEmpty()
    .withMessage('Contract ID is required')
    .isMongoId()
    .withMessage('Invalid contract ID'),
  
  body('jobId')
    .notEmpty()
    .withMessage('Job ID is required')
    .isMongoId()
    .withMessage('Invalid job ID'),
  
  body('reviewedUser')
    .notEmpty()
    .withMessage('Reviewed user ID is required')
    .isMongoId()
    .withMessage('Invalid user ID'),
  
  body('rating')
    .notEmpty()
    .withMessage('Overall rating is required')
    .isFloat({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5'),
  
  body('comment')
    .notEmpty()
    .withMessage('Review comment is required')
    .isLength({ min: 20, max: 500 })
    .withMessage('Comment must be between 20 and 500 characters'),
  
  body('punctuality')
    .optional()
    .isFloat({ min: 1, max: 5 })
    .withMessage('Punctuality rating must be between 1 and 5'),
  
  body('quality')
    .optional()
    .isFloat({ min: 1, max: 5 })
    .withMessage('Quality rating must be between 1 and 5'),
  
  body('communication')
    .optional()
    .isFloat({ min: 1, max: 5 })
    .withMessage('Communication rating must be between 1 and 5'),
  
  body('professionalism')
    .optional()
    .isFloat({ min: 1, max: 5 })
    .withMessage('Professionalism rating must be between 1 and 5'),
  
  body('paymentPromptness')
    .optional()
    .isFloat({ min: 1, max: 5 })
    .withMessage('Payment promptness rating must be between 1 and 5'),
  
  body('clarity')
    .optional()
    .isFloat({ min: 1, max: 5 })
    .withMessage('Clarity rating must be between 1 and 5')
];

/**
 * Validation for updating a review
 */
exports.updateReviewValidation = [
  param('id')
    .isMongoId()
    .withMessage('Invalid review ID'),
  
  body('rating')
    .optional()
    .isFloat({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5'),
  
  body('comment')
    .optional()
    .isLength({ min: 20, max: 500 })
    .withMessage('Comment must be between 20 and 500 characters'),
  
  body('punctuality')
    .optional()
    .isFloat({ min: 1, max: 5 })
    .withMessage('Punctuality rating must be between 1 and 5'),
  
  body('quality')
    .optional()
    .isFloat({ min: 1, max: 5 })
    .withMessage('Quality rating must be between 1 and 5'),
  
  body('communication')
    .optional()
    .isFloat({ min: 1, max: 5 })
    .withMessage('Communication rating must be between 1 and 5'),
  
  body('professionalism')
    .optional()
    .isFloat({ min: 1, max: 5 })
    .withMessage('Professionalism rating must be between 1 and 5'),
  
  body('paymentPromptness')
    .optional()
    .isFloat({ min: 1, max: 5 })
    .withMessage('Payment promptness rating must be between 1 and 5'),
  
  body('clarity')
    .optional()
    .isFloat({ min: 1, max: 5 })
    .withMessage('Clarity rating must be between 1 and 5')
];

/**
 * Validation for replying to a review
 */
exports.replyToReviewValidation = [
  param('id')
    .isMongoId()
    .withMessage('Invalid review ID'),
  
  body('reply')
    .notEmpty()
    .withMessage('Reply text is required')
    .isLength({ min: 10, max: 500 })
    .withMessage('Reply must be between 10 and 500 characters')
];

/**
 * Validation for reporting a review
 */
exports.reportReviewValidation = [
  param('id')
    .isMongoId()
    .withMessage('Invalid review ID'),
  
  body('reason')
    .notEmpty()
    .withMessage('Report reason is required')
    .isIn([
      'inappropriate_language',
      'false_information',
      'spam',
      'harassment',
      'discrimination',
      'other'
    ])
    .withMessage('Invalid report reason')
];

/**
 * Validation for getting a single review
 */
exports.getReviewValidation = [
  param('id')
    .isMongoId()
    .withMessage('Invalid review ID')
];

/**
 * Validation for getting user reviews
 */
exports.getUserReviewsValidation = [
  param('userId')
    .isMongoId()
    .withMessage('Invalid user ID'),
  
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  
  query('sort')
    .optional()
    .isIn(['createdAt', '-createdAt', 'rating', '-rating'])
    .withMessage('Invalid sort parameter')
];
