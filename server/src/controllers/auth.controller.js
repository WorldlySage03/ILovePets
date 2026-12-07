import crypto from 'node:crypto';
import { User } from '../models/User.js';
import { getFirebaseAuth } from '../config/firebaseAdmin.js';
import { env } from '../config/env.js';

function formatUserResponse(user) {
  return {
    id: user._id,
    firebaseUid: user.firebaseUid,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone || '',
    avatarUrl: user.avatarUrl || '',
    shelterProfile: user.shelterProfile,
    location: user.location?.coordinates?.length === 2 ? user.location : null,
    notificationRadiusKm: user.notificationRadiusKm ?? 3,
    notificationPrefs: user.notificationPrefs,
    isActive: user.isActive !== false,
  };
}

/**
 * After Firebase signup/login, create or sync the MongoDB user record.
 * Role is limited to buyer/seller on create — admin can never be self-selected.
 * Looks up by firebaseUid first, then falls back to email so seeded accounts link cleanly.
 */
export async function syncUser(req, res) {
  try {
    const firebaseUid = req.firebaseUser?.uid || req.body.firebaseUid;
    const email = (req.firebaseUser?.email || req.body.email || '').trim().toLowerCase();
    const tokenEmailVerified = Boolean(req.firebaseUser?.email_verified);
    const { name, role, phone, avatarUrl, portal, intent } = req.body;

    console.log('[auth.controller] syncUser request:', {
      firebaseUid,
      email,
      requestedRole: role,
      portal,
      db: User.db?.name,
    });

    if (!firebaseUid || !email) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: firebaseUid and email',
      });
    }

    let user = await User.findOne({ firebaseUid });
    if (!user) {
      user = await User.findOne({ email });
    }

    if (user) {
      if (portal === 'public' && user.role === 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Admin accounts must sign in from the admin login URL.',
        });
      }
      if (portal === 'admin' && user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Only admin accounts can sign in here.',
        });
      }
      if (user.firebaseUid !== firebaseUid) {
        user.firebaseUid = firebaseUid;
      }
      user.email = email;
      if (name && name.trim()) {
        user.name = name.trim();
      }
      if (phone && phone.trim()) {
        user.phone = phone.trim();
      }
      if (!user.avatarUrl && avatarUrl && avatarUrl.trim()) {
        user.avatarUrl = avatarUrl.trim();
      }
      if (tokenEmailVerified && user.emailVerified !== true) {
        user.emailVerified = true;
      }
      if (
        user.location &&
        (!Array.isArray(user.location.coordinates) || user.location.coordinates.length !== 2)
      ) {
        user.location = undefined;
      }
      await user.save();
    } else {
      if (portal === 'admin') {
        return res.status(403).json({
          success: false,
          message: 'No admin account found for this email.',
        });
      }
      const fallbackName = name?.trim() || email.split('@')[0];
      if (!role || intent === 'login') {
        return res.json({
          success: true,
          needsRoleSelection: true,
          data: {
            email,
            name: fallbackName,
            avatarUrl: avatarUrl?.trim() || '',
          },
          message: 'Please select whether you want an Adopter/Buyer or Seller/Shelter account.',
        });
      }
      const requestedRole = role === 'seller' ? 'seller' : 'buyer';
      user = await User.create({
        firebaseUid,
        email,
        name: fallbackName,
        role: requestedRole,
        phone: phone?.trim() || '',
        avatarUrl: avatarUrl?.trim() || '',
        emailVerified: tokenEmailVerified,
      });
    }

    if (user.isActive === false) {
      return res.status(403).json({
        success: false,
        message: 'Account is inactive or suspended.',
      });
    }

    if (user.role !== 'admin' && user.emailVerified === false && !tokenEmailVerified) {
      return res.json({
        success: true,
        needsEmailVerification: true,
        data: {
          email: user.email,
          name: user.name,
          role: user.role,
        },
        message: 'Please verify your email address using the link sent to your inbox.',
      });
    }

    // Keep Firebase custom claim in sync with the authoritative MongoDB role.
    try {
      const auth = getFirebaseAuth();
      if (req.firebaseUser?.role !== user.role) {
        await auth.setCustomUserClaims(firebaseUid, { role: user.role });
      }
    } catch (claimError) {
      console.warn('[auth.controller] Could not set custom claim:', claimError.message);
    }

    console.log('[auth.controller] syncUser saved:', {
      id: user._id.toString(),
      email: user.email,
      role: user.role,
      db: User.db?.name,
      collection: User.collection?.name,
    });

    return res.json({
      success: true,
      data: formatUserResponse(user),
      message: 'Account synced',
    });
  } catch (error) {
    console.error('[auth.controller] syncUser error:', error);
    return res.status(500).json({
      success: false,
      message:
        process.env.NODE_ENV === 'production'
          ? 'Failed to sync account'
          : `Failed to sync account: ${error.message}`,
    });
  }
}

