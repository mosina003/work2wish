const { EmployeeProfile, User } = require('../models');
const logger = require('../utils/logger');

/**
 * Employee Profile Controller
 * Manages employee profile CRUD operations
 */

/**
 * @desc    Get employee profile by user ID
 * @route   GET /api/profile/employee/:userId
 * @access  Public
 */
const getEmployeeProfile = async (req, res) => {
  try {
    const { userId } = req.params;

    const profile = await EmployeeProfile.findOne({ userId })
      .populate('userId', 'email phone profile location rating isActive');

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Employee profile not found'
      });
    }

    res.json({
      success: true,
      data: profile
    });
  } catch (error) {
    logger.error('Get employee profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch profile'
    });
  }
};

/**
 * @desc    Get current employee's profile
 * @route   GET /api/profile/employee/me
 * @access  Private (Employee)
 */
const getMyProfile = async (req, res) => {
  try {
    const profile = await EmployeeProfile.findOne({ userId: req.userId })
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
 * @desc    Update employee profile
 * @route   PUT /api/profile/employee
 * @access  Private (Employee)
 */
const updateProfile = async (req, res) => {
  try {
    const {
      bio,
      hourlyRate,
      categories,
      availability,
      preferences
    } = req.body;

    let profile = await EmployeeProfile.findOne({ userId: req.userId });

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Profile not found'
      });
    }

    // Update fields
    if (bio !== undefined) profile.bio = bio;
    if (hourlyRate !== undefined) profile.hourlyRate = hourlyRate;
    if (categories) profile.categories = categories;
    if (availability) profile.availability = { ...profile.availability, ...availability };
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
 * @desc    Add skill to profile
 * @route   POST /api/profile/employee/skills
 * @access  Private (Employee)
 */
const addSkill = async (req, res) => {
  try {
    const { name, level, yearsOfExperience } = req.body;

    const profile = await EmployeeProfile.findOne({ userId: req.userId });

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Profile not found'
      });
    }

    // Check if skill already exists
    const skillExists = profile.skills.some(
      skill => skill.name.toLowerCase() === name.toLowerCase()
    );

    if (skillExists) {
      return res.status(400).json({
        success: false,
        message: 'Skill already exists'
      });
    }

    profile.skills.push({ name, level, yearsOfExperience });
    profile.calculateProfileCompletion();
    await profile.save();

    res.status(201).json({
      success: true,
      message: 'Skill added successfully',
      data: profile.skills
    });
  } catch (error) {
    logger.error('Add skill error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add skill'
    });
  }
};

/**
 * @desc    Update skill
 * @route   PUT /api/profile/employee/skills/:skillId
 * @access  Private (Employee)
 */
const updateSkill = async (req, res) => {
  try {
    const { skillId } = req.params;
    const { name, level, yearsOfExperience } = req.body;

    const profile = await EmployeeProfile.findOne({ userId: req.userId });

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Profile not found'
      });
    }

    const skill = profile.skills.id(skillId);

    if (!skill) {
      return res.status(404).json({
        success: false,
        message: 'Skill not found'
      });
    }

    if (name) skill.name = name;
    if (level) skill.level = level;
    if (yearsOfExperience !== undefined) skill.yearsOfExperience = yearsOfExperience;

    await profile.save();

    res.json({
      success: true,
      message: 'Skill updated successfully',
      data: profile.skills
    });
  } catch (error) {
    logger.error('Update skill error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update skill'
    });
  }
};

/**
 * @desc    Delete skill
 * @route   DELETE /api/profile/employee/skills/:skillId
 * @access  Private (Employee)
 */
const deleteSkill = async (req, res) => {
  try {
    const { skillId } = req.params;

    const profile = await EmployeeProfile.findOne({ userId: req.userId });

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Profile not found'
      });
    }

    profile.skills.pull(skillId);
    profile.calculateProfileCompletion();
    await profile.save();

    res.json({
      success: true,
      message: 'Skill deleted successfully',
      data: profile.skills
    });
  } catch (error) {
    logger.error('Delete skill error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete skill'
    });
  }
};

/**
 * @desc    Add portfolio item
 * @route   POST /api/profile/employee/portfolio
 * @access  Private (Employee)
 */
