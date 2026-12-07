import { getFirebaseAuth } from '../config/firebaseAdmin.js';

/**
 * Verify Firebase ID token on protected routes.
 * Sets req.firebaseUser (uid, email, role claim) and fetches the MongoDB user
 * so the backend is the authority for role and ownership.
 */
export async function verifyToken(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: missing or invalid Authorization header',
      });
    }

    const idToken = authHeader.split(' ')[1];
    const auth = getFirebaseAuth();
    const decoded = await auth.verifyIdToken(idToken);

    req.firebaseUser = {
      uid: decoded.uid,
      email: decoded.email,
      role: decoded.role,
      email_verified: Boolean(decoded.email_verified),
    };

    next();
  } catch (error) {
    console.error('[verifyToken] Error:', error.message);
    return res.status(401).json({
      success: false,
      message: 'Unauthorized: invalid or expired token',
    });
  }
}

/**
 * Attach Firebase + MongoDB user if an Authorization header is present,
 * without blocking unauthenticated visitors on public routes.
 */
export async function optionalAuth(req, _res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next();
    }

    const idToken = authHeader.split(' ')[1];
    const auth = getFirebaseAuth();
    const decoded = await auth.verifyIdToken(idToken);

    req.firebaseUser = {
      uid: decoded.uid,
      email: decoded.email,
      role: decoded.role,
      email_verified: Boolean(decoded.email_verified),
    };

    const { User } = await import('../models/User.js');
    const user = await User.findOne({ firebaseUid: decoded.uid }).lean();
    if (user) {
      req.mongoUser = {
        id: user._id,
        firebaseUid: user.firebaseUid,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        avatarUrl: user.avatarUrl,
        shelterProfile: user.shelterProfile,
        location: user.location,
        notificationRadiusKm: user.notificationRadiusKm,
        notificationPrefs: user.notificationPrefs,
        isActive: user.isActive,
      };
    }
  } catch {
    // Invalid or expired optional token: treat as anonymous on public routes
  }
  next();
}

/**
 * Load the MongoDB user record after token verification.
 * The backend trusts MongoDB (synced with Firebase custom claim), not the client.
 */
export async function loadMongoUser(req, res, next) {
  try {
    const { User } = await import('../models/User.js');
    const user = await User.findOne({ firebaseUid: req.firebaseUser.uid }).lean();
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found. Please sync your account.',
      });
    }

    req.mongoUser = {
      id: user._id,
      firebaseUid: user.firebaseUid,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      avatarUrl: user.avatarUrl,
      shelterProfile: user.shelterProfile,
      location: user.location,
      notificationRadiusKm: user.notificationRadiusKm,
      notificationPrefs: user.notificationPrefs,
      isActive: user.isActive,
    };

    next();
  } catch (error) {
    console.error('[loadMongoUser] Error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Server error loading user',
    });
  }
}

export function requireActiveUser(req, res, next) {
  if (!req.mongoUser || !req.mongoUser.isActive) {
    return res.status(403).json({
      success: false,
      message: 'Account is inactive or suspended.',
    });
  }
  next();
}

export function requireEmailVerified(req, res, next) {
  if (!req.firebaseUser.email_verified) {
    return res.status(403).json({
      success: false,
        message: 'Please verify your email before performing this action.',
    });
  }
  next();
}
