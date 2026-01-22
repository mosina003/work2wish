const { HTTP_STATUS } = require('../config/constants');

/**
 * Custom API Error Class
 */
class ApiError extends Error {
  constructor(statusCode, message, isOperational = true, stack = '') {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    this.success = false;

    if (stack) {
      this.stack = stack;
    } else {
      Error.captureStackTrace(this, this.constructor);
    }
  }

  /**
   * Bad Request (400)
   */
  static badRequest(message = 'Bad Request') {
    return new ApiError(HTTP_STATUS.BAD_REQUEST, message);
  }

  /**
   * Unauthorized (401)
   */
  static unauthorized(message = 'Unauthorized') {
    return new ApiError(HTTP_STATUS.UNAUTHORIZED, message);
  }

  /**
   * Forbidden (403)
   */
  static forbidden(message = 'Forbidden') {
    return new ApiError(HTTP_STATUS.FORBIDDEN, message);
  }

  /**
   * Not Found (404)
   */
  static notFound(message = 'Resource not found') {
    return new ApiError(HTTP_STATUS.NOT_FOUND, message);
  }

  /**
   * Conflict (409)
   */
  static conflict(message = 'Resource already exists') {
    return new ApiError(HTTP_STATUS.CONFLICT, message);
  }

  /**
   * Unprocessable Entity (422)
   */
  static unprocessableEntity(message = 'Validation failed') {
    return new ApiError(HTTP_STATUS.UNPROCESSABLE_ENTITY, message);
  }

  /**
   * Too Many Requests (429)
   */
  static tooManyRequests(message = 'Too many requests') {
    return new ApiError(HTTP_STATUS.TOO_MANY_REQUESTS, message);
  }

  /**
   * Internal Server Error (500)
   */
  static internal(message = 'Internal server error') {
    return new ApiError(HTTP_STATUS.INTERNAL_SERVER_ERROR, message, false);
  }
}

module.exports = ApiError;
