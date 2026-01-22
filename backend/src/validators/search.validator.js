const { query, param, body, validationResult } = require('express-validator');
const { isValidObjectId } = require('mongoose');

// Validation middleware wrapper
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array()
    });
  }
  next();
};

// Search jobs validation
exports.searchJobsValidation = [
  query('q')
    .optional()
    .isString()
    .trim()
    .isLength({ min: 2, max: 200 })
    .withMessage('Search query must be between 2 and 200 characters'),
  query('city')
    .optional()
    .isString()
    .trim(),
  query('state')
    .optional()
    .isString()
    .trim(),
  query('radius')
    .optional()
    .isInt({ min: 1, max: 500 })
    .withMessage('Radius must be between 1 and 500 km'),
  query('lat')
    .optional()
    .isFloat({ min: -90, max: 90 })
    .withMessage('Latitude must be between -90 and 90'),
  query('lng')
    .optional()
    .isFloat({ min: -180, max: 180 })
    .withMessage('Longitude must be between -180 and 180'),
  query('minSalary')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Minimum salary must be a positive number'),
  query('maxSalary')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Maximum salary must be a positive number'),
  query('jobType')
    .optional()
    .isIn(['full-time', 'part-time', 'contract', 'freelance', 'temporary'])
    .withMessage('Invalid job type'),
  query('experienceLevel')
    .optional()
    .isIn(['entry', 'intermediate', 'expert'])
    .withMessage('Invalid experience level'),
  query('workHours')
    .optional()
    .isIn(['flexible', 'fixed'])
    .withMessage('Work hours must be either flexible or fixed'),
  query('postedWithin')
    .optional()
    .isInt({ min: 1, max: 365 })
    .withMessage('Posted within must be between 1 and 365 days'),
  query('verified')
    .optional()
    .isBoolean()
    .withMessage('Verified must be a boolean'),
  query('sortBy')
    .optional()
    .isIn(['relevance', 'date', 'salary'])
    .withMessage('Invalid sort option'),
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  validate
];

// Search employees validation
exports.searchEmployeesValidation = [
  query('q')
    .optional()
    .isString()
    .trim()
    .isLength({ min: 2, max: 200 })
    .withMessage('Search query must be between 2 and 200 characters'),
  query('city')
    .optional()
    .isString()
    .trim(),
  query('state')
    .optional()
    .isString()
    .trim(),
  query('radius')
    .optional()
    .isInt({ min: 1, max: 500 })
    .withMessage('Radius must be between 1 and 500 km'),
  query('lat')
    .optional()
    .isFloat({ min: -90, max: 90 })
    .withMessage('Latitude must be between -90 and 90'),
  query('lng')
    .optional()
    .isFloat({ min: -180, max: 180 })
    .withMessage('Longitude must be between -180 and 180'),
  query('availability')
    .optional()
    .isIn(['available', 'busy', 'open_to_offers'])
    .withMessage('Invalid availability status'),
  query('minRating')
    .optional()
    .isFloat({ min: 0, max: 5 })
    .withMessage('Minimum rating must be between 0 and 5'),
  query('minRate')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Minimum rate must be a positive number'),
  query('maxRate')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Maximum rate must be a positive number'),
  query('minExperience')
    .optional()
    .isInt({ min: 0, max: 50 })
    .withMessage('Minimum experience must be between 0 and 50 years'),
  query('verified')
    .optional()
    .isBoolean()
    .withMessage('Verified must be a boolean'),
  query('sortBy')
    .optional()
    .isIn(['relevance', 'rating', 'experience', 'rate'])
    .withMessage('Invalid sort option'),
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  validate
];

// Search employers validation
exports.searchEmployersValidation = [
  query('q')
    .optional()
    .isString()
    .trim()
    .isLength({ min: 2, max: 200 })
    .withMessage('Search query must be between 2 and 200 characters'),
  query('industry')
    .optional()
    .isString()
    .trim(),
  query('city')
    .optional()
    .isString()
    .trim(),
  query('state')
    .optional()
    .isString()
    .trim(),
  query('verified')
    .optional()
    .isBoolean()
    .withMessage('Verified must be a boolean'),
  query('minRating')
    .optional()
    .isFloat({ min: 0, max: 5 })
    .withMessage('Minimum rating must be between 0 and 5'),
  query('sortBy')
    .optional()
    .isIn(['relevance', 'rating', 'jobs'])
    .withMessage('Invalid sort option'),
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  validate
];

// Get employee recommendations validation
exports.getEmployeeRecommendationsValidation = [
  param('jobId')
    .custom(value => isValidObjectId(value))
    .withMessage('Invalid job ID'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('Limit must be between 1 and 50'),
  validate
];

// Get similar jobs validation
exports.getSimilarJobsValidation = [
  param('jobId')
    .custom(value => isValidObjectId(value))
    .withMessage('Invalid job ID'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 20 })
    .withMessage('Limit must be between 1 and 20'),
  validate
];

// Save search validation
exports.saveSearchValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Search name is required')
    .isLength({ min: 3, max: 50 })
    .withMessage('Search name must be between 3 and 50 characters'),
  body('searchType')
    .isIn(['jobs', 'employees', 'employers'])
    .withMessage('Search type must be jobs, employees, or employers'),
  body('filters')
    .isObject()
    .withMessage('Filters must be an object'),
  body('notifyOnMatch')
    .optional()
    .isBoolean()
    .withMessage('Notify on match must be a boolean'),
  validate
];

// Delete saved search validation
exports.deleteSavedSearchValidation = [
  param('searchId')
    .custom(value => isValidObjectId(value))
    .withMessage('Invalid search ID'),
  validate
];
