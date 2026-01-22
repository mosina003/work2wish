// User Types
const USER_TYPES = {
  EMPLOYEE: 'employee',
  EMPLOYER: 'employer',
  ADMIN: 'admin'
};

// User Status
const USER_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  SUSPENDED: 'suspended',
  DELETED: 'deleted'
};

// Verification Status
const VERIFICATION_STATUS = {
  PENDING: 'pending',
  VERIFIED: 'verified',
  REJECTED: 'rejected'
};

// Job Status
const JOB_STATUS = {
  DRAFT: 'draft',
  ACTIVE: 'active',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  EXPIRED: 'expired'
};

// Job Types
const JOB_TYPES = {
  ONSITE: 'onsite',
  REMOTE: 'remote',
  HYBRID: 'hybrid'
};

// Budget Types
const BUDGET_TYPES = {
  FIXED: 'fixed',
  HOURLY: 'hourly'
};

// Urgency Levels
const URGENCY_LEVELS = {
  IMMEDIATE: 'immediate',
  WITHIN_WEEK: 'within_week',
  FLEXIBLE: 'flexible'
};

// Application Status
const APPLICATION_STATUS = {
  PENDING: 'pending',
  SHORTLISTED: 'shortlisted',
  ACCEPTED: 'accepted',
  REJECTED: 'rejected',
  WITHDRAWN: 'withdrawn'
};

// Contract Status
const CONTRACT_STATUS = {
  ACTIVE: 'active',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  DISPUTED: 'disputed'
};

// Payment Status
const PAYMENT_STATUS = {
  PENDING: 'pending',
  PROCESSING: 'processing',
  COMPLETED: 'completed',
  FAILED: 'failed',
  REFUNDED: 'refunded'
};

// Payment Types
const PAYMENT_TYPES = {
  MILESTONE: 'milestone',
  FULL: 'full',
  ADVANCE: 'advance'
};

// Document Types
const DOCUMENT_TYPES = {
  ID_PROOF: 'id_proof',
  ADDRESS_PROOF: 'address_proof',
  CERTIFICATE: 'certificate',
  LICENSE: 'license',
  COMPANY_REGISTRATION: 'company_registration',
  GST_CERTIFICATE: 'gst_certificate'
};

// Notification Types
const NOTIFICATION_TYPES = {
  JOB_ALERT: 'job_alert',
  APPLICATION: 'application',
  PAYMENT: 'payment',
  MESSAGE: 'message',
  REVIEW: 'review',
  SYSTEM: 'system'
};

// Work Log Status
const WORK_LOG_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  DISPUTED: 'disputed'
};

// Skill Levels
const SKILL_LEVELS = {
  BEGINNER: 'beginner',
  INTERMEDIATE: 'intermediate',
  ADVANCED: 'advanced',
  EXPERT: 'expert'
};

// Industries/Categories
const INDUSTRIES = [
  'Construction & Infrastructure',
  'Manufacturing & Fabrication',
  'Automotive & Auto Components',
  'Electrical & Electronics',
  'Healthcare & Medical Equipment',
  'Food Processing',
  'Textile & Apparel',
  'Logistics & Warehousing',
  'Renewable Energy (Solar & Wind)',
  'Construction Equipment & Heavy Machinery',
  'Plumbing & Sanitation',
  'Painting & Decoration',
  'Carpentry & Woodwork',
  'Welding & Metal Work',
  'HVAC & Refrigeration',
  'Agriculture & Farming',
  'Mining & Quarrying',
  'Waste Management',
  'Security Services',
  'Cleaning & Housekeeping'
];

// Common Skills
const COMMON_SKILLS = [
  'Welding',
  'Carpentry',
  'Plumbing',
  'Electrical Work',
  'Painting',
  'Masonry',
  'HVAC Installation',
  'Machine Operation',
  'Forklift Operation',
  'Quality Control',
  'Assembly Line Work',
  'Warehouse Management',
  'Truck Driving',
  'Equipment Maintenance',
  'Solar Panel Installation',
  'Construction Supervision',
  'Scaffolding',
  'Tiling',
  'Roofing',
  'Fabrication'
];

// File Upload Limits
const FILE_LIMITS = {
  MAX_FILE_SIZE: 5 * 1024 * 1024, // 5MB
  ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'],
  ALLOWED_DOCUMENT_TYPES: ['application/pdf', 'image/jpeg', 'image/png'],
  MAX_IMAGES_PER_UPLOAD: 5
};

// Pagination
const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100
};

// Search Radius (in kilometers)
const SEARCH_RADIUS = {
  DEFAULT: 50,
  MIN: 1,
  MAX: 500
};

// Rating
const RATING = {
  MIN: 1,
  MAX: 5
};

// OTP
const OTP = {
  LENGTH: 6,
  EXPIRY_MINUTES: 10
};

// Platform Fees (percentage)
const PLATFORM_FEE = {
  PERCENTAGE: 10, // 10% platform fee
  MIN_AMOUNT: 10 // Minimum fee amount
};

// HTTP Status Codes
const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503
};

module.exports = {
  USER_TYPES,
  USER_STATUS,
  VERIFICATION_STATUS,
  JOB_STATUS,
  JOB_TYPES,
  BUDGET_TYPES,
  URGENCY_LEVELS,
  APPLICATION_STATUS,
  CONTRACT_STATUS,
  PAYMENT_STATUS,
  PAYMENT_TYPES,
  DOCUMENT_TYPES,
  NOTIFICATION_TYPES,
  WORK_LOG_STATUS,
  SKILL_LEVELS,
  INDUSTRIES,
  COMMON_SKILLS,
  FILE_LIMITS,
  PAGINATION,
  SEARCH_RADIUS,
  RATING,
  OTP,
  PLATFORM_FEE,
  HTTP_STATUS
};
