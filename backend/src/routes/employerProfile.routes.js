const express = require('express');
const router = express.Router();
const employerProfileController = require('../controllers/employerProfile.controller');
const { authenticate } = require('../middlewares/auth');
const { isEmployer } = require('../middlewares/role');
const { validate } = require('../middlewares/validate');
const {
  updateProfileValidation,
  uploadDocumentValidation,
  searchEmployersValidation,
  getUserProfileValidation
} = require('../validators/employerProfile.validator');

/**
 * Employer Profile Routes
 * Base: /api/profile/employer
 */

// Protected routes (Employer only) - Must come before /:userId to avoid conflicts
router.get(
  '/me',
  authenticate,
  isEmployer,
  employerProfileController.getMyProfile
);

router.get(
  '/dashboard',
  authenticate,
  isEmployer,
  employerProfileController.getDashboard
);

// Public routes
router.get(
  '/search',
  searchEmployersValidation,
  validate,
  employerProfileController.searchEmployers
);

router.get(
  '/:userId',
  getUserProfileValidation,
  validate,
  employerProfileController.getEmployerProfile
);

// Protected routes (Employer only)
router.put(
  '/',
  authenticate,
  isEmployer,
  updateProfileValidation,
  validate,
  employerProfileController.updateProfile
);

router.post(
  '/documents',
  authenticate,
  isEmployer,
  uploadDocumentValidation,
  validate,
  employerProfileController.uploadDocument
);

module.exports = router;
