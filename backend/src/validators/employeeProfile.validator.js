const { body, param, query } = require('express-validator');

/**
 * Employee Profile Validators
 */

const updateProfileValidation = [
  body('bio')
    .optional()
    .isLength({ min: 10, max: 1000 })
    .withMessage('Bio must be between 10 and 1000 characters'),
  body('hourlyRate')
    .optional()
    .isNumeric()
    .withMessage('Hourly rate must be a number')
    .isFloat({ min: 0 })
    .withMessage('Hourly rate must be positive'),
  body('categories')
    .optional()
    .isArray()
    .withMessage('Categories must be an array'),
  body('availability.fullTime')
    .optional()
    .isBoolean()
    .withMessage('Full time availability must be boolean'),
  body('availability.partTime')
    .optional()
    .isBoolean()
    .withMessage('Part time availability must be boolean'),
  body('availability.immediate')
    .optional()
    .isBoolean()
    .withMessage('Immediate availability must be boolean')
];

const addSkillValidation = [
  body('name')
    .notEmpty()
    .withMessage('Skill name is required')
    .isLength({ min: 2, max: 50 })
    .withMessage('Skill name must be between 2 and 50 characters'),
  body('level')
    .notEmpty()
    .withMessage('Skill level is required')
    .isIn(['beginner', 'intermediate', 'advanced', 'expert'])
    .withMessage('Invalid skill level'),
  body('yearsOfExperience')
    .optional()
    .isNumeric()
    .withMessage('Years of experience must be a number')
    .isFloat({ min: 0, max: 50 })
    .withMessage('Years of experience must be between 0 and 50')
];

const updateSkillValidation = [
  param('skillId')
    .isMongoId()
    .withMessage('Invalid skill ID'),
  body('name')
    .optional()
    .isLength({ min: 2, max: 50 })
    .withMessage('Skill name must be between 2 and 50 characters'),
  body('level')
    .optional()
    .isIn(['beginner', 'intermediate', 'advanced', 'expert'])
    .withMessage('Invalid skill level'),
  body('yearsOfExperience')
    .optional()
    .isNumeric()
    .withMessage('Years of experience must be a number')
    .isFloat({ min: 0, max: 50 })
    .withMessage('Years of experience must be between 0 and 50')
];

const deleteSkillValidation = [
  param('skillId')
    .isMongoId()
    .withMessage('Invalid skill ID')
];

const addPortfolioValidation = [
  body('title')
    .notEmpty()
    .withMessage('Portfolio title is required')
    .isLength({ min: 3, max: 100 })
    .withMessage('Title must be between 3 and 100 characters'),
  body('description')
    .notEmpty()
    .withMessage('Description is required')
    .isLength({ min: 10, max: 500 })
    .withMessage('Description must be between 10 and 500 characters'),
  body('images')
    .optional()
    .isArray()
    .withMessage('Images must be an array'),
  body('projectUrl')
    .optional()
    .isURL()
    .withMessage('Invalid project URL'),
  body('completedDate')
    .optional()
    .isISO8601()
    .withMessage('Invalid completed date')
];

const updatePortfolioValidation = [
  param('itemId')
    .isMongoId()
    .withMessage('Invalid portfolio item ID'),
  body('title')
    .optional()
    .isLength({ min: 3, max: 100 })
    .withMessage('Title must be between 3 and 100 characters'),
  body('description')
    .optional()
    .isLength({ min: 10, max: 500 })
    .withMessage('Description must be between 10 and 500 characters'),
  body('images')
    .optional()
    .isArray()
    .withMessage('Images must be an array'),
  body('projectUrl')
    .optional()
    .isURL()
    .withMessage('Invalid project URL'),
  body('completedDate')
    .optional()
    .isISO8601()
    .withMessage('Invalid completed date')
];

const deletePortfolioValidation = [
  param('itemId')
    .isMongoId()
    .withMessage('Invalid portfolio item ID')
];

const updateBankDetailsValidation = [
  body('accountHolderName')
    .notEmpty()
    .withMessage('Account holder name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Account holder name must be between 2 and 100 characters'),
  body('accountNumber')
    .notEmpty()
    .withMessage('Account number is required')
    .isLength({ min: 9, max: 18 })
    .withMessage('Account number must be between 9 and 18 digits')
    .isNumeric()
    .withMessage('Account number must contain only numbers'),
  body('ifscCode')
    .notEmpty()
    .withMessage('IFSC code is required')
    .matches(/^[A-Z]{4}0[A-Z0-9]{6}$/)
    .withMessage('Invalid IFSC code format'),
  body('bankName')
    .notEmpty()
    .withMessage('Bank name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Bank name must be between 2 and 100 characters'),
  body('upiId')
    .optional()
    .matches(/^[\w.-]+@[\w.-]+$/)
    .withMessage('Invalid UPI ID format')
];

const searchEmployeesValidation = [
  query('skills')
    .optional()
    .isString()
    .withMessage('Skills must be comma-separated string'),
  query('category')
    .optional()
    .isString()
    .withMessage('Category must be a string'),
  query('minRating')
    .optional()
    .isFloat({ min: 0, max: 5 })
    .withMessage('Min rating must be between 0 and 5'),
  query('maxDistance')
    .optional()
    .isNumeric()
    .withMessage('Max distance must be a number'),
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100')
];

const getUserProfileValidation = [
  param('userId')
    .isMongoId()
    .withMessage('Invalid user ID')
];

module.exports = {
  updateProfileValidation,
  addSkillValidation,
  updateSkillValidation,
  deleteSkillValidation,
  addPortfolioValidation,
  updatePortfolioValidation,
  deletePortfolioValidation,
  updateBankDetailsValidation,
  searchEmployeesValidation,
  getUserProfileValidation
};
