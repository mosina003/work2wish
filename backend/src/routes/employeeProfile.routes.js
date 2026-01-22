const express = require('express');
const router = express.Router();
const employeeProfileController = require('../controllers/employeeProfile.controller');
const { authenticate } = require('../middlewares/auth');
const { isEmployee } = require('../middlewares/role');
const { validate } = require('../middlewares/validate');
const {
  updateProfileValidation,
  addSkillValidation,
  updateSkillValidation,
  deleteSkillValidation,
  addPortfolioValidation,
  updatePortfolioValidation,
  deletePortfolioValidation,
  updateBankDetailsValidation,
  searchEmployeesValidation,
  getUserProfileValidation
} = require('../validators/employeeProfile.validator');

/**
 * Employee Profile Routes
 * Base: /api/profile/employee
 */

// Protected routes (Employee only) - Must come before /:userId to avoid conflicts
router.get(
  '/me',
  authenticate,
  isEmployee,
  employeeProfileController.getMyProfile
);

// Public routes
router.get(
  '/search',
  searchEmployeesValidation,
  validate,
  employeeProfileController.searchEmployees
);

router.get(
  '/:userId',
  getUserProfileValidation,
  validate,
  employeeProfileController.getEmployeeProfile
);

// Protected routes (Employee only)
router.put(
  '/',
  authenticate,
  isEmployee,
  updateProfileValidation,
  validate,
  employeeProfileController.updateProfile
);

// Skills management
router.post(
  '/skills',
  authenticate,
  isEmployee,
  addSkillValidation,
  validate,
  employeeProfileController.addSkill
);

router.put(
  '/skills/:skillId',
  authenticate,
  isEmployee,
  updateSkillValidation,
  validate,
  employeeProfileController.updateSkill
);

router.delete(
  '/skills/:skillId',
  authenticate,
  isEmployee,
  deleteSkillValidation,
  validate,
  employeeProfileController.deleteSkill
);

// Portfolio management
router.post(
  '/portfolio',
  authenticate,
  isEmployee,
  addPortfolioValidation,
  validate,
  employeeProfileController.addPortfolioItem
);

router.put(
  '/portfolio/:itemId',
  authenticate,
  isEmployee,
  updatePortfolioValidation,
  validate,
  employeeProfileController.updatePortfolioItem
);

router.delete(
  '/portfolio/:itemId',
  authenticate,
  isEmployee,
  deletePortfolioValidation,
  validate,
  employeeProfileController.deletePortfolioItem
);

// Bank details
router.put(
  '/bank-details',
  authenticate,
  isEmployee,
  updateBankDetailsValidation,
  validate,
  employeeProfileController.updateBankDetails
);

module.exports = router;
