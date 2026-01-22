const express = require('express');
const router = express.Router();

// Import route modules
const authRoutes = require('./auth.routes');
const employeeProfileRoutes = require('./employeeProfile.routes');
const employerProfileRoutes = require('./employerProfile.routes');
const jobRoutes = require('./job.routes');
const applicationRoutes = require('./application.routes');
const contractRoutes = require('./contract.routes');
const workLogRoutes = require('./workLog.routes');
const paymentRoutes = require('./payment.routes');
const reviewRoutes = require('./review.routes');
const notificationRoutes = require('./notification.routes');
const searchRoutes = require('./search.routes');
const adminRoutes = require('./admin.routes');
const messageRoutes = require('./message.routes');

/**
 * Health Check Route
 */
router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV
  });
});

/**
 * API Version Info
 */
router.get('/info', (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      name: 'Work2Wish API',
      version: '1.0.0',
      description: 'Blue Collar Freelancing Platform API',
      apiVersion: 'v1'
    }
  });
});

// Mount routes
router.use('/auth', authRoutes);
router.use('/profile/employee', employeeProfileRoutes);
router.use('/profile/employer', employerProfileRoutes);
router.use('/jobs', jobRoutes);
router.use('/applications', applicationRoutes);
router.use('/contracts', contractRoutes);
router.use('/worklogs', workLogRoutes);
router.use('/payments', paymentRoutes);
router.use('/reviews', reviewRoutes);
router.use('/notifications', notificationRoutes);
router.use('/search', searchRoutes);
router.use('/admin', adminRoutes);
router.use('/messages', messageRoutes);

module.exports = router;
