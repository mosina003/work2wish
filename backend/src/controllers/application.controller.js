const { Application, Job, EmployeeProfile, Notification } = require('../models');
const logger = require('../utils/logger');

/**
 * Application Controller
 * Manages job application operations
 */

/**
 * @desc    Apply to a job
 * @route   POST /api/applications
 * @access  Private (Employee)
 */
const applyToJob = async (req, res) => {
  try {
    const {
      jobId,
      coverLetter,
      proposedRate,
      availableFrom,
      availableUntil,
      answers
    } = req.body;

    // Check if job exists and is active
    const job = await Job.findById(jobId);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    if (job.status !== 'active') {
      return res.status(400).json({
        success: false,
        message: 'Job is not accepting applications'
      });
    }

    // Check if already applied
    const existingApplication = await Application.findOne({
      jobId,
      employeeId: req.userId
    });

    if (existingApplication) {
      return res.status(400).json({
        success: false,
        message: 'You have already applied to this job'
      });
    }

    // Get employee profile for match score calculation
    const employeeProfile = await EmployeeProfile.findOne({ userId: req.userId });

    if (!employeeProfile) {
      return res.status(404).json({
        success: false,
        message: 'Employee profile not found'
      });
    }

    // Calculate match score (basic implementation)
    let matchScore = 0;
    
    // Skills match (50%)
    const jobSkills = job.skills.map(s => s.name.toLowerCase());
    const employeeSkills = employeeProfile.skills.map(s => s.name.toLowerCase());
    const matchingSkills = jobSkills.filter(skill => employeeSkills.includes(skill));
    matchScore += (matchingSkills.length / jobSkills.length) * 50;

    // Rate match (30%)
    if (job.budget.type === 'hourly' && proposedRate) {
      const rateMatch = Math.min(proposedRate / job.budget.amount, 1);
      matchScore += rateMatch * 30;
    } else {
      matchScore += 30; // Default for fixed budget
    }

    // Rating (20%)
    matchScore += (employeeProfile.rating.average / 5) * 20;

    const application = new Application({
      jobId,
      employeeId: req.userId,
      employerId: job.employerId,
      coverLetter,
      proposedRate,
      availability: { from: availableFrom, until: availableUntil },
      answers,
      matchScore: Math.round(matchScore)
    });

    await application.save();

    // Update job applicants count
    job.applicants.push({
      applicationId: application._id,
      appliedAt: new Date()
    });
    await job.save();

    // Create notification for employer
    await Notification.create({
      userId: job.employerId,
      type: 'application_received',
      title: 'New Application Received',
      message: `You received a new application for ${job.title}`,
      relatedId: application._id,
      relatedModel: 'Application',
      actionUrl: `/applications/${application._id}`,
      priority: 'medium'
    });

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully',
      data: application
    });
  } catch (error) {
    logger.error('Apply to job error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit application'
    });
  }
};

/**
 * @desc    Get single application
 * @route   GET /api/applications/:applicationId
 * @access  Private (Owner/Employer)
 */
const getApplication = async (req, res) => {
  try {
    const { applicationId } = req.params;

    const application = await Application.findById(applicationId)
      .populate('jobId', 'title description category budget')
      .populate('employeeId', 'profile rating')
      .populate('employerId', 'profile companyName');

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }

    // Check access rights
    const isEmployee = application.employeeId._id.toString() === req.userId;
    const isEmployer = application.employerId._id.toString() === req.userId;

    if (!isEmployee && !isEmployer) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this application'
      });
    }

    // Mark as viewed by employer
    if (isEmployer && !application.viewedByEmployer) {
      await application.markAsViewed();
    }

    res.json({
      success: true,
      data: application
    });
  } catch (error) {
    logger.error('Get application error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch application'
    });
  }
};

/**
 * @desc    Update application status
 * @route   PUT /api/applications/:applicationId/status
 * @access  Private (Employer - Job Owner)
 */
