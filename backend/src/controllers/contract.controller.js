const Contract = require('../models/Contract');
const Job = require('../models/Job');
const Application = require('../models/Application');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const logger = require('../utils/logger');

/**
 * @desc    Create a new contract
 * @route   POST /api/v1/contracts
 * @access  Private (Employer only)
 */
exports.createContract = async (req, res, next) => {
  try {
    const {
      jobId,
      employeeId,
      applicationId,
      title,
      description,
      scope,
      totalAmount,
      paymentType,
      hourlyRate,
      estimatedHours,
      milestones,
      startDate,
      endDate,
      workLocation,
      workSchedule,
      terms
    } = req.body;

    // Verify job exists and belongs to employer
    const job = await Job.findById(jobId);
    if (!job) {
      throw new ApiError(404, 'Job not found');
    }
    if (job.employerId.toString() !== req.user._id.toString()) {
      throw new ApiError(403, 'Not authorized to create contract for this job');
    }

    // Verify employee exists
    const employee = await User.findById(employeeId);
    if (!employee || employee.role !== 'employee') {
      throw new ApiError(404, 'Employee not found');
    }

    // Verify application if provided
    if (applicationId) {
      const application = await Application.findById(applicationId);
      if (!application) {
        throw new ApiError(404, 'Application not found');
      }
      if (application.jobId.toString() !== jobId.toString() ||
          application.applicantId.toString() !== employeeId.toString()) {
        throw new ApiError(400, 'Application does not match job and employee');
      }
    }

    // Create contract
    const contract = await Contract.create({
      jobId,
      employerId: req.user._id,
      employeeId,
      applicationId,
      title,
      description,
      scope,
      totalAmount,
      paymentType,
      hourlyRate,
      estimatedHours,
      milestones,
      startDate,
      endDate,
      workLocation,
      workSchedule,
      terms,
      status: 'pending-employee'
    });

    // Update application status if exists
    if (applicationId) {
      await Application.findByIdAndUpdate(applicationId, {
        status: 'accepted',
        'statusHistory': {
          $push: {
            status: 'accepted',
            changedAt: new Date(),
            changedBy: req.user._id,
            notes: 'Contract created'
          }
        }
      });
    }

    logger.info(`Contract created: ${contract.contractNumber} by employer ${req.user._id}`);

    res.status(201).json({
      success: true,
      message: 'Contract created successfully',
      data: contract
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get contract by ID
 * @route   GET /api/v1/contracts/:id
 * @access  Private (Contract parties only)
 */
exports.getContract = async (req, res, next) => {
  try {
    const contract = await Contract.findById(req.params.id)
      .populate('jobId', 'title category location')
      .populate('employerId', 'name email phone')
      .populate('employeeId', 'name email phone')
      .populate('applicationId', 'proposedRate coverLetter');

    if (!contract) {
      throw new ApiError(404, 'Contract not found');
    }

    // Check if user is authorized to view contract
    const userId = req.user._id.toString();
    if (contract.employerId._id.toString() !== userId &&
        contract.employeeId._id.toString() !== userId &&
        req.user.role !== 'admin') {
      throw new ApiError(403, 'Not authorized to view this contract');
    }

    res.json({
      success: true,
      data: contract
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all contracts for logged-in user
 * @route   GET /api/v1/contracts/my/contracts
 * @access  Private
 */
exports.getMyContracts = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10, sort = '-createdAt' } = req.query;

    const query = {};
    
    // Set query based on user role
    if (req.user.role === 'employer') {
      query.employerId = req.user._id;
    } else if (req.user.role === 'employee') {
      query.employeeId = req.user._id;
    }

    // Filter by status if provided
    if (status) {
      query.status = status;
    }

    const skip = (page - 1) * limit;

    const [contracts, total] = await Promise.all([
      Contract.find(query)
        .populate('jobId', 'title category')
        .populate('employerId', 'name email')
        .populate('employeeId', 'name email')
        .sort(sort)
        .skip(skip)
        .limit(Number(limit)),
      Contract.countDocuments(query)
    ]);

    res.json({
      success: true,
      count: contracts.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
      data: contracts
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update contract
 * @route   PUT /api/v1/contracts/:id
 * @access  Private (Contract parties only - limited updates)
 */
exports.updateContract = async (req, res, next) => {
  try {
    const contract = await Contract.findById(req.params.id);

    if (!contract) {
      throw new ApiError(404, 'Contract not found');
    }

    const userId = req.user._id.toString();
    const isEmployer = contract.employerId.toString() === userId;
    const isEmployee = contract.employeeId.toString() === userId;

    if (!isEmployer && !isEmployee && req.user.role !== 'admin') {
      throw new ApiError(403, 'Not authorized to update this contract');
    }

    // Only allow updates if contract is in draft or pending status
    if (!['draft', 'pending-employer', 'pending-employee'].includes(contract.status)) {
      throw new ApiError(400, 'Cannot update active or completed contract');
    }

    const allowedUpdates = ['description', 'scope', 'workSchedule', 'terms'];
    const updates = {};

    Object.keys(req.body).forEach(key => {
      if (allowedUpdates.includes(key)) {
        updates[key] = req.body[key];
      }
    });

    // Update metadata
    updates['metadata.lastModifiedBy'] = req.user._id;
    updates['metadata.version'] = contract.metadata.version + 1;

    const updatedContract = await Contract.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    logger.info(`Contract updated: ${contract.contractNumber} by user ${req.user._id}`);

    res.json({
      success: true,
      message: 'Contract updated successfully',
      data: updatedContract
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Sign contract
 * @route   POST /api/v1/contracts/:id/sign
 * @access  Private (Contract parties only)
 */
exports.signContract = async (req, res, next) => {
  try {
    const { signatureUrl } = req.body;
    const contract = await Contract.findById(req.params.id);

    if (!contract) {
      throw new ApiError(404, 'Contract not found');
    }

    const userId = req.user._id.toString();
    const isEmployer = contract.employerId.toString() === userId;
    const isEmployee = contract.employeeId.toString() === userId;

    if (!isEmployer && !isEmployee) {
      throw new ApiError(403, 'Not authorized to sign this contract');
    }

    // Check if already signed
    if (isEmployer && contract.employerSignature.signed) {
      throw new ApiError(400, 'Employer has already signed this contract');
    }
    if (isEmployee && contract.employeeSignature.signed) {
      throw new ApiError(400, 'Employee has already signed this contract');
    }

    // Get IP address
    const ipAddress = req.ip || req.connection.remoteAddress;

    // Sign contract
    const role = isEmployer ? 'employer' : 'employee';
    await contract.signContract(userId, role, ipAddress, signatureUrl);

    logger.info(`Contract signed: ${contract.contractNumber} by ${role} ${userId}`);

    res.json({
      success: true,
      message: 'Contract signed successfully',
      data: contract
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update milestone status
 * @route   PUT /api/v1/contracts/:id/milestones/:milestoneId
 * @access  Private (Contract parties only)
 */
exports.updateMilestone = async (req, res, next) => {
  try {
    const { id, milestoneId } = req.params;
    const { status, notes, deliverables } = req.body;

    const contract = await Contract.findById(id);

    if (!contract) {
      throw new ApiError(404, 'Contract not found');
    }

    const userId = req.user._id.toString();
    const isEmployer = contract.employerId.toString() === userId;
    const isEmployee = contract.employeeId.toString() === userId;

    if (!isEmployer && !isEmployee) {
      throw new ApiError(403, 'Not authorized to update this milestone');
    }

    const milestone = contract.milestones.id(milestoneId);
    if (!milestone) {
      throw new ApiError(404, 'Milestone not found');
    }

    // Employee can submit milestone
    if (isEmployee && status === 'submitted') {
      await contract.updateMilestone(milestoneId, {
        status,
        notes,
        deliverables,
        submittedAt: new Date()
      });
    }
    // Employer can approve milestone
    else if (isEmployer && status === 'approved') {
      await contract.updateMilestone(milestoneId, {
        status,
        notes,
        approvedAt: new Date()
      });
    }
    // Invalid status transition
    else {
      throw new ApiError(400, 'Invalid milestone status transition');
    }

    logger.info(`Milestone updated: ${milestoneId} in contract ${contract.contractNumber} by user ${userId}`);

    res.json({
      success: true,
      message: 'Milestone updated successfully',
      data: contract
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Terminate contract
 * @route   POST /api/v1/contracts/:id/terminate
 * @access  Private (Contract parties only)
 */
exports.terminateContract = async (req, res, next) => {
  try {
    const { reason } = req.body;
    const contract = await Contract.findById(req.params.id);

    if (!contract) {
      throw new ApiError(404, 'Contract not found');
    }

    const userId = req.user._id.toString();
    const isEmployer = contract.employerId.toString() === userId;
    const isEmployee = contract.employeeId.toString() === userId;

    if (!isEmployer && !isEmployee && req.user.role !== 'admin') {
      throw new ApiError(403, 'Not authorized to terminate this contract');
    }

    if (contract.status === 'completed' || contract.status === 'terminated') {
      throw new ApiError(400, 'Contract is already completed or terminated');
    }

    await contract.terminate(userId, reason);

    logger.warn(`Contract terminated: ${contract.contractNumber} by user ${userId} - Reason: ${reason}`);

    res.json({
      success: true,
      message: 'Contract terminated successfully',
      data: contract
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Raise dispute
 * @route   POST /api/v1/contracts/:id/dispute
 * @access  Private (Contract parties only)
 */
exports.raiseDispute = async (req, res, next) => {
  try {
    const { reason } = req.body;
    const contract = await Contract.findById(req.params.id);

    if (!contract) {
      throw new ApiError(404, 'Contract not found');
    }

    const userId = req.user._id.toString();
    const isEmployer = contract.employerId.toString() === userId;
    const isEmployee = contract.employeeId.toString() === userId;

    if (!isEmployer && !isEmployee) {
      throw new ApiError(403, 'Not authorized to raise dispute for this contract');
    }

    if (contract.dispute.raised) {
      throw new ApiError(400, 'A dispute is already raised for this contract');
    }

    await contract.raiseDispute(userId, reason);

    logger.warn(`Dispute raised: ${contract.contractNumber} by user ${userId} - Reason: ${reason}`);

    // TODO: Send notification to admin and other party

    res.json({
      success: true,
      message: 'Dispute raised successfully. Admin team will review it.',
      data: contract
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Resolve dispute (Admin only)
 * @route   POST /api/v1/contracts/:id/dispute/resolve
 * @access  Private (Admin only)
 */
exports.resolveDispute = async (req, res, next) => {
  try {
    const { resolution } = req.body;
    const contract = await Contract.findById(req.params.id);

    if (!contract) {
      throw new ApiError(404, 'Contract not found');
    }

    if (!contract.dispute.raised) {
      throw new ApiError(400, 'No active dispute for this contract');
    }

    await contract.resolveDispute(resolution);

    logger.info(`Dispute resolved: ${contract.contractNumber} by admin ${req.user._id}`);

    // TODO: Send notification to both parties

    res.json({
      success: true,
      message: 'Dispute resolved successfully',
      data: contract
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Add document to contract
 * @route   POST /api/v1/contracts/:id/documents
 * @access  Private (Contract parties only)
 */
exports.addDocument = async (req, res, next) => {
  try {
    const { name, url, type } = req.body;
    const contract = await Contract.findById(req.params.id);

    if (!contract) {
      throw new ApiError(404, 'Contract not found');
    }

    const userId = req.user._id.toString();
    const isEmployer = contract.employerId.toString() === userId;
    const isEmployee = contract.employeeId.toString() === userId;

    if (!isEmployer && !isEmployee) {
      throw new ApiError(403, 'Not authorized to add document to this contract');
    }

    contract.documents.push({
      name,
      url,
      type,
      uploadedBy: req.user._id,
      uploadedAt: new Date()
    });

    await contract.save();

    logger.info(`Document added to contract: ${contract.contractNumber} by user ${userId}`);

    res.json({
      success: true,
      message: 'Document added successfully',
      data: contract
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get contract statistics
 * @route   GET /api/v1/contracts/statistics
 * @access  Private
 */
exports.getStatistics = async (req, res, next) => {
  try {
    const stats = await Contract.getStatistics(req.user._id, req.user.role);

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Complete contract
 * @route   POST /api/v1/contracts/:id/complete
 * @access  Private (Employer only)
 */
exports.completeContract = async (req, res, next) => {
  try {
    const contract = await Contract.findById(req.params.id);

    if (!contract) {
      throw new ApiError(404, 'Contract not found');
    }

    if (contract.employerId.toString() !== req.user._id.toString()) {
      throw new ApiError(403, 'Only employer can complete the contract');
    }

    if (contract.status !== 'active') {
      throw new ApiError(400, 'Only active contracts can be completed');
    }

    // Check if all milestones are paid
    const unpaidMilestones = contract.milestones.filter(m => m.status !== 'paid');
    if (unpaidMilestones.length > 0) {
      throw new ApiError(400, 'All milestones must be paid before completing contract');
    }

    contract.status = 'completed';
    contract.actualEndDate = new Date();
    contract.completionPercentage = 100;
    await contract.save();

    logger.info(`Contract completed: ${contract.contractNumber} by employer ${req.user._id}`);

    // TODO: Trigger review request notification

    res.json({
      success: true,
      message: 'Contract completed successfully',
      data: contract
    });
  } catch (error) {
    next(error);
  }
};

module.exports = exports;

