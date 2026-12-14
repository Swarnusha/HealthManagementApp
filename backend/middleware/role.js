const authorizeRole = (role) => (req, res, next) => {
  if (req.user.role !== role) {
    return res.status(403).json({ msg: `Access denied for role: ${req.user.role}` });
  }
  next();
};

module.exports = authorizeRole;
