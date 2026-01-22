const { body, param, query, validationResult } = require('express-validator');

// Middleware to handle validation errors
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map(err => ({
        field: err.path,
        message: err.msg
      }))
    });
  }
  next();
};

// Send message validation
exports.sendMessageValidation = [
  body('recipientId')
    .notEmpty().withMessage('Recipient ID is required')
    .isMongoId().withMessage('Invalid recipient ID'),
  body('content')
    .if(body('messageType').equals('text'))
    .notEmpty().withMessage('Message content is required')
    .isString()
    .trim()
    .isLength({ min: 1, max: 5000 }).withMessage('Message must be between 1 and 5000 characters'),
  body('messageType')
    .optional()
    .isIn(['text', 'image', 'file', 'system']).withMessage('Invalid message type'),
  body('replyTo')
    .optional()
    .isMongoId().withMessage('Invalid reply message ID'),
  body('contextType')
    .optional()
    .isIn(['job', 'contract', 'application', 'general']).withMessage('Invalid context type'),
  body('contextId')
    .optional()
    .isMongoId().withMessage('Invalid context ID'),
  handleValidationErrors
];

// Get conversations validation
exports.getConversationsValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  query('isArchived')
    .optional()
    .isIn(['true', 'false']).withMessage('isArchived must be true or false'),
  handleValidationErrors
];

// Get messages validation
exports.getMessagesValidation = [
  param('conversationId')
    .notEmpty().withMessage('Conversation ID is required')
    .isMongoId().withMessage('Invalid conversation ID'),
  query('page')
    .optional()
    .isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  query('before')
    .optional()
    .isISO8601().withMessage('Invalid date format for before parameter'),
  handleValidationErrors
];

// Mark as read validation
exports.markAsReadValidation = [
  param('conversationId')
    .notEmpty().withMessage('Conversation ID is required')
    .isMongoId().withMessage('Invalid conversation ID'),
  handleValidationErrors
];

// Delete message validation
exports.deleteMessageValidation = [
  param('messageId')
    .notEmpty().withMessage('Message ID is required')
    .isMongoId().withMessage('Invalid message ID'),
  handleValidationErrors
];

// Edit message validation
exports.editMessageValidation = [
  param('messageId')
    .notEmpty().withMessage('Message ID is required')
    .isMongoId().withMessage('Invalid message ID'),
  body('content')
    .notEmpty().withMessage('Message content is required')
    .isString()
    .trim()
    .isLength({ min: 1, max: 5000 }).withMessage('Message must be between 1 and 5000 characters'),
  handleValidationErrors
];

// Toggle archive validation
exports.toggleArchiveValidation = [
  param('conversationId')
    .notEmpty().withMessage('Conversation ID is required')
    .isMongoId().withMessage('Invalid conversation ID'),
  body('isArchived')
    .notEmpty().withMessage('isArchived is required')
    .isBoolean().withMessage('isArchived must be a boolean'),
  handleValidationErrors
];

// Toggle mute validation
exports.toggleMuteValidation = [
  param('conversationId')
    .notEmpty().withMessage('Conversation ID is required')
    .isMongoId().withMessage('Invalid conversation ID'),
  body('isMuted')
    .notEmpty().withMessage('isMuted is required')
    .isBoolean().withMessage('isMuted must be a boolean'),
  handleValidationErrors
];

// Search messages validation
exports.searchMessagesValidation = [
  query('query')
    .notEmpty().withMessage('Search query is required')
    .isString()
    .trim()
    .isLength({ min: 2, max: 200 }).withMessage('Search query must be between 2 and 200 characters'),
  query('conversationId')
    .optional()
    .isMongoId().withMessage('Invalid conversation ID'),
  query('page')
    .optional()
    .isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  handleValidationErrors
];

// Get or create conversation validation
exports.getOrCreateConversationValidation = [
  param('userId')
    .notEmpty().withMessage('User ID is required')
    .isMongoId().withMessage('Invalid user ID'),
  handleValidationErrors
];
