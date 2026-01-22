const Job = require('../models/Job');
const EmployeeProfile = require('../models/EmployeeProfile');
const EmployerProfile = require('../models/EmployerProfile');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const logger = require('../utils/logger');

/**
 * Search jobs with advanced filters
 * @route GET /api/v1/search/jobs
 * @access Public
 */
exports.searchJobs = async (req, res, next) => {
  try {
    const {
      q, // Search query
      location,
      city,
      state,
      radius, // In kilometers
      lat,
      lng,
      minSalary,
      maxSalary,
      jobType,
      experienceLevel,
      skills,
      postedWithin, // days
      workHours,
      verified,
      sortBy = 'relevance',
      page = 1,
      limit = 20
    } = req.query;

    const query = { status: 'open' };
    const sort = {};

    // Text search on title, description, requirements
    if (q) {
      query.$text = { $search: q };
      sort.score = { $meta: 'textScore' };
    }

    // Location filters
    if (city) {
      query['location.city'] = new RegExp(city, 'i');
    }
    if (state) {
      query['location.state'] = new RegExp(state, 'i');
    }

    // Geospatial search (radius in km)
    if (lat && lng && radius) {
      query['location.coordinates'] = {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)]
          },
          $maxDistance: parseInt(radius) * 1000 // Convert km to meters
        }
      };
    }

    // Salary range
    if (minSalary || maxSalary) {
      query['salary.amount'] = {};
      if (minSalary) query['salary.amount'].$gte = parseInt(minSalary);
      if (maxSalary) query['salary.amount'].$lte = parseInt(maxSalary);
    }

    // Job type filter
    if (jobType) {
      const types = Array.isArray(jobType) ? jobType : [jobType];
      query.jobType = { $in: types };
    }

    // Experience level
    if (experienceLevel) {
      const levels = Array.isArray(experienceLevel) ? experienceLevel : [experienceLevel];
      query.experienceLevel = { $in: levels };
    }

    // Skills filter
    if (skills) {
      const skillsArray = Array.isArray(skills) ? skills : skills.split(',').map(s => s.trim());
      query.skillsRequired = { $in: skillsArray.map(s => new RegExp(s, 'i')) };
    }

    // Posted within X days
    if (postedWithin) {
      const daysAgo = new Date();
      daysAgo.setDate(daysAgo.getDate() - parseInt(postedWithin));
      query.createdAt = { $gte: daysAgo };
    }

    // Work hours
    if (workHours) {
      query.workHours = workHours;
    }

    // Verified employers only
    if (verified === 'true') {
      // Need to populate and filter by employer verification
      query.isVerified = true;
    }

    // Sorting
    if (sortBy === 'date') {
      sort.createdAt = -1;
    } else if (sortBy === 'salary') {
      sort['salary.amount'] = -1;
    } else if (sortBy === 'relevance' && q) {
      // Already set score sort above
    } else {
      sort.createdAt = -1; // Default to newest first
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [jobs, total] = await Promise.all([
      Job.find(query)
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit))
        .populate('postedBy', 'name email avatar')
        .lean(),
      Job.countDocuments(query)
    ]);

    res.status(200).json({
      success: true,
      data: {
        jobs,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        },
        filters: {
          q,
          location: { city, state, radius, lat, lng },
          salary: { min: minSalary, max: maxSalary },
          jobType,
          experienceLevel,
          skills
        }
      }
    });
  } catch (error) {
    logger.error('Search jobs error:', error);
    next(error);
  }
};

/**
 * Search employees with advanced filters
 * @route GET /api/v1/search/employees
 * @access Private (Employers only)
 */
