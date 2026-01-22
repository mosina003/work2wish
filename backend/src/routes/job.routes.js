const express = require('express');
const router = express.Router();
const jobController = require('../controllers/job.controller');
const { authenticate } = require('../middlewares/auth');
const { isEmployer, isEmployee } = require('../middlewares/role');
const { validate } = require('../middlewares/validate');
const {
  createJobValidation,
  updateJobValidation,
  getJobValidation,
  deleteJobValidation,
  publishJobValidation,
  closeJobValidation,
  searchJobsValidation,
  getMyJobsValidation,
  getNearbyJobsValidation
} = require('../validators/job.validator');

/**
 * Job Routes
 * Base: /api/jobs
 */

// Public routes
router.get(
  '/search',
  searchJobsValidation,
  validate,
  jobController.searchJobs
);

router.get(
  '/nearby',
  getNearbyJobsValidation,
  validate,
  jobController.getNearbyJobs
);

router.get(
  '/:jobId',
  getJobValidation,
  validate,
  jobController.getJob
);

// Employee routes
router.get(
  '/employee/matches',
  authenticate,
  isEmployee,
  jobController.getMatchedJobs
);

// Employer routes
router.post(
  '/',
  authenticate,
  isEmployer,
  createJobValidation,
  validate,
  jobController.createJob
);

router.put(
  '/:jobId',
  authenticate,
  isEmployer,
  updateJobValidation,
  validate,
  jobController.updateJob
);

router.delete(
  '/:jobId',
  authenticate,
  isEmployer,
  deleteJobValidation,
  validate,
  jobController.deleteJob
);

router.post(
  '/:jobId/publish',
  authenticate,
  isEmployer,
  publishJobValidation,
  validate,
  jobController.publishJob
);

router.post(
  '/:jobId/close',
  authenticate,
  isEmployer,
  closeJobValidation,
  validate,
  jobController.closeJob
);

router.get(
  '/employer/my-jobs',
  authenticate,
  isEmployer,
  getMyJobsValidation,
  validate,
  jobController.getMyJobs
);

module.exports = router;
