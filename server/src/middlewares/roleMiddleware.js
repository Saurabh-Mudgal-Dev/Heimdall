const ApiError = require('../utils/ApiError');

const authorize = (...allowedRoles) => (req, res, next) => {
  if (!req.user) {
    return next(new ApiError(401, 'Authentication required'));
  }

  if (!allowedRoles.includes(req.user.role)) {
    return next(
      new ApiError(403, `Access denied. Required roles: [${allowedRoles.join(', ')}]`)
    );
  }

  return next();
};

module.exports = authorize;
