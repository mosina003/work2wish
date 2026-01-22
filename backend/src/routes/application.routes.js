const express = require('express');
const router = express.Router();
const applicationController = require('../controllers/application.controller');
const { authenticate } = require('../middlewares/auth');
const { isEmployee, isEmployer } = require('../middlewares/role');
const { validate } = require('../middlewares/validate');
const {
  applyToJobValidation,
  getApplicationValidation,
  updateApplicationStatusValidation,
  withdrawApplicationValidation,
  getMyApplicationsValidation,
  getJobApplicationsValidation,
  scheduleInterviewValidation
} = require('../validators/application.validator');

/**
 * Application Routes
 * Base: /api/applications
 */

// Employee routes
router.post(
  '/',
  authenticate,
  isEmployee,
  applyToJobValidation,
  validate,
  applicationController.applyToJob
);

router.delete(
  '/:applicationId',
  authenticate,
  isEmployee,
  withdrawApplicationValidation,
  validate,
  applicationController.withdrawApplication
);

router.get(
  '/employee/my-applications',
  authenticate,
  isEmployee,
  getMyApplicationsValidation,
  validate,
  applicationController.getMyApplications
);

// Employer routes
router.get(
  '/job/:jobId',
  authenticate,
  isEmployer,
  getJobApplicationsValidation,
  validate,
  applicationController.getJobApplications
);

router.put(
  '/:applicationId/status',
  authenticate,
  isEmployer,
  updateApplicationStatusValidation,
  validate,
  applicationController.updateApplicationStatus
);

router.post(
  '/:applicationId/interview',
  authenticate,
  isEmployer,
  scheduleInterviewValidation,
  validate,
  applicationController.scheduleInterview
);

// Shared routes (Employee or Employer)
router.get(
  '/:applicationId',
  authenticate,
  getApplicationValidation,
  validate,
  applicationController.getApplication
);

module.exports = router;
