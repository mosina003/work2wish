const WorkLog = require('../models/WorkLog');
const Contract = require('../models/Contract');
const ApiError = require('../utils/ApiError');
const logger = require('../utils/logger');

/**
 * @desc    Clock in (Start work)
 * @route   POST /api/v1/worklogs/clock-in
 * @access  Private (Employee only)
 */
exports.clockIn = async (req, res, next) => {
  try {
    const { contractId, location, notes, photo } = req.body;

    // Verify contract exists and employee is authorized
    const contract = await Contract.findById(contractId);
    if (!contract) {
      throw new ApiError(404, 'Contract not found');
    }

    if (contract.employeeId.toString() !== req.user._id.toString()) {
      throw new ApiError(403, 'Not authorized to clock in for this contract');
    }

    if (contract.status !== 'active') {
      throw new ApiError(400, 'Can only clock in for active contracts');
    }

    // Check if already clocked in
    const existingLog = await WorkLog.findOne({
      contractId,
      employeeId: req.user._id,
      clockOut: null
    });

    if (existingLog) {
      throw new ApiError(400, 'You are already clocked in for this contract');
    }

    // Create work log
    const workLog = await WorkLog.create({
      contractId,
      employeeId: req.user._id,
      employerId: contract.employerId,
      clockIn: new Date(),
      clockInLocation: location,
      clockInNotes: notes,
      clockInPhoto: photo,
      status: 'in-progress'
    });

    logger.info(`Employee ${req.user._id} clocked in for contract ${contractId}`);

    res.status(201).json({
      success: true,
      message: 'Clocked in successfully',
      data: workLog
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Clock out (End work)
 * @route   POST /api/v1/worklogs/clock-out
 * @access  Private (Employee only)
 */
exports.clockOut = async (req, res, next) => {
  try {
    const { workLogId, location, notes, photo, workDescription } = req.body;

    const workLog = await WorkLog.findById(workLogId);

    if (!workLog) {
      throw new ApiError(404, 'Work log not found');
    }

    if (workLog.employeeId.toString() !== req.user._id.toString()) {
      throw new ApiError(403, 'Not authorized to clock out for this work log');
    }

    if (workLog.clockOut) {
      throw new ApiError(400, 'Already clocked out for this work log');
    }

    // Update work log
    workLog.clockOut = new Date();
    workLog.clockOutLocation = location;
    workLog.clockOutNotes = notes;
    workLog.clockOutPhoto = photo;
    workLog.workDescription = workDescription;
    workLog.status = 'pending-approval';

    // Calculate hours worked
    const hoursWorked = (workLog.clockOut - workLog.clockIn) / (1000 * 60 * 60);
    workLog.hoursWorked = Math.round(hoursWorked * 100) / 100; // Round to 2 decimal places

    // Calculate break duration if exists
    if (workLog.breaks && workLog.breaks.length > 0) {
      let totalBreakTime = 0;
      workLog.breaks.forEach(breakItem => {
        if (breakItem.end) {
          totalBreakTime += (breakItem.end - breakItem.start);
        }
      });
      workLog.breakDuration = Math.round((totalBreakTime / (1000 * 60 * 60)) * 100) / 100;
      workLog.effectiveHours = Math.round((workLog.hoursWorked - workLog.breakDuration) * 100) / 100;
    } else {
      workLog.effectiveHours = workLog.hoursWorked;
    }

    await workLog.save();

    logger.info(`Employee ${req.user._id} clocked out for work log ${workLogId} - ${workLog.hoursWorked} hours`);

    res.json({
      success: true,
      message: 'Clocked out successfully',
      data: workLog
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Start break
 * @route   POST /api/v1/worklogs/:id/break/start
 * @access  Private (Employee only)
 */
exports.startBreak = async (req, res, next) => {
  try {
    const { reason } = req.body;
    const workLog = await WorkLog.findById(req.params.id);

    if (!workLog) {
      throw new ApiError(404, 'Work log not found');
    }

    if (workLog.employeeId.toString() !== req.user._id.toString()) {
      throw new ApiError(403, 'Not authorized');
    }

    if (workLog.clockOut) {
      throw new ApiError(400, 'Cannot start break after clocking out');
    }

    // Check if already on break
    const ongoingBreak = workLog.breaks.find(b => !b.end);
    if (ongoingBreak) {
      throw new ApiError(400, 'Already on break');
    }

    workLog.breaks.push({
      start: new Date(),
      reason
    });

    await workLog.save();

    res.json({
      success: true,
      message: 'Break started',
      data: workLog
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    End break
 * @route   POST /api/v1/worklogs/:id/break/end
 * @access  Private (Employee only)
 */
exports.endBreak = async (req, res, next) => {
  try {
    const workLog = await WorkLog.findById(req.params.id);

    if (!workLog) {
      throw new ApiError(404, 'Work log not found');
    }

    if (workLog.employeeId.toString() !== req.user._id.toString()) {
      throw new ApiError(403, 'Not authorized');
    }

    // Find ongoing break
    const ongoingBreak = workLog.breaks.find(b => !b.end);
    if (!ongoingBreak) {
      throw new ApiError(400, 'No ongoing break found');
    }

    ongoingBreak.end = new Date();
    await workLog.save();

    res.json({
      success: true,
      message: 'Break ended',
      data: workLog
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Approve work log
 * @route   POST /api/v1/worklogs/:id/approve
 * @access  Private (Employer only)
 */
exports.approveWorkLog = async (req, res, next) => {
  try {
    const { approvedHours, notes } = req.body;
    const workLog = await WorkLog.findById(req.params.id);

    if (!workLog) {
      throw new ApiError(404, 'Work log not found');
    }

    if (workLog.employerId.toString() !== req.user._id.toString()) {
      throw new ApiError(403, 'Not authorized to approve this work log');
    }

    if (workLog.status !== 'pending-approval') {
      throw new ApiError(400, 'Work log is not pending approval');
    }

    workLog.status = 'approved';
    workLog.approvedBy = req.user._id;
    workLog.approvedAt = new Date();
    workLog.approvedHours = approvedHours || workLog.effectiveHours;
    workLog.approvalNotes = notes;

    await workLog.save();

    // Update contract total hours
    const contract = await Contract.findById(workLog.contractId);
    contract.totalHoursWorked = (contract.totalHoursWorked || 0) + workLog.approvedHours;
    await contract.save();

    logger.info(`Work log ${workLog._id} approved by employer ${req.user._id} - ${workLog.approvedHours} hours`);

    res.json({
      success: true,
      message: 'Work log approved successfully',
      data: workLog
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Reject work log
 * @route   POST /api/v1/worklogs/:id/reject
 * @access  Private (Employer only)
 */
exports.rejectWorkLog = async (req, res, next) => {
  try {
    const { reason } = req.body;
    const workLog = await WorkLog.findById(req.params.id);

    if (!workLog) {
      throw new ApiError(404, 'Work log not found');
    }

    if (workLog.employerId.toString() !== req.user._id.toString()) {
      throw new ApiError(403, 'Not authorized to reject this work log');
    }

    if (workLog.status !== 'pending-approval') {
      throw new ApiError(400, 'Work log is not pending approval');
    }

    workLog.status = 'rejected';
    workLog.rejectedBy = req.user._id;
    workLog.rejectedAt = new Date();
    workLog.rejectionReason = reason;

    await workLog.save();

    logger.warn(`Work log ${workLog._id} rejected by employer ${req.user._id} - Reason: ${reason}`);

    res.json({
      success: true,
      message: 'Work log rejected',
      data: workLog
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get work logs for a contract
 * @route   GET /api/v1/worklogs/contract/:contractId
 * @access  Private (Contract parties only)
 */
exports.getContractWorkLogs = async (req, res, next) => {
  try {
    const { contractId } = req.params;
    const { status, page = 1, limit = 10 } = req.query;

    // Verify contract access
    const contract = await Contract.findById(contractId);
    if (!contract) {
      throw new ApiError(404, 'Contract not found');
    }

    const userId = req.user._id.toString();
    if (contract.employerId.toString() !== userId &&
        contract.employeeId.toString() !== userId &&
        req.user.role !== 'admin') {
      throw new ApiError(403, 'Not authorized to view work logs for this contract');
    }

    const query = { contractId };
    if (status) {
      query.status = status;
    }

    const skip = (page - 1) * limit;

    const [workLogs, total] = await Promise.all([
      WorkLog.find(query)
        .populate('employeeId', 'name email')
        .populate('employerId', 'name email')
        .sort('-clockIn')
        .skip(skip)
        .limit(Number(limit)),
      WorkLog.countDocuments(query)
    ]);

    res.json({
      success: true,
      count: workLogs.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
      data: workLogs
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get my work logs
 * @route   GET /api/v1/worklogs/my/logs
 * @access  Private
 */
exports.getMyWorkLogs = async (req, res, next) => {
  try {
    const { status, contractId, page = 1, limit = 10, sort = '-clockIn' } = req.query;

    const query = {};
    
    // Filter based on user role
    if (req.user.role === 'employer') {
      query.employerId = req.user._id;
    } else if (req.user.role === 'employee') {
      query.employeeId = req.user._id;
    }

    if (status) {
      query.status = status;
    }

    if (contractId) {
      query.contractId = contractId;
    }

    const skip = (page - 1) * limit;

    const [workLogs, total] = await Promise.all([
      WorkLog.find(query)
        .populate('contractId', 'contractNumber title')
        .populate('employeeId', 'name email')
        .populate('employerId', 'name email')
        .sort(sort)
        .skip(skip)
        .limit(Number(limit)),
      WorkLog.countDocuments(query)
    ]);

    res.json({
      success: true,
      count: workLogs.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
      data: workLogs
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get work log by ID
 * @route   GET /api/v1/worklogs/:id
 * @access  Private (Contract parties only)
 */
exports.getWorkLog = async (req, res, next) => {
  try {
    const workLog = await WorkLog.findById(req.params.id)
      .populate('contractId', 'contractNumber title')
      .populate('employeeId', 'name email')
      .populate('employerId', 'name email');

    if (!workLog) {
      throw new ApiError(404, 'Work log not found');
    }

    const userId = req.user._id.toString();
    if (workLog.employerId._id.toString() !== userId &&
        workLog.employeeId._id.toString() !== userId &&
        req.user.role !== 'admin') {
      throw new ApiError(403, 'Not authorized to view this work log');
    }

    res.json({
      success: true,
      data: workLog
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get work log statistics
 * @route   GET /api/v1/worklogs/statistics
 * @access  Private
 */
exports.getStatistics = async (req, res, next) => {
  try {
    const { contractId, startDate, endDate } = req.query;

    const query = {};

    // Filter based on user role
    if (req.user.role === 'employer') {
      query.employerId = req.user._id;
    } else if (req.user.role === 'employee') {
      query.employeeId = req.user._id;
    }

    if (contractId) {
      query.contractId = contractId;
    }

    if (startDate && endDate) {
      query.clockIn = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const [
      totalLogs,
      approvedLogs,
      pendingLogs,
      rejectedLogs,
      hoursSummary
    ] = await Promise.all([
      WorkLog.countDocuments(query),
      WorkLog.countDocuments({ ...query, status: 'approved' }),
      WorkLog.countDocuments({ ...query, status: 'pending-approval' }),
      WorkLog.countDocuments({ ...query, status: 'rejected' }),
      WorkLog.aggregate([
        { $match: query },
        {
          $group: {
            _id: null,
            totalHours: { $sum: '$hoursWorked' },
            totalApprovedHours: {
              $sum: {
                $cond: [{ $eq: ['$status', 'approved'] }, '$approvedHours', 0]
              }
            },
            totalBreakHours: { $sum: '$breakDuration' },
            totalEffectiveHours: { $sum: '$effectiveHours' }
          }
        }
      ])
    ]);

    const summary = hoursSummary[0] || {
      totalHours: 0,
      totalApprovedHours: 0,
      totalBreakHours: 0,
      totalEffectiveHours: 0
    };

    res.json({
      success: true,
      data: {
        logs: {
          total: totalLogs,
          approved: approvedLogs,
          pending: pendingLogs,
          rejected: rejectedLogs
        },
        hours: {
          total: Math.round(summary.totalHours * 100) / 100,
          approved: Math.round(summary.totalApprovedHours * 100) / 100,
          break: Math.round(summary.totalBreakHours * 100) / 100,
          effective: Math.round(summary.totalEffectiveHours * 100) / 100
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update work log
 * @route   PUT /api/v1/worklogs/:id
 * @access  Private (Employee only - before approval)
 */
exports.updateWorkLog = async (req, res, next) => {
  try {
    const workLog = await WorkLog.findById(req.params.id);

    if (!workLog) {
      throw new ApiError(404, 'Work log not found');
    }

    if (workLog.employeeId.toString() !== req.user._id.toString()) {
      throw new ApiError(403, 'Not authorized to update this work log');
    }

    if (workLog.status !== 'pending-approval') {
      throw new ApiError(400, 'Can only update work logs pending approval');
    }

    const allowedUpdates = ['workDescription', 'clockOutNotes'];
    const updates = {};

    Object.keys(req.body).forEach(key => {
      if (allowedUpdates.includes(key)) {
        updates[key] = req.body[key];
      }
    });

    const updatedWorkLog = await WorkLog.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      message: 'Work log updated successfully',
      data: updatedWorkLog
    });
  } catch (error) {
    next(error);
  }
};

module.exports = exports;