exports.searchEmployees = async (req, res, next) => {
  try {
    const {
      q, // Search query
      skills,
      location,
      city,
      state,
      radius,
      lat,
      lng,
      availability,
      minRating,
      minRate,
      maxRate,
      minExperience,
      verified,
      languages,
      sortBy = 'relevance',
      page = 1,
      limit = 20
    } = req.query;

    const query = {};
    const sort = {};

    // Text search on bio, skills
    if (q) {
      query.$text = { $search: q };
      sort.score = { $meta: 'textScore' };
    }

    // Skills filter
    if (skills) {
      const skillsArray = Array.isArray(skills) ? skills : skills.split(',').map(s => s.trim());
      query['skills.name'] = { $in: skillsArray.map(s => new RegExp(s, 'i')) };
    }

    // Location filters
    if (city) {
      query['location.city'] = new RegExp(city, 'i');
    }
    if (state) {
      query['location.state'] = new RegExp(state, 'i');
    }

    // Geospatial search
    if (lat && lng && radius) {
      query['location.coordinates'] = {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)]
          },
          $maxDistance: parseInt(radius) * 1000
        }
      };
    }

    // Availability
    if (availability) {
      query.availability = availability;
    }

    // Hourly rate range
    if (minRate || maxRate) {
      query.hourlyRate = {};
      if (minRate) query.hourlyRate.$gte = parseInt(minRate);
      if (maxRate) query.hourlyRate.$lte = parseInt(maxRate);
    }

    // Experience years
    if (minExperience) {
      query.totalExperience = { $gte: parseInt(minExperience) };
    }

    // Languages
    if (languages) {
      const langsArray = Array.isArray(languages) ? languages : languages.split(',').map(l => l.trim());
      query.languages = { $in: langsArray };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    let employees = await EmployeeProfile.find(query)
      .sort(sort.score ? sort : { createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate('userId', 'name email avatar averageRating totalReviews isEmailVerified isPhoneVerified')
      .lean();

    // Filter by minimum rating (post-query since rating is in User model)
    if (minRating) {
      employees = employees.filter(emp => emp.userId?.averageRating >= parseFloat(minRating));
    }

    // Filter by verified status
    if (verified === 'true') {
      employees = employees.filter(emp => emp.userId?.isEmailVerified && emp.userId?.isPhoneVerified);
    }

    // Apply sorting
    if (sortBy === 'rating') {
      employees.sort((a, b) => (b.userId?.averageRating || 0) - (a.userId?.averageRating || 0));
    } else if (sortBy === 'experience') {
      employees.sort((a, b) => (b.totalExperience || 0) - (a.totalExperience || 0));
    } else if (sortBy === 'rate') {
      employees.sort((a, b) => (a.hourlyRate || 0) - (b.hourlyRate || 0));
    }

    const total = employees.length;

    res.status(200).json({
      success: true,
      data: {
        employees,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        },
        filters: {
          q,
          skills,
          location: { city, state, radius, lat, lng },
          availability,
          rating: minRating,
          rate: { min: minRate, max: maxRate }
        }
      }
    });
  } catch (error) {
    logger.error('Search employees error:', error);
    next(error);
  }
};

/**
 * Search employers/companies
 * @route GET /api/v1/search/employers
 * @access Public
 */
