/**
 * Models Index
 * Central export point for all Mongoose models
 * Makes importing models easier throughout the application
 */

const User = require('./User');
const EmployeeProfile = require('./EmployeeProfile');
const EmployerProfile = require('./EmployerProfile');
const Job = require('./Job');
const Application = require('./Application');
const Contract = require('./Contract');
const WorkLog = require('./WorkLog');
const Payment = require('./Payment');
const Review = require('./Review');
const Notification = require('./Notification');
const Message = require('./Message');

module.exports = {
  User,
  EmployeeProfile,
  EmployerProfile,
  Job,
  Application,
  Contract,
  WorkLog,
  Payment,
  Review,
  Notification,
  Message
};
