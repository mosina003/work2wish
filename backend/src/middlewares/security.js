const helmet = require('helmet');
const hpp = require('hpp');
const mongoSanitize = require('express-mongo-sanitize');

/**
 * Security Headers Middleware using Helmet
 * Adds various HTTP headers for security
 */
const securityHeaders = helmet({
  // Content Security Policy
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", 'data:', 'https:'],
      connectSrc: ["'self'"],
      fontSrc: ["'self'"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'none'"]
    }
  },
  // X-DNS-Prefetch-Control
  dnsPrefetchControl: { allow: false },
  // X-Frame-Options
  frameguard: { action: 'deny' },
  // Hide X-Powered-By header
  hidePoweredBy: true,
  // Strict-Transport-Security
  hsts: {
    maxAge: 31536000, // 1 year in seconds
    includeSubDomains: true,
    preload: true
  },
  // X-Download-Options
  ieNoOpen: true,
  // X-Content-Type-Options
  noSniff: true,
  // X-Permitted-Cross-Domain-Policies
  permittedCrossDomainPolicies: { permittedPolicies: 'none' },
  // Referrer-Policy
  referrerPolicy: { policy: 'no-referrer' },
  // X-XSS-Protection
  xssFilter: true
});

/**
 * HTTP Parameter Pollution Protection
 * Protects against HPP attacks
 */
const hppProtection = hpp({
  whitelist: [
    'page',
    'limit',
    'sort',
    'fields',
    'category',
    'skills',
    'location',
    'minSalary',
    'maxSalary',
    'jobType',
    'experienceLevel',
    'rating'
  ]
});

/**
 * MongoDB Injection Protection
 * Sanitizes user input to prevent NoSQL injection
 */
const mongoSanitization = mongoSanitize({
  replaceWith: '_',
  onSanitize: ({ req, key }) => {
    console.warn(`Potential MongoDB injection attempt detected - Key: ${key}, IP: ${req.ip}`);
  }
});

module.exports = {
  securityHeaders,
  hppProtection,
  mongoSanitization
};