exports.searchEmployers = async (req, res, next) => {
  try {
    const {
      q, // Search query
      industry,
      city,
      state,
      verified,
      minRating,
      sortBy = 'relevance',
      page = 1,
      limit = 20
    } = req.query;

    const query = {};
    const sort = {};

    // Text search on company name, description
    if (q) {
      query.$text = { $search: q };
      sort.score = { $meta: 'textScore' };
    }

    // Industry filter
    if (industry) {
      query.industry = new RegExp(industry, 'i');
    }

    // Location filters
    if (city) {
      query['address.city'] = new RegExp(city, 'i');
    }
    if (state) {
      query['address.state'] = new RegExp(state, 'i');
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    let employers = await EmployerProfile.find(query)
      .sort(sort.score ? sort : { createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate('userId', 'name email avatar averageRating totalReviews isEmailVerified isPhoneVerified')
      .lean();

    // Filter by minimum rating
    if (minRating) {
      employers = employers.filter(emp => emp.userId?.averageRating >= parseFloat(minRating));
    }

    // Filter by verified status
    if (verified === 'true') {
      employers = employers.filter(emp => emp.isVerified === true);
    }

    // Count active jobs for each employer
    for (let employer of employers) {
      const jobCount = await Job.countDocuments({
        postedBy: employer.userId._id,
        status: 'open'
      });
      employer.activeJobs = jobCount;
    }

    // Apply sorting
    if (sortBy === 'rating') {
      employers.sort((a, b) => (b.userId?.averageRating || 0) - (a.userId?.averageRating || 0));
    } else if (sortBy === 'jobs') {
      employers.sort((a, b) => (b.activeJobs || 0) - (a.activeJobs || 0));
    }

    const total = employers.length;

    res.status(200).json({
      success: true,
      data: {
        employers,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        },
        filters: {
          q,
          industry,
          location: { city, state },
          verified,
          minRating
        }
      }
    });
  } catch (error) {
    logger.error('Search employers error:', error);
    next(error);
  }
};

/**
 * Get job recommendations for employee
 * @route GET /api/v1/search/recommendations/jobs
 * @access Private (Employees only)
 */
exports.getJobRecommendations = async (req, res, next) => {
  try {
    const { limit = 10 } = req.query;
    const userId = req.user._id;

    // Get employee profile
    const employeeProfile = await EmployeeProfile.findOne({ userId });
    
    if (!employeeProfile) {
      throw new ApiError(404, 'Employee profile not found');
    }

    // Extract skills
    const userSkills = employeeProfile.skills.map(s => s.name);

    // Build recommendation query
    const query = {
      status: 'open',
      $or: [
        // Match skills
        { skillsRequired: { $in: userSkills.map(s => new RegExp(s, 'i')) } },
        // Match category
        { category: employeeProfile.category },
        // Match experience level
        { experienceLevel: { $in: ['entry', 'intermediate'] } }
      ]
    };

    // Exclude already applied jobs
    const appliedJobs = await require('../models/Application')
      .find({ employee: userId })
      .distinct('job');
    
    if (appliedJobs.length > 0) {
      query._id = { $nin: appliedJobs };
    }

    // Prefer jobs in same location
    if (employeeProfile.location?.city) {
      query['location.city'] = new RegExp(employeeProfile.location.city, 'i');
    }

    const jobs = await Job.find(query)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .populate('postedBy', 'name email avatar averageRating')
      .lean();

    res.status(200).json({
      success: true,
      data: {
        recommendations: jobs,
        matchCriteria: {
          skills: userSkills,
          category: employeeProfile.category,
          location: employeeProfile.location?.city
        }
      }
    });
  } catch (error) {
    logger.error('Get job recommendations error:', error);
    next(error);
  }
};

/**
 * Get employee recommendations for a job
 * @route GET /api/v1/search/recommendations/employees/:jobId
 * @access Private (Employers only)
 */
exports.getEmployeeRecommendations = async (req, res, next) => {
  try {
    const { jobId } = req.params;
    const { limit = 10 } = req.query;

    // Get job details
    const job = await Job.findById(jobId);
    
    if (!job) {
      throw new ApiError(404, 'Job not found');
    }

    // Check if user owns this job
    if (job.postedBy.toString() !== req.user._id.toString()) {
      throw new ApiError(403, 'You can only get recommendations for your own jobs');
    }

    // Build recommendation query
    const query = {
      // Match skills
      'skills.name': { $in: job.skillsRequired.map(s => new RegExp(s, 'i')) },
      // Match availability
      availability: { $in: ['available', 'open_to_offers'] }
    };

    // Prefer employees in same location
    if (job.location?.city) {
      query['location.city'] = new RegExp(job.location.city, 'i');
    }

    const employees = await EmployeeProfile.find(query)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .populate('userId', 'name email avatar averageRating totalReviews')
      .lean();

    // Calculate match score
    employees.forEach(emp => {
      let matchScore = 0;
      
      // Skill match
      const matchedSkills = emp.skills.filter(s => 
        job.skillsRequired.some(js => js.toLowerCase().includes(s.name.toLowerCase()))
      );
      matchScore += (matchedSkills.length / job.skillsRequired.length) * 60;

      // Location match
      if (emp.location?.city?.toLowerCase() === job.location?.city?.toLowerCase()) {
        matchScore += 20;
      }

      // Rating bonus
      if (emp.userId?.averageRating >= 4) {
        matchScore += 10;
      }

      // Experience bonus
      if (emp.totalExperience >= 2) {
        matchScore += 10;
      }

      emp.matchScore = Math.round(matchScore);
      emp.matchedSkills = matchedSkills.map(s => s.name);
    });

    // Sort by match score
    employees.sort((a, b) => b.matchScore - a.matchScore);

    res.status(200).json({
      success: true,
      data: {
        job: {
          _id: job._id,
          title: job.title,
          skillsRequired: job.skillsRequired
        },
        recommendations: employees
      }
    });
  } catch (error) {
    logger.error('Get employee recommendations error:', error);
    next(error);
  }
};

/**
 * Get similar jobs
 * @route GET /api/v1/search/similar/jobs/:jobId
 * @access Public
 */
exports.getSimilarJobs = async (req, res, next) => {
  try {
    const { jobId } = req.params;
    const { limit = 5 } = req.query;

    const job = await Job.findById(jobId);
    
    if (!job) {
      throw new ApiError(404, 'Job not found');
    }

    // Find similar jobs
    const query = {
      _id: { $ne: jobId },
      status: 'open',
      $or: [
        { category: job.category },
        { skillsRequired: { $in: job.skillsRequired } },
        { jobType: job.jobType }
      ]
    };

    const similarJobs = await Job.find(query)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .populate('postedBy', 'name email avatar')
      .lean();

    res.status(200).json({
      success: true,
      data: {
        originalJob: {
          _id: job._id,
          title: job.title
        },
        similarJobs
      }
    });
  } catch (error) {
    logger.error('Get similar jobs error:', error);
    next(error);
  }
};

/**
 * Save search
 * @route POST /api/v1/search/saved
 * @access Private
 */
exports.saveSearch = async (req, res, next) => {
  try {
    const { name, searchType, filters, notifyOnMatch } = req.body;
    const userId = req.user._id;

    const user = await User.findById(userId);
    
    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    // Initialize savedSearches if not exists
    if (!user.savedSearches) {
      user.savedSearches = [];
    }

    // Check if already exists
    const exists = user.savedSearches.some(s => s.name === name);
    if (exists) {
      throw new ApiError(400, 'A saved search with this name already exists');
    }

    // Add new saved search
    user.savedSearches.push({
      name,
      searchType,
      filters,
      notifyOnMatch: notifyOnMatch || false,
      lastUsed: new Date()
    });

    await user.save();

    res.status(201).json({
      success: true,
      message: 'Search saved successfully',
      data: user.savedSearches[user.savedSearches.length - 1]
    });
  } catch (error) {
    logger.error('Save search error:', error);
    next(error);
  }
};

/**
 * Get saved searches
 * @route GET /api/v1/search/saved
 * @access Private
 */
exports.getSavedSearches = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const user = await User.findById(userId).select('savedSearches');
    
    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    res.status(200).json({
      success: true,
      data: {
        savedSearches: user.savedSearches || []
      }
    });
  } catch (error) {
    logger.error('Get saved searches error:', error);
    next(error);
  }
};

/**
 * Delete saved search
 * @route DELETE /api/v1/search/saved/:searchId
 * @access Private
 */
exports.deleteSavedSearch = async (req, res, next) => {
  try {
    const { searchId } = req.params;
    const userId = req.user._id;

    const user = await User.findById(userId);
    
    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    // Remove saved search
    user.savedSearches = user.savedSearches.filter(
      s => s._id.toString() !== searchId
    );

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Saved search deleted successfully'
    });
  } catch (error) {
    logger.error('Delete saved search error:', error);
    next(error);
  }
};
