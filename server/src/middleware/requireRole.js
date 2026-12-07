/**
 * Role-based access control middleware.
 * Usage: requireRole('admin') or requireRole('seller', 'admin')
 * The backend reads the role from MongoDB (req.mongoUser.role), never from the client.
 */
export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.mongoUser) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: user not loaded',
      });
    }

    if (!allowedRoles.includes(req.mongoUser.role)) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: insufficient role',
      });
    }

    next();
  };
}

export function requireOwnershipOrAdmin(getOwnerId) {
  return (req, res, next) => {
    const ownerId =
      typeof getOwnerId === 'function' ? getOwnerId(req) : req[getOwnerId];

    if (
      req.mongoUser.role === 'admin' ||
      (ownerId && String(ownerId) === String(req.mongoUser.id))
    ) {
      return next();
    }

    return res.status(403).json({
      success: false,
      message: 'Forbidden: you do not own this resource',
    });
  };
}
