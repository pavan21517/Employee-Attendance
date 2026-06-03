// Role authorization middleware
// Supports roles: 'employee', 'admin', 'superadmin'
// 'superadmin' can always access admin-level routes
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      res.status(401);
      return res.json({ message: 'Not authorized, login required' });
    }

    // superadmin always passes
    if (req.user.role === 'superadmin') return next();

    if (!roles.includes(req.user.role)) {
      res.status(403);
      return res.json({
        message: `Forbidden: User role '${req.user.role}' is not authorized to access this resource`,
      });
    }

    next();
  };
};

// Middleware to restrict admin to their own department
export const departmentGuard = (req, res, next) => {
  if (!req.user) {
    res.status(401);
    return res.json({ message: 'Not authorized' });
  }
  // superadmin bypasses department guard
  if (req.user.role === 'superadmin') return next();
  // Store department filter for controllers to use
  req.departmentFilter = req.user.department;
  next();
};
