/**
 * Role-Based Authorization Middleware
 * Checks if authenticated user has required role
 */

/**
 * Check if user is an Employee
 */
const isEmployee = (req, res, next) => {
  if (req.userType !== 'employee') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Employee role required.'
    });
  }
  next();
};

/**
 * Check if user is an Employer
 */
const isEmployer = (req, res, next) => {
  if (req.userType !== 'employer') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Employer role required.'
    });
  }
  next();
};

/**
 * Check if user has any of the allowed roles
 * @param {Array} roles - Array of allowed roles
 */
const hasRole = (roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.userType)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required role: ${roles.join(' or ')}`
      });
    }
    next();
  };
};

/**
 * Check if user owns the resource
 * Used for updating own profile, etc.
 */
const isOwner = (userIdField = 'userId') => {
  return (req, res, next) => {
    const resourceUserId = req.params[userIdField] || req.body[userIdField];
    
    if (resourceUserId && resourceUserId.toString() !== req.userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only access your own resources.'
      });
    }
    next();
  };
};

module.exports = {
  isEmployee,
  isEmployer,
  hasRole,
  isOwner
};
