const { HTTP_STATUS } = require('../config/constants');

/**
 * Standard API Response Class
 */
class ApiResponse {
  constructor(statusCode, data, message = 'Success', success = true) {
    this.statusCode = statusCode;
    this.success = success;
    this.message = message;
    this.data = data;
  }

  /**
   * Send response
   */
  send(res) {
    return res.status(this.statusCode).json({
      success: this.success,
      message: this.message,
      data: this.data
    });
  }

  /**
   * Success response (200)
   */
  static success(res, data, message = 'Success') {
    return new ApiResponse(HTTP_STATUS.OK, data, message, true).send(res);
  }

  /**
   * Created response (201)
   */
  static created(res, data, message = 'Resource created successfully') {
    return new ApiResponse(HTTP_STATUS.CREATED, data, message, true).send(res);
  }

  /**
   * No content response (204)
   */
  static noContent(res) {
    return res.status(HTTP_STATUS.NO_CONTENT).send();
  }

  /**
   * Paginated response
   */
  static paginated(res, data, pagination, message = 'Success') {
    return res.status(HTTP_STATUS.OK).json({
      success: true,
      message,
      data,
      pagination: {
        page: pagination.page,
        limit: pagination.limit,
        total: pagination.total,
        pages: Math.ceil(pagination.total / pagination.limit)
      }
    });
  }
}

module.exports = ApiResponse;
