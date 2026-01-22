const { Job, Application, User, EmployeeProfile } = require('../models');
const logger = require('../utils/logger');
const matchingService = require('../services/matching.service');

/**
 * Job Controller
 * Manages job posting CRUD and search operations
 */

/**
 * @desc    Create a new job
 * @route   POST /api/jobs
 * @access  Private (Employer)
 */
const createJob = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      skills,
      location,
      budget,
      duration,
      urgency,
      workSchedule,
      requirements,
      benefits,
      questions,
      expiresAt
    } = req.body;

    // Decode HTML entities in category (fixes &amp; issue)
    const decodedCategory = category ? category.replace(/&amp;/g, '&') : category;

    const job = new Job({
      employerId: req.userId,
      title,
      description,
      category: decodedCategory,
      skills,
      location,
      budget,
      duration,
      urgency,
      workSchedule,
      requirements,
      benefits,
      questions,
      expiresAt,
      status: 'draft'
    });

    await job.save();

    res.status(201).json({
      success: true,
      message: 'Job created successfully',
      data: job
    });
  } catch (error) {
    logger.error('Create job error:', error);
    
    // Handle Mongoose validation errors
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: messages
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Failed to create job',
      error: error.message
    });
  }
};

/**
 * @desc    Get single job
 * @route   GET /api/jobs/:jobId
 * @access  Public
 */
const getJob = async (req, res) => {
  try {
    const { jobId } = req.params;

    const job = await Job.findById(jobId)
      .populate('employerId', 'name email phone')
      .populate('applicants.employeeId', 'name email phone');

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    // Increment views
    job.views += 1;
    await job.save();

    res.json({
      success: true,
      data: job
    });
  } catch (error) {
    logger.error('Get job error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch job'
    });
  }
};

/**
 * @desc    Update job
 * @route   PUT /api/jobs/:jobId
 * @access  Private (Employer - Owner)
 */
const updateJob = async (req, res) => {
  try {
    const { jobId } = req.params;

    let job = await Job.findById(jobId);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    // Check ownership
    if (job.employerId.toString() !== req.userId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this job'
      });
    }

    // Only allow updates for draft or active jobs
    if (!['draft', 'active'].includes(job.status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot update job in ${job.status} status`
      });
    }

    const allowedUpdates = [
      'title',
      'description',
      'skills',
      'budget',
      'duration',
      'urgency',
      'workSchedule',
      'requirements',
      'benefits',
      'questions'
    ];

    allowedUpdates.forEach(field => {
      if (req.body[field] !== undefined) {
        job[field] = req.body[field];
      }
    });

    await job.save();

    res.json({
      success: true,
      message: 'Job updated successfully',
      data: job
    });
  } catch (error) {
    logger.error('Update job error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update job'
    });
  }
};

/**
 * @desc    Delete/Cancel job
 * @route   DELETE /api/jobs/:jobId
 * @access  Private (Employer - Owner)
 */
const deleteJob = async (req, res) => {
  try {
    const { jobId } = req.params;

    const job = await Job.findById(jobId);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    // Check ownership
    if (job.employerId.toString() !== req.userId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this job'
      });
    }

    // Can only delete draft or active jobs
    if (!['draft', 'active'].includes(job.status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete job in ${job.status} status`
      });
    }

    job.status = 'cancelled';
    await job.save();

    res.json({
      success: true,
      message: 'Job cancelled successfully'
    });
  } catch (error) {
    logger.error('Delete job error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete job'
    });
  }
};

/**
 * @desc    Publish job (change from draft to active)
 * @route   POST /api/jobs/:jobId/publish
 * @access  Private (Employer - Owner)
 */
const publishJob = async (req, res) => {
  try {
    const { jobId } = req.params;

    const job = await Job.findById(jobId);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    // Check ownership
    if (job.employerId.toString() !== req.userId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to publish this job'
      });
    }

    if (job.status !== 'draft') {
      return res.status(400).json({
        success: false,
        message: 'Only draft jobs can be published'
      });
    }

    job.status = 'active';
    job.postedAt = new Date();
    await job.save();

    res.json({
      success: true,
      message: 'Job published successfully',
      data: job
    });
  } catch (error) {
    logger.error('Publish job error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to publish job'
    });
  }
};

/**
 * @desc    Close job
 * @route   POST /api/jobs/:jobId/close
 * @access  Private (Employer - Owner)
 */
const closeJob = async (req, res) => {
  try {
    const { jobId } = req.params;

    const job = await Job.findById(jobId);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    // Check ownership
    if (job.employerId.toString() !== req.userId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to close this job'
      });
    }

    job.status = 'closed';
    await job.save();

    res.json({
      success: true,
      message: 'Job closed successfully'
    });
  } catch (error) {
    logger.error('Close job error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to close job'
    });
  }
};

