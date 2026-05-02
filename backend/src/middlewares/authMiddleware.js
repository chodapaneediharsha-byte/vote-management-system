const jwt = require('jsonwebtoken');
const User = require('../models/User'); // Assuming User model path

/**
 * Middleware to protect routes and ensure user is authenticated.
 */
const protect = async (req, res, next) => {
  let token;

  // Check for token in Authorization header (Bearer token)
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      // Extract token
      token = req.headers.authorization.split(' ')[1];

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Fetch user from DB, excluding the password
      req.user = await User.findById(decoded.id).select('-password');

      if (!req.user) {
        return res.status(401).json({ success: false, message: 'User not found' });
      }

      next();
    } catch (error) {
      console.error('Token verification failed:', error.message);
      return res.status(401).json({ success: false, message: 'Not authorized, token failed' });
    }
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized, no token provided' });
  }
};

/**
 * Factory middleware for Role-Based Access Control (RBAC).
 * @param {...string} roles - Allowed roles (e.g., 'Admin', 'Voter')
 */
const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    // req.user is set by the `protect` middleware
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'User not authenticated' });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        success: false, 
        message: `User role '${req.user.role}' is not authorized to access this route` 
      });
    }
    
    // For voter verification pipeline: Check if user is active (not pending)
    if (req.user.role === 'Voter' && req.user.status !== 'Active') {
      return res.status(403).json({
        success: false,
        message: `Account is ${req.user.status}. You must be an 'Active' voter to perform this action.`
      });
    }

    next();
  };
};

module.exports = {
  protect,
  authorizeRoles,
};
