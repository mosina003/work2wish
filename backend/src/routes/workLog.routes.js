const express = require('express');
const router = express.Router();
const workLogController = require('../controllers/workLog.controller');
const { authenticate, authorize } = require('../middlewares/auth');
const { validate } = require('../middlewares/validate');
const {
  clockInValidation,
  clockOutValidation,
  startBreakValidation,
  approveWorkLogValidation,
  rejectWorkLogValidation,
  getContractWorkLogsValidation,
  getMyWorkLogsValidation,
  getWorkLogValidation,
  updateWorkLogValidation,
  getStatisticsValidation
} = require('../validators/workLog.validator');

// All routes require authentication
router.use(authenticate);

/**
 * @route   POST /api/v1/worklogs/clock-in
 * @desc    Clock in (Start work)
 * @access  Private (Employee only)
 */
router.post(
  '/clock-in',
  authorize('employee'),
  clockInValidation,
  validate,
  workLogController.clockIn
);

/**
 * @route   POST /api/v1/worklogs/clock-out
 * @desc    Clock out (End work)
 * @access  Private (Employee only)
 */
router.post(
  '/clock-out',
  authorize('employee'),
  clockOutValidation,
  validate,
  workLogController.clockOut
);

/**
 * @route   POST /api/v1/worklogs/:id/break/start
 * @desc    Start break
 * @access  Private (Employee only)
 */
router.post(
  '/:id/break/start',
  authorize('employee'),
  startBreakValidation,
  validate,
  workLogController.startBreak
);

/**
 * @route   POST /api/v1/worklogs/:id/break/end
 * @desc    End break
 * @access  Private (Employee only)
 */
router.post(
  '/:id/break/end',
  authorize('employee'),
  getWorkLogValidation,
  validate,
  workLogController.endBreak
);

/**
 * @route   POST /api/v1/worklogs/:id/approve
 * @desc    Approve work log
 * @access  Private (Employer only)
 */
router.post(
  '/:id/approve',
  authorize('employer'),
  approveWorkLogValidation,
  validate,
  workLogController.approveWorkLog
);

/**
 * @route   POST /api/v1/worklogs/:id/reject
 * @desc    Reject work log
 * @access  Private (Employer only)
 */
router.post(
  '/:id/reject',
  authorize('employer'),
  rejectWorkLogValidation,
  validate,
  workLogController.rejectWorkLog
);

/**
 * @route   GET /api/v1/worklogs/contract/:contractId
 * @desc    Get work logs for a contract
 * @access  Private (Contract parties only)
 */
router.get(
  '/contract/:contractId',
  getContractWorkLogsValidation,
  validate,
  workLogController.getContractWorkLogs
);

/**
 * @route   GET /api/v1/worklogs/my/logs
 * @desc    Get my work logs
 * @access  Private
 */
router.get(
  '/my/logs',
  getMyWorkLogsValidation,
  validate,
  workLogController.getMyWorkLogs
);

/**
 * @route   GET /api/v1/worklogs/statistics
 * @desc    Get work log statistics
 * @access  Private
 */
router.get(
  '/statistics',
  getStatisticsValidation,
  validate,
  workLogController.getStatistics
);

/**
 * @route   GET /api/v1/worklogs/:id
 * @desc    Get work log by ID
 * @access  Private (Contract parties only)
 */
router.get(
  '/:id',
  getWorkLogValidation,
  validate,
  workLogController.getWorkLog
);

/**
 * @route   PUT /api/v1/worklogs/:id
 * @desc    Update work log
 * @access  Private (Employee only - before approval)
 */
router.put(
  '/:id',
  authorize('employee'),
  updateWorkLogValidation,
  validate,
  workLogController.updateWorkLog
);

module.exports = router;
