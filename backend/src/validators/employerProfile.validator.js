const { body, param, query } = require('express-validator');

/**
 * Employer Profile Validators
 */

const updateProfileValidation = [
  body('companyName')
    .optional()
    .isLength({ min: 2, max: 100 })
    .withMessage('Company name must be between 2 and 100 characters'),
  body('companyType')
    .optional()
    .isIn(['individual', 'proprietorship', 'partnership', 'private_limited', 'public_limited', 'llp'])
    .withMessage('Invalid company type'),
  body('description')
    .optional()
    .isLength({ min: 10, max: 2000 })
    .withMessage('Description must be between 10 and 2000 characters'),
  body('website')
    .optional()
    .isURL()
    .withMessage('Invalid website URL'),
  body('foundedYear')
    .optional()
    .isInt({ min: 1800, max: new Date().getFullYear() })
    .withMessage('Invalid founded year'),
  body('companySize')
    .optional()
    .isIn(['1-10', '11-50', '51-200', '201-500', '501-1000', '1000+'])
    .withMessage('Invalid company size'),
  body('industries')
    .optional()
    .isArray()
    .withMessage('Industries must be an array'),
  body('gstNumber')
    .optional()
    .matches(/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/)
    .withMessage('Invalid GST number format'),
  body('panNumber')
    .optional()
    .matches(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/)
    .withMessage('Invalid PAN number format')
];

const uploadDocumentValidation = [
  body('type')
    .notEmpty()
    .withMessage('Document type is required')
    .isIn(['gst_certificate', 'pan_card', 'company_registration', 'address_proof', 'other'])
    .withMessage('Invalid document type'),
  body('name')
    .notEmpty()
    .withMessage('Document name is required')
    .isLength({ min: 3, max: 100 })
    .withMessage('Document name must be between 3 and 100 characters'),
  body('url')
    .notEmpty()
    .withMessage('Document URL is required')
    .isURL()
    .withMessage('Invalid document URL')
];

const searchEmployersValidation = [
  query('industry')
    .optional()
    .isString()
    .withMessage('Industry must be a string'),
  query('verificationStatus')
    .optional()
    .isIn(['unverified', 'pending', 'verified', 'rejected'])
    .withMessage('Invalid verification status'),
  query('minRating')
    .optional()
    .isFloat({ min: 0, max: 5 })
    .withMessage('Min rating must be between 0 and 5'),
  query('companySize')
    .optional()
    .isIn(['1-10', '11-50', '51-200', '201-500', '501-1000', '1000+'])
    .withMessage('Invalid company size'),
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
  uploadDocumentValidation,
  searchEmployersValidation,
  getUserProfileValidation
};
