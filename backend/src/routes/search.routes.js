const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middlewares/auth');
const { searchLimiter } = require('../middlewares/rateLimiter');
const {
  searchJobs,
  searchEmployees,
  searchEmployers,
  getJobRecommendations,
  getEmployeeRecommendations,
  getSimilarJobs,
  saveSearch,
  getSavedSearches,
  deleteSavedSearch
} = require('../controllers/search.controller');
const {
  searchJobsValidation,
  searchEmployeesValidation,
  searchEmployersValidation,
  getEmployeeRecommendationsValidation,
  getSimilarJobsValidation,
  saveSearchValidation,
  deleteSavedSearchValidation
} = require('../validators/search.validator');

// Public search routes (with rate limiting)
router.get('/jobs', searchLimiter, searchJobsValidation, searchJobs);
router.get('/employers', searchLimiter, searchEmployersValidation, searchEmployers);
router.get('/similar/jobs/:jobId', searchLimiter, getSimilarJobsValidation, getSimilarJobs);

// Private search routes (require authentication)
router.get('/employees', authenticate, authorize('employer'), searchEmployeesValidation, searchEmployees);

// Recommendations
router.get('/recommendations/jobs', authenticate, authorize('employee'), getJobRecommendations);
router.get('/recommendations/employees/:jobId', authenticate, authorize('employer'), getEmployeeRecommendationsValidation, getEmployeeRecommendations);

// Saved searches
router.get('/saved', authenticate, getSavedSearches);
router.post('/saved', authenticate, saveSearchValidation, saveSearch);
router.delete('/saved/:searchId', authenticate, deleteSavedSearchValidation, deleteSavedSearch);

module.exports = router;