function isValidAdminSecret(provided = '') {
  const expected = env.ADMIN_SETUP_SECRET;
  if (!expected) return false;
  const a = Buffer.from(String(provided));
  const b = Buffer.from(String(expected));
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

/**
 * Hidden admin registration endpoint (/api/auth/admin/register).
 * Requires a valid Firebase ID token and the server's ADMIN_SETUP_SECRET.
 */
export async function registerAdmin(req, res) {
  try {
    if (!env.ADMIN_SETUP_SECRET) {
      return res.status(503).json({
        success: false,
        message: 'Admin registration is disabled on the server.',
      });
    }

    const { name, phone, adminSecret } = req.body;
    if (!isValidAdminSecret(adminSecret)) {
      return res.status(403).json({
        success: false,
        message: 'Invalid admin setup key.',
      });
    }

    const firebaseUid = req.firebaseUser?.uid;
    const email = (req.firebaseUser?.email || '').trim().toLowerCase();
    if (!firebaseUid || !email) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: invalid Firebase token',
      });
    }

    let user = await User.findOne({ firebaseUid });
    if (!user) {
      user = await User.findOne({ email });
    }

    if (user) {
      user.firebaseUid = firebaseUid;
      user.email = email;
      user.name = name.trim();
      if (phone?.trim()) user.phone = phone.trim();
      user.role = 'admin';
      user.isActive = true;
      if (
        user.location &&
        (!Array.isArray(user.location.coordinates) || user.location.coordinates.length !== 2)
      ) {
        user.location = undefined;
      }
      await user.save();
    } else {
      user = await User.create({
        firebaseUid,
        email,
        name: name.trim(),
        phone: phone?.trim() || '',
        role: 'admin',
        isActive: true,
      });
    }

    try {
      const auth = getFirebaseAuth();
      await auth.setCustomUserClaims(firebaseUid, { role: 'admin' });
    } catch (claimError) {
      console.warn('[auth.controller] Could not set admin custom claim:', claimError.message);
    }

    console.log('[auth.controller] registerAdmin saved:', {
      id: user._id.toString(),
      email: user.email,
      role: user.role,
    });

    return res.status(201).json({
      success: true,
      data: formatUserResponse(user),
      message: 'Admin account created',
    });
  } catch (error) {
    console.error('[auth.controller] registerAdmin error:', error);
    return res.status(500).json({
      success: false,
      message:
        process.env.NODE_ENV === 'production'
          ? 'Failed to register admin'
          : `Failed to register admin: ${error.message}`,
    });
  }
}

export async function getMe(req, res) {
  try {
    return res.json({
      success: true,
      data: {
        ...req.mongoUser,
        location:
          req.mongoUser.location?.coordinates?.length === 2 ? req.mongoUser.location : null,
      },
    });
  } catch (error) {
    console.error('[auth.controller] getMe error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to get profile',
    });
  }
}

export async function updateMe(req, res) {
  try {
    const updates = { ...req.body };

    // Never allow role or identity fields to change via this endpoint
    delete updates.role;
    delete updates.firebaseUid;
    delete updates.email;

    const updateOp = {};
    if (updates.location === null) {
      delete updates.location;
      updateOp.$unset = { location: 1 };
    }
    if (Object.keys(updates).length > 0) {
      updateOp.$set = updates;
    }

    const user = await User.findByIdAndUpdate(req.mongoUser.id, updateOp, {
      new: true,
    }).select('-fcmTokens');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    return res.json({
      success: true,
      data: formatUserResponse(user),
      message: 'Profile updated',
    });
  } catch (error) {
    console.error('[auth.controller] updateMe error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to update profile',
    });
  }
}

export async function deleteFcmToken(req, res) {
  try {
    const { token } = req.body || {};
    if (token) {
      await User.findByIdAndUpdate(req.mongoUser.id, {
        $pull: { fcmTokens: { token } },
      });
    }
    return res.json({ success: true, message: 'FCM token removed' });
  } catch (error) {
    console.error('[auth.controller] deleteFcmToken error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to remove token',
    });
  }
}
