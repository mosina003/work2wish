const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middlewares/auth');
const {
  getDashboard,
  getAllUsers,
  getUserDetails,
  updateUserStatus,
  verifyUser,
  deleteUser,
  getAllDisputes,
  resolveDispute,
  getReports,
  handleReport,
  getAllPayments,
  getRevenueStats,
  verifyEmployer
} = require('../controllers/admin.controller');
const {
  getUsersValidation,
  getUserDetailsValidation,
  updateUserStatusValidation,
  verifyUserValidation,
  deleteUserValidation,
  getDisputesValidation,
  resolveDisputeValidation,
  getReportsValidation,
  handleReportValidation,
  getPaymentsValidation,
  getRevenueStatsValidation,
  verifyEmployerValidation
} = require('../validators/admin.validator');

// All admin routes require authentication and admin role
router.use(authenticate);
router.use(authorize('admin'));

// Dashboard
router.get('/dashboard', getDashboard);

// User Management
router.get('/users', getUsersValidation, getAllUsers);
router.get('/users/:userId', getUserDetailsValidation, getUserDetails);
router.patch('/users/:userId/status', updateUserStatusValidation, updateUserStatus);
router.patch('/users/:userId/verify', verifyUserValidation, verifyUser);
router.delete('/users/:userId', deleteUserValidation, deleteUser);

// Dispute Management
router.get('/disputes', getDisputesValidation, getAllDisputes);
router.post('/disputes/:contractId/resolve', resolveDisputeValidation, resolveDispute);

// Content Moderation
router.get('/reports', getReportsValidation, getReports);
router.post('/reports/:reviewId/action', handleReportValidation, handleReport);

// Payment Management
router.get('/payments', getPaymentsValidation, getAllPayments);
router.get('/revenue', getRevenueStatsValidation, getRevenueStats);

// Employer Verification
router.post('/employers/:employerId/verify', verifyEmployerValidation, verifyEmployer);

module.exports = router;
