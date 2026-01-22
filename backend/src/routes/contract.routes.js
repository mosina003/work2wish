const express = require('express');
const router = express.Router();
const contractController = require('../controllers/contract.controller');
const { authenticate, authorize } = require('../middlewares/auth');
const { validate } = require('../middlewares/validate');
const {
  createContractValidation,
  updateContractValidation,
  signContractValidation,
  updateMilestoneValidation,
  terminateContractValidation,
  raiseDisputeValidation,
  resolveDisputeValidation,
  addDocumentValidation,
  getContractValidation,
  getContractsValidation
} = require('../validators/contract.validator');

// All routes require authentication
router.use(authenticate);

/**
 * @route   POST /api/v1/contracts
 * @desc    Create a new contract
 * @access  Private (Employer only)
 */
router.post(
  '/',
  authorize('employer'),
  createContractValidation,
  validate,
  contractController.createContract
);

/**
 * @route   GET /api/v1/contracts/my/contracts
 * @desc    Get all my contracts
 * @access  Private
 */
router.get(
  '/my/contracts',
  getContractsValidation,
  validate,
  contractController.getMyContracts
);

/**
 * @route   GET /api/v1/contracts/statistics
 * @desc    Get contract statistics
 * @access  Private
 */
router.get(
  '/statistics',
  contractController.getStatistics
);

/**
 * @route   GET /api/v1/contracts/:id
 * @desc    Get contract by ID
 * @access  Private (Contract parties only)
 */
router.get(
  '/:id',
  getContractValidation,
  validate,
  contractController.getContract
);

/**
 * @route   PUT /api/v1/contracts/:id
 * @desc    Update contract
 * @access  Private (Contract parties only - limited updates)
 */
router.put(
  '/:id',
  updateContractValidation,
  validate,
  contractController.updateContract
);

/**
 * @route   POST /api/v1/contracts/:id/sign
 * @desc    Sign contract
 * @access  Private (Contract parties only)
 */
router.post(
  '/:id/sign',
  signContractValidation,
  validate,
  contractController.signContract
);

/**
 * @route   PUT /api/v1/contracts/:id/milestones/:milestoneId
 * @desc    Update milestone status
 * @access  Private (Contract parties only)
 */
router.put(
  '/:id/milestones/:milestoneId',
  updateMilestoneValidation,
  validate,
  contractController.updateMilestone
);

/**
 * @route   POST /api/v1/contracts/:id/terminate
 * @desc    Terminate contract
 * @access  Private (Contract parties only)
 */
router.post(
  '/:id/terminate',
  terminateContractValidation,
  validate,
  contractController.terminateContract
);

/**
 * @route   POST /api/v1/contracts/:id/dispute
 * @desc    Raise dispute
 * @access  Private (Contract parties only)
 */
router.post(
  '/:id/dispute',
  raiseDisputeValidation,
  validate,
  contractController.raiseDispute
);

/**
 * @route   POST /api/v1/contracts/:id/dispute/resolve
 * @desc    Resolve dispute
 * @access  Private (Admin only)
 */
router.post(
  '/:id/dispute/resolve',
  authorize('admin'),
  resolveDisputeValidation,
  validate,
  contractController.resolveDispute
);

/**
 * @route   POST /api/v1/contracts/:id/documents
 * @desc    Add document to contract
 * @access  Private (Contract parties only)
 */
router.post(
  '/:id/documents',
  addDocumentValidation,
  validate,
  contractController.addDocument
);

/**
 * @route   POST /api/v1/contracts/:id/complete
 * @desc    Complete contract
 * @access  Private (Employer only)
 */
router.post(
  '/:id/complete',
  authorize('employer'),
  getContractValidation,
  validate,
  contractController.completeContract
);

module.exports = router;