const addPortfolioItem = async (req, res) => {
  try {
    const { title, description, images, projectUrl, completedDate } = req.body;

    const profile = await EmployeeProfile.findOne({ userId: req.userId });

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Profile not found'
      });
    }

    profile.portfolio.push({
      title,
      description,
      images,
      projectUrl,
      completedDate
    });

    profile.calculateProfileCompletion();
    await profile.save();

    res.status(201).json({
      success: true,
      message: 'Portfolio item added successfully',
      data: profile.portfolio
    });
  } catch (error) {
    logger.error('Add portfolio error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add portfolio item'
    });
  }
};

/**
 * @desc    Update portfolio item
 * @route   PUT /api/profile/employee/portfolio/:itemId
 * @access  Private (Employee)
 */
const updatePortfolioItem = async (req, res) => {
  try {
    const { itemId } = req.params;
    const { title, description, images, projectUrl, completedDate } = req.body;

    const profile = await EmployeeProfile.findOne({ userId: req.userId });

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Profile not found'
      });
    }

    const item = profile.portfolio.id(itemId);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Portfolio item not found'
      });
    }

    if (title) item.title = title;
    if (description) item.description = description;
    if (images) item.images = images;
    if (projectUrl) item.projectUrl = projectUrl;
    if (completedDate) item.completedDate = completedDate;

    await profile.save();

    res.json({
      success: true,
      message: 'Portfolio item updated successfully',
      data: profile.portfolio
    });
  } catch (error) {
    logger.error('Update portfolio error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update portfolio item'
    });
  }
};

/**
 * @desc    Delete portfolio item
 * @route   DELETE /api/profile/employee/portfolio/:itemId
 * @access  Private (Employee)
 */
const deletePortfolioItem = async (req, res) => {
  try {
    const { itemId } = req.params;

    const profile = await EmployeeProfile.findOne({ userId: req.userId });

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Profile not found'
      });
    }

    profile.portfolio.pull(itemId);
    profile.calculateProfileCompletion();
    await profile.save();

    res.json({
      success: true,
      message: 'Portfolio item deleted successfully',
      data: profile.portfolio
    });
  } catch (error) {
    logger.error('Delete portfolio error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete portfolio item'
    });
  }
};

/**
 * @desc    Update bank details
 * @route   PUT /api/profile/employee/bank-details
 * @access  Private (Employee)
 */
const updateBankDetails = async (req, res) => {
  try {
    const { accountHolderName, accountNumber, ifscCode, bankName, upiId } = req.body;

    const profile = await EmployeeProfile.findOne({ userId: req.userId });

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Profile not found'
      });
    }

    profile.bankDetails = {
      accountHolderName,
      accountNumber,
      ifscCode,
      bankName,
      upiId,
      isVerified: false // Reset verification on update
    };

    profile.calculateProfileCompletion();
    await profile.save();

    res.json({
      success: true,
      message: 'Bank details updated successfully',
      data: profile.bankDetails
    });
  } catch (error) {
    logger.error('Update bank details error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update bank details'
    });
  }
};

/**
 * @desc    Search employee profiles
 * @route   GET /api/profile/employee/search
 * @access  Public
 */
const searchEmployees = async (req, res) => {
  try {
    const {
      skills,
      category,
      minRating,
      maxDistance,
      location,
      page = 1,
      limit = 20
    } = req.query;

    const query = { isProfileComplete: true };

    // Filter by skills
    if (skills) {
      const skillArray = skills.split(',');
      query['skills.name'] = { $in: skillArray };
    }

    // Filter by category
    if (category) {
      query.categories = category;
    }

    // Filter by rating
    if (minRating) {
      query['rating.average'] = { $gte: parseFloat(minRating) };
    }

    // TODO: Add geolocation filtering with maxDistance and location

    const skip = (page - 1) * limit;

    const employees = await EmployeeProfile.find(query)
      .populate('userId', 'profile email location rating')
      .sort({ 'rating.average': -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await EmployeeProfile.countDocuments(query);

    res.json({
      success: true,
      data: {
        employees,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    logger.error('Search employees error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search employees'
    });
  }
};

module.exports = {
  getEmployeeProfile,
  getMyProfile,
  updateProfile,
  addSkill,
  updateSkill,
  deleteSkill,
  addPortfolioItem,
  updatePortfolioItem,
  deletePortfolioItem,
  updateBankDetails,
  searchEmployees
};