const updateApplicationStatus = async (req, res) => {
  try {
    const { applicationId } = req.params;
    const { status, feedback } = req.body;

    const application = await Application.findById(applicationId)
      .populate('jobId')
      .populate('employeeId', 'profile');

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }

    // Check if user is the employer who posted the job
    if (application.employerId.toString() !== req.userId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this application'
      });
    }

    await application.updateStatus(status, feedback);

    // Create notification for employee
    let notificationMessage = '';
    switch (status) {
      case 'shortlisted':
        notificationMessage = `Your application for ${application.jobId.title} has been shortlisted`;
        break;
      case 'accepted':
        notificationMessage = `Congratulations! Your application for ${application.jobId.title} has been accepted`;
        break;
      case 'rejected':
        notificationMessage = `Your application for ${application.jobId.title} was not selected`;
        break;
    }

    if (notificationMessage) {
      await Notification.create({
        userId: application.employeeId._id,
        type: 'application_status_update',
        title: 'Application Status Update',
        message: notificationMessage,
        relatedId: application._id,
        relatedModel: 'Application',
        actionUrl: `/applications/${application._id}`,
        priority: status === 'accepted' ? 'high' : 'medium'
      });
    }

    res.json({
      success: true,
      message: 'Application status updated successfully',
      data: application
    });
  } catch (error) {
    logger.error('Update application status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update application status'
    });
  }
};

/**
 * @desc    Withdraw application
 * @route   DELETE /api/applications/:applicationId
 * @access  Private (Employee - Owner)
 */
const withdrawApplication = async (req, res) => {
  try {
    const { applicationId } = req.params;

    const application = await Application.findById(applicationId);

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }

    // Check ownership
    if (application.employeeId.toString() !== req.userId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to withdraw this application'
      });
    }

    // Can only withdraw pending or shortlisted applications
    if (!['pending', 'shortlisted'].includes(application.status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot withdraw application in ${application.status} status`
      });
    }

    await application.updateStatus('withdrawn');

    res.json({
      success: true,
      message: 'Application withdrawn successfully'
    });
  } catch (error) {
    logger.error('Withdraw application error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to withdraw application'
    });
  }
};

/**
 * @desc    Get employee's applications
 * @route   GET /api/applications/employee/my-applications
 * @access  Private (Employee)
 */
const getMyApplications = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;

    const applications = await Application.getEmployeeApplications(
      req.userId,
      status,
      parseInt(page),
      parseInt(limit)
    );

    const filter = { employeeId: req.userId };
    if (status) filter.status = status;
    const total = await Application.countDocuments(filter);

    res.json({
      success: true,
      data: {
        applications,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    logger.error('Get my applications error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch applications'
    });
  }
};

/**
 * @desc    Get applications for a job
 * @route   GET /api/applications/job/:jobId
 * @access  Private (Employer - Job Owner)
 */
const getJobApplications = async (req, res) => {
  try {
    const { jobId } = req.params;
    const { status, page = 1, limit = 20 } = req.query;

    // Verify job ownership
    const job = await Job.findById(jobId);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    if (job.employerId.toString() !== req.userId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view these applications'
      });
    }

    const applications = await Application.getJobApplications(
      jobId,
      status,
      parseInt(page),
      parseInt(limit)
    );

    const filter = { jobId };
    if (status) filter.status = status;
    const total = await Application.countDocuments(filter);

    res.json({
      success: true,
      data: {
        applications,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    logger.error('Get job applications error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch applications'
    });
  }
};

/**
 * @desc    Schedule interview
 * @route   POST /api/applications/:applicationId/interview
 * @access  Private (Employer - Job Owner)
 */
const scheduleInterview = async (req, res) => {
  try {
    const { applicationId } = req.params;
    const { scheduledAt, location, notes, type } = req.body;

    const application = await Application.findById(applicationId)
      .populate('jobId', 'title')
      .populate('employeeId', 'profile');

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }

    // Check authorization
    if (application.employerId.toString() !== req.userId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to schedule interview'
      });
    }

    application.interview = {
      scheduledAt,
      location,
      notes,
      type: type || 'in-person',
      status: 'scheduled'
    };

    await application.save();

    // Create notification for employee
    await Notification.create({
      userId: application.employeeId._id,
      type: 'interview_scheduled',
      title: 'Interview Scheduled',
      message: `Interview scheduled for ${application.jobId.title}`,
      relatedId: application._id,
      relatedModel: 'Application',
      actionUrl: `/applications/${application._id}`,
      priority: 'high'
    });

    res.json({
      success: true,
      message: 'Interview scheduled successfully',
      data: application
    });
  } catch (error) {
    logger.error('Schedule interview error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to schedule interview'
    });
  }
};

module.exports = {
  applyToJob,
  getApplication,
  updateApplicationStatus,
  withdrawApplication,
  getMyApplications,
  getJobApplications,
  scheduleInterview
};
