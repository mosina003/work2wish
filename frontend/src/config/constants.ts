export const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api/v1';
export const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000';
export const RAZORPAY_KEY = process.env.REACT_APP_RAZORPAY_KEY || '';

export const TOKEN_KEY = 'work2wish_token';
export const REFRESH_TOKEN_KEY = 'work2wish_refresh_token';
export const USER_KEY = 'work2wish_user';

export const USER_TYPES = {
  EMPLOYEE: 'employee',
  EMPLOYER: 'employer',
  ADMIN: 'admin'
} as const;

export const JOB_TYPES = {
  FULL_TIME: 'full-time',
  PART_TIME: 'part-time',
  CONTRACT: 'contract',
  TEMPORARY: 'temporary',
  FREELANCE: 'freelance'
} as const;

export const APPLICATION_STATUS = {
  PENDING: 'pending',
  REVIEWED: 'reviewed',
  SHORTLISTED: 'shortlisted',
  ACCEPTED: 'accepted',
  REJECTED: 'rejected',
  WITHDRAWN: 'withdrawn'
} as const;

export const CONTRACT_STATUS = {
  PENDING: 'pending',
  ACTIVE: 'active',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  DISPUTED: 'disputed'
} as const;

export const PAYMENT_STATUS = {
  PENDING: 'pending',
  PROCESSING: 'processing',
  COMPLETED: 'completed',
  FAILED: 'failed',
  REFUNDED: 'refunded'
} as const;

export const NOTIFICATION_TYPES = {
  CONTRACT: 'contract',
  PAYMENT: 'payment',
  APPLICATION: 'application',
  REVIEW: 'review',
  DISPUTE: 'dispute',
  MESSAGE: 'message'
} as const;

export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  REGISTER_EMPLOYEE: '/register/employee',
  REGISTER_EMPLOYER: '/register/employer',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
  VERIFY_EMAIL: '/verify-email',
  DASHBOARD: '/dashboard',
  PROFILE: '/profile',
  JOBS: '/jobs',
  JOB_DETAILS: '/jobs/:id',
  POST_JOB: '/jobs/post',
  MY_JOBS: '/my-jobs',
  APPLICATIONS: '/applications',
  CONTRACTS: '/contracts',
  PAYMENTS: '/payments',
  MESSAGES: '/messages',
  NOTIFICATIONS: '/notifications',
  REVIEWS: '/reviews',
  SEARCH: '/search',
  ADMIN: '/admin'
} as const;