/**
 * @desc    Search jobs with filters
 * @route   GET /api/jobs/search
 * @access  Public
 */
const searchJobs = async (req, res) => {
  try {
    const {
      query,
      category,
      skills,
      minBudget,
      maxBudget,
      budgetType,
      urgency,
      location,
      latitude,
      longitude,
      maxDistance = 50, // km
      page = 1,
      limit = 20,
      sortBy = 'postedAt',
      sortOrder = 'desc'
    } = req.query;

    const filter = { status: 'active' };

    // Text search
    if (query) {
      filter.$text = { $search: query };
    }

    // Category filter
    if (category) {
      filter.category = category;
    }

    // Skills filter
    if (skills) {
      const skillsArray = skills.split(',');
      filter['skills.name'] = { $in: skillsArray };
    }

    // Budget filter
    if (minBudget || maxBudget) {
      filter['budget.amount'] = {};
      if (minBudget) filter['budget.amount'].$gte = parseFloat(minBudget);
      if (maxBudget) filter['budget.amount'].$lte = parseFloat(maxBudget);
    }

    if (budgetType) {
      filter['budget.type'] = budgetType;
    }

    // Urgency filter
    if (urgency) {
      filter.urgency = urgency;
    }

    // Geolocation filter
    if (latitude && longitude) {
      filter['location.coordinates'] = {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(longitude), parseFloat(latitude)]
          },
          $maxDistance: parseFloat(maxDistance) * 1000 // Convert km to meters
        }
      };
    }

    const skip = (page - 1) * limit;
    const sort = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    const jobs = await Job.find(filter)
      .populate('employerId', 'profile rating')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Job.countDocuments(filter);

    res.json({
      success: true,
      data: {
        jobs,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    logger.error('Search jobs error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search jobs'
    });
  }
};

/**
 * @desc    Get employer's jobs
 * @route   GET /api/jobs/employer/my-jobs
 * @access  Private (Employer)
 */
const getMyJobs = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;

    const filter = { employerId: req.userId };

    if (status) {
      filter.status = status;
    }

    const skip = (page - 1) * limit;

    const jobs = await Job.find(filter)
      .sort({ postedAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Job.countDocuments(filter);

    res.json({
      success: true,
      data: {
        jobs,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    logger.error('Get my jobs error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch jobs'
    });
  }
};

/**
 * @desc    Get matched jobs for employee
 * @route   GET /api/jobs/employee/matches
 * @access  Private (Employee)
 */
const getMatchedJobs = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    // Get employee profile
    const employeeProfile = await EmployeeProfile.findOne({ userId: req.userId });

    if (!employeeProfile) {
      return res.status(404).json({
        success: false,
        message: 'Employee profile not found'
      });
    }

    // Get active jobs
    const jobs = await Job.find({ status: 'active' })
      .populate('employerId', 'profile rating')
      .lean();

    // Calculate match score for each job
    const jobsWithScores = await Promise.all(
      jobs.map(async (job) => {
        const score = await matchingService.calculateMatchScore(
          employeeProfile,
          job,
          req.user
        );
        return { ...job, matchScore: score };
      })
    );

    // Sort by match score
    jobsWithScores.sort((a, b) => b.matchScore - a.matchScore);

    // Pagination
    const skip = (page - 1) * limit;
    const paginatedJobs = jobsWithScores.slice(skip, skip + parseInt(limit));

    res.json({
      success: true,
      data: {
        jobs: paginatedJobs,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: jobsWithScores.length,
          pages: Math.ceil(jobsWithScores.length / limit)
        }
      }
    });
  } catch (error) {
    logger.error('Get matched jobs error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch matched jobs'
    });
  }
};

/**
 * @desc    Get nearby jobs (geolocation based)
 * @route   GET /api/jobs/nearby
 * @access  Public
 */
const getNearbyJobs = async (req, res) => {
  try {
    const { latitude, longitude, maxDistance = 50, page = 1, limit = 20 } = req.query;

    if (!latitude || !longitude) {
      return res.status(400).json({
        success: false,
        message: 'Latitude and longitude are required'
      });
    }

    const jobs = await Job.findNearby(
      parseFloat(latitude),
      parseFloat(longitude),
      parseFloat(maxDistance)
    );

    // Pagination
    const skip = (page - 1) * limit;
    const paginatedJobs = jobs.slice(skip, skip + parseInt(limit));

    res.json({
      success: true,
      data: {
        jobs: paginatedJobs,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: jobs.length,
          pages: Math.ceil(jobs.length / limit)
        }
      }
    });
  } catch (error) {
    logger.error('Get nearby jobs error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch nearby jobs'
    });
  }
};

module.exports = {
  createJob,
  getJob,
  updateJob,
  deleteJob,
  publishJob,
  closeJob,
  searchJobs,
  getMyJobs,
  getMatchedJobs,
  getNearbyJobs
};
