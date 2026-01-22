const { body, param, query } = require('express-validator');

/**
 * Application Validators
 */

const applyToJobValidation = [
  body('jobId')
    .notEmpty()
    .withMessage('Job ID is required')
    .isMongoId()
    .withMessage('Invalid job ID'),
  body('coverLetter')
    .notEmpty()
    .withMessage('Cover letter is required')
    .isLength({ min: 50, max: 1000 })
    .withMessage('Cover letter must be between 50 and 1000 characters'),
  body('proposedRate')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Proposed rate must be positive'),
  body('availableFrom')
    .optional()
    .isISO8601()
    .withMessage('Invalid available from date'),
  body('availableUntil')
    .optional()
    .isISO8601()
    .withMessage('Invalid available until date'),
  body('answers')
    .optional()
    .isArray()
    .withMessage('Answers must be an array'),
  body('answers.*.question')
    .optional()
    .isString()
    .withMessage('Question must be a string'),
  body('answers.*.answer')
    .optional()
    .isString()
    .withMessage('Answer must be a string')
];

const getApplicationValidation = [
  param('applicationId')
    .isMongoId()
    .withMessage('Invalid application ID')
];

const updateApplicationStatusValidation = [
  param('applicationId')
    .isMongoId()
    .withMessage('Invalid application ID'),
  body('status')
    .notEmpty()
    .withMessage('Status is required')
    .isIn(['pending', 'shortlisted', 'accepted', 'rejected', 'withdrawn'])
    .withMessage('Invalid status'),
  body('feedback')
    .optional()
    .isLength({ min: 10, max: 500 })
    .withMessage('Feedback must be between 10 and 500 characters')
];

const withdrawApplicationValidation = [
  param('applicationId')
    .isMongoId()
    .withMessage('Invalid application ID')
];

const getMyApplicationsValidation = [
  query('status')
    .optional()
    .isIn(['pending', 'shortlisted', 'accepted', 'rejected', 'withdrawn'])
    .withMessage('Invalid status'),
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100')
];

const getJobApplicationsValidation = [
  param('jobId')
    .isMongoId()
    .withMessage('Invalid job ID'),
  query('status')
    .optional()
    .isIn(['pending', 'shortlisted', 'accepted', 'rejected', 'withdrawn'])
    .withMessage('Invalid status'),
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100')
];

const scheduleInterviewValidation = [
  param('applicationId')
    .isMongoId()
    .withMessage('Invalid application ID'),
  body('scheduledAt')
    .notEmpty()
    .withMessage('Scheduled date/time is required')
    .isISO8601()
    .withMessage('Invalid scheduled date/time'),
  body('location')
    .optional()
    .isString()
    .withMessage('Location must be a string'),
  body('notes')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Notes must not exceed 500 characters'),
  body('type')
    .optional()
    .isIn(['in-person', 'phone', 'video'])
    .withMessage('Interview type must be in-person, phone, or video')
];

module.exports = {
  applyToJobValidation,
  getApplicationValidation,
  updateApplicationStatusValidation,
  withdrawApplicationValidation,
  getMyApplicationsValidation,
  getJobApplicationsValidation,
  scheduleInterviewValidation
};
