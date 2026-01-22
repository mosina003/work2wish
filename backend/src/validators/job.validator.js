const { body, param, query } = require('express-validator');

console.log('🔧 Job validator loaded with updated categories');

/**
 * Job Validators
 */

const createJobValidation = [
  body('title')
    .notEmpty()
    .withMessage('Job title is required')
    .isLength({ min: 5, max: 150 })
    .withMessage('Title must be between 5 and 150 characters'),
  body('description')
    .notEmpty()
    .withMessage('Job description is required')
    .isLength({ min: 50, max: 5000 })
    .withMessage('Description must be between 50 and 5000 characters'),
  // Category validation removed - let Mongoose handle it
  body('skills')
    .isArray({ min: 1 })
    .withMessage('At least one skill is required'),
  body('location.address')
    .notEmpty()
    .withMessage('Location address is required'),
  body('location.city')
    .notEmpty()
    .withMessage('City is required'),
  body('location.state')
    .notEmpty()
    .withMessage('State is required'),
  body('location.coordinates.type')
    .optional()
    .equals('Point')
    .withMessage('Coordinates type must be Point'),
  body('location.coordinates.coordinates')
    .isArray({ min: 2, max: 2 })
    .withMessage('Coordinates must be [longitude, latitude]'),
  body('budget.type')
    .notEmpty()
    .withMessage('Budget type is required')
    .isIn(['fixed', 'hourly'])
    .withMessage('Budget type must be fixed or hourly'),
  body('budget.amount')
    .notEmpty()
    .withMessage('Budget amount is required')
    .isFloat({ min: 0 })
    .withMessage('Budget amount must be positive'),
  body('duration.value')
    .notEmpty()
    .withMessage('Duration value is required')
    .isInt({ min: 1 })
    .withMessage('Duration must be positive'),
  body('duration.unit')
    .notEmpty()
    .withMessage('Duration unit is required')
    .isIn(['hours', 'days', 'weeks', 'months'])
    .withMessage('Duration unit must be hours, days, weeks, or months'),
  body('urgency')
    .optional()
    .isIn(['immediate', 'within_week', 'within_month', 'flexible'])
    .withMessage('Invalid urgency level'),
  body('workSchedule.type')
    .optional()
    .isIn(['full-time', 'part-time', 'contract', 'flexible'])
    .withMessage('Invalid work schedule type')
];

const updateJobValidation = [
  param('jobId')
    .isMongoId()
    .withMessage('Invalid job ID'),
  body('title')
    .optional()
    .isLength({ min: 5, max: 150 })
    .withMessage('Title must be between 5 and 150 characters'),
  body('description')
    .optional()
    .isLength({ min: 50, max: 5000 })
    .withMessage('Description must be between 50 and 5000 characters'),
  body('skills')
    .optional()
    .isArray({ min: 1 })
    .withMessage('At least one skill is required'),
  body('budget.amount')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Budget amount must be positive'),
  body('duration.value')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Duration must be positive')
];

const getJobValidation = [
  param('jobId')
    .isMongoId()
    .withMessage('Invalid job ID')
];

const deleteJobValidation = [
  param('jobId')
    .isMongoId()
    .withMessage('Invalid job ID')
];

const publishJobValidation = [
  param('jobId')
    .isMongoId()
    .withMessage('Invalid job ID')
];

const closeJobValidation = [
  param('jobId')
    .isMongoId()
    .withMessage('Invalid job ID')
];

const searchJobsValidation = [
  query('query')
    .optional()
    .isString()
    .withMessage('Search query must be a string'),
  query('category')
    .optional()
    .isString()
    .withMessage('Category must be a string'),
  query('skills')
    .optional()
    .isString()
    .withMessage('Skills must be comma-separated string'),
  query('minBudget')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Min budget must be positive'),
  query('maxBudget')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Max budget must be positive'),
  query('budgetType')
    .optional()
    .isIn(['fixed', 'hourly'])
    .withMessage('Budget type must be fixed or hourly'),
  query('urgency')
    .optional()
    .isIn(['low', 'medium', 'high', 'urgent'])
    .withMessage('Invalid urgency level'),
  query('latitude')
    .optional()
    .isFloat({ min: -90, max: 90 })
    .withMessage('Latitude must be between -90 and 90'),
  query('longitude')
    .optional()
    .isFloat({ min: -180, max: 180 })
    .withMessage('Longitude must be between -180 and 180'),
  query('maxDistance')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Max distance must be positive'),
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  query('sortBy')
    .optional()
    .isIn(['postedAt', 'budget.amount', 'views', 'urgency'])
    .withMessage('Invalid sort field'),
  query('sortOrder')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('Sort order must be asc or desc')
];

const getMyJobsValidation = [
  query('status')
    .optional()
    .isIn(['draft', 'active', 'in_progress', 'completed', 'cancelled', 'closed'])
    .withMessage('Invalid job status'),
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100')
];

const getNearbyJobsValidation = [
  query('latitude')
    .notEmpty()
    .withMessage('Latitude is required')
    .isFloat({ min: -90, max: 90 })
    .withMessage('Latitude must be between -90 and 90'),
  query('longitude')
    .notEmpty()
    .withMessage('Longitude is required')
    .isFloat({ min: -180, max: 180 })
    .withMessage('Longitude must be between -180 and 180'),
  query('maxDistance')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Max distance must be positive'),
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100')
];

module.exports = {
  createJobValidation,
  updateJobValidation,
  getJobValidation,
  deleteJobValidation,
  publishJobValidation,
  closeJobValidation,
  searchJobsValidation,
  getMyJobsValidation,
  getNearbyJobsValidation
};
 

