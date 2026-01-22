/**
 * XSS (Cross-Site Scripting) Protection Middleware
 * Sanitizes user input to prevent XSS attacks
 * 
 * Note: Using simple regex-based sanitization instead of deprecated xss-clean
 */

/**
 * Sanitize a string value by escaping HTML characters
 */
const sanitizeString = (str) => {
  if (typeof str !== 'string') return str;
  
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
};

/**
 * Sanitize a value (string, object, or array) recursively
 */
const sanitizeValue = (value) => {
  if (typeof value === 'string') {
    return sanitizeString(value);
  }
  
  if (Array.isArray(value)) {
    return value.map(item => sanitizeValue(item));
  }
  
  if (value !== null && typeof value === 'object') {
    const sanitized = {};
    for (const key in value) {
      if (value.hasOwnProperty(key)) {
        sanitized[key] = sanitizeValue(value[key]);
      }
    }
    return sanitized;
  }
  
  return value;
};

/**
 * XSS Protection Middleware
 * Sanitizes req.body, req.query, and req.params
 */
const xssProtection = (req, res, next) => {
  try {
    // Skip sanitization for webhook routes (need raw body)
    if (req.path.includes('/webhook')) {
      return next();
    }
    
    if (req.body && Object.keys(req.body).length > 0) {
      req.body = sanitizeValue(req.body);
    }
    
    if (req.query && Object.keys(req.query).length > 0) {
      req.query = sanitizeValue(req.query);
    }
    
    if (req.params && Object.keys(req.params).length > 0) {
      req.params = sanitizeValue(req.params);
    }
    
    next();
  } catch (error) {
    console.error('XSS sanitization error:', error);
    next(error);
  }
};

module.exports = xssProtection;
