const { EmployerProfile, User } = require('../models');
const logger = require('../utils/logger');

/**
 * Employer Profile Controller
 * Manages employer/company profile operations
 */

/**
 * @desc    Get employer profile by user ID
 * @route   GET /api/profile/employer/:userId
 * @access  Public
 */
const getEmployerProfile = async (req, res) => {
  try {
    const { userId } = req.params;

    const profile = await EmployerProfile.findOne({ userId })
      .populate('userId', 'email phone profile location rating isActive');

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Employer profile not found'
      });
    }

    res.json({
      success: true,
      data: profile
    });
  } catch (error) {
    logger.error('Get employer profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch profile'
    });
  }
};

/**
 * @desc    Get current employer's profile
 * @route   GET /api/profile/employer/me
 * @access  Private (Employer)
 */
const getMyProfile = async (req, res) => {
  try {
    const profile = await EmployerProfile.findOne({ userId: req.userId })
      .populate('userId', 'email phone profile location isActive');

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Profile not found'
      });
    }

    res.json({
      success: true,
      data: profile
    });
  } catch (error) {
    logger.error('Get my profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch profile'
    });
  }
};

/**
 * @desc    Update employer profile
 * @route   PUT /api/profile/employer
 * @access  Private (Employer)
 */
const updateProfile = async (req, res) => {
  try {
    const {
      companyName,
      companyType,
      companyLogo,
      description,
      website,
      foundedYear,
      companySize,
      industries,
      gstNumber,
      panNumber,
      contactPerson,
      companyAddress,
      socialMedia,
      preferences
    } = req.body;

    let profile = await EmployerProfile.findOne({ userId: req.userId });

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Profile not found'
      });
    }

    // Update fields
    if (companyName) profile.companyName = companyName;
    if (companyType) profile.companyType = companyType;
    if (companyLogo) profile.companyLogo = companyLogo;
    if (description) profile.description = description;
    if (website) profile.website = website;
    if (foundedYear) profile.foundedYear = foundedYear;
    if (companySize) profile.companySize = companySize;
    if (industries) profile.industries = industries;
    if (gstNumber) profile.gstNumber = gstNumber;
    if (panNumber) profile.panNumber = panNumber;
    if (contactPerson) profile.contactPerson = { ...profile.contactPerson, ...contactPerson };
    if (companyAddress) profile.companyAddress = { ...profile.companyAddress, ...companyAddress };
    if (socialMedia) profile.socialMedia = { ...profile.socialMedia, ...socialMedia };
    if (preferences) profile.preferences = { ...profile.preferences, ...preferences };

    // Calculate profile completion
    profile.calculateProfileCompletion();

    await profile.save();

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: profile
    });
  } catch (error) {
    logger.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update profile'
    });
  }
};

/**
 * @desc    Upload verification documents
 * @route   POST /api/profile/employer/documents
 * @access  Private (Employer)
 */
const uploadDocument = async (req, res) => {
  try {
    const { type, name, url } = req.body;

    const profile = await EmployerProfile.findOne({ userId: req.userId });

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Profile not found'
      });
    }

    profile.documents.push({
      type,
      name,
      url,
      verificationStatus: 'pending'
    });

    profile.calculateProfileCompletion();
    await profile.save();

    res.status(201).json({
      success: true,
      message: 'Document uploaded successfully',
      data: profile.documents
    });
  } catch (error) {
    logger.error('Upload document error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to upload document'
    });
  }
};

/**
 * @desc    Get employer dashboard stats
 * @route   GET /api/profile/employer/dashboard
 * @access  Private (Employer)
 */
const getDashboard = async (req, res) => {
  try {
    const profile = await EmployerProfile.findOne({ userId: req.userId });

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Profile not found'
      });
    }

    // TODO: Add aggregation for real-time stats from jobs, contracts, payments

    const stats = {
      profile: {
        completionPercentage: profile.profileCompletionPercentage,
        verificationStatus: profile.verificationStatus,
        isComplete: profile.isProfileComplete
      },
      hiring: {
        totalJobsPosted: profile.hiringStats.totalJobsPosted,
        activeJobs: profile.hiringStats.activeJobs,
        completedJobs: profile.hiringStats.completedJobs,
        totalHires: profile.hiringStats.totalHires,
        totalSpent: profile.hiringStats.totalSpent
      },
      rating: {
        average: profile.rating.average,
        count: profile.rating.count,
        breakdown: profile.rating.breakdown
      }
    };

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    logger.error('Get dashboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch dashboard'
    });
  }
};

/**
 * @desc    Search employer profiles
 * @route   GET /api/profile/employer/search
 * @access  Public
 */
const searchEmployers = async (req, res) => {
  try {
    const {
      industry,
      verificationStatus,
      minRating,
      companySize,
      page = 1,
      limit = 20
    } = req.query;

    const query = { isProfileComplete: true };

    // Filter by industry
    if (industry) {
      query.industries = industry;
    }

    // Filter by verification status
    if (verificationStatus) {
      query.verificationStatus = verificationStatus;
    }

    // Filter by rating
    if (minRating) {
      query['rating.average'] = { $gte: parseFloat(minRating) };
    }

    // Filter by company size
    if (companySize) {
      query.companySize = companySize;
    }

    const skip = (page - 1) * limit;

    const employers = await EmployerProfile.find(query)
      .populate('userId', 'profile email location rating')
      .sort({ 'rating.average': -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await EmployerProfile.countDocuments(query);

    res.json({
      success: true,
      data: {
        employers,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    logger.error('Search employers error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search employers'
    });
  }
};

module.exports = {
  getEmployerProfile,
  getMyProfile,
  updateProfile,
  uploadDocument,
  getDashboard,
  searchEmployers
};
