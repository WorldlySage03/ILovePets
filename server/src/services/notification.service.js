import { User } from '../models/User.js';
import { Notification } from '../models/Notification.js';

let messaging;
let messagingAvailable = false;

let initMessagingPromise = null;

/**
 * Initialize FCM messaging. Call this after Firebase Admin is initialized.
 * Returns true if messaging is available, false otherwise.
 */
export async function initMessaging() {
  if (messagingAvailable) return true;
  if (!initMessagingPromise) {
    initMessagingPromise = import('firebase-admin/messaging')
      .then(({ getMessaging }) => {
        messaging = getMessaging();
        messagingAvailable = true;
        console.log('[notification.service] FCM messaging initialized');
        return true;
      })
      .catch((error) => {
        initMessagingPromise = null;
        console.warn('[notification.service] FCM not available:', error.message);
        return false;
      });
  }
  return initMessagingPromise;
}

/**
 * Save an in-app notification record (bell dropdown + /notifications page).
 */
export async function saveNotification({
  userId,
  type,
  title,
  body,
  link,
}) {
  try {
    await Notification.create({ userId, type, title, body, link });
  } catch (error) {
    console.error('[notification.service] saveNotification error:', error.message);
  }
}

/**
 * Notify a single user (push + in-app). Fire and forget.
 */
export async function notifyUser({ userId, type, title, body, link }) {
  const user = await User.findById(userId).select('fcmTokens notificationPrefs').lean();
  if (!user) return;

  // In-app notification (always saved)
  await saveNotification({ userId, type, title, body, link });

  // Push notification (fire and forget, never block the main request)
  if (!messagingAvailable || !messaging || !user.fcmTokens?.length) return;

  const tokens = user.fcmTokens.map((t) => t.token);
  try {
    const response = await messaging.sendEachForMulticast({
      tokens,
      notification: { title, body },
      data: { type, link: link || '' },
    });

    // Clean up invalid tokens
    const toRemove = [];
    response.responses.forEach((resp, idx) => {
      if (!resp.success && resp.error?.code === 'messaging/registration-token-not-registered') {
        toRemove.push(tokens[idx]);
      }
    });
    if (toRemove.length > 0) {
      await User.updateOne(
        { _id: userId },
        { $pull: { fcmTokens: { token: { $in: toRemove } } } }
      );
    }
  } catch (error) {
    console.error('[notification.service] notifyUser push error:', error.message);
  }
}

/**
 * Notify users near a location (within their own notification radius).
 * Query with max radius, then filter per-user radius in code.
 */
export async function notifyNearby({ coordinates, radiusMeters, payload, excludeUserId }) {
  try {
    const maxRadiusKm = Math.max(
      radiusMeters / 1000,
      ...(await User.distinct('notificationRadiusKm'))
    );

    const users = await User.find({
      _id: { $ne: excludeUserId },
      isActive: true,
      'location.coordinates': {
        $geoWithin: {
          $centerSphere: [
            [coordinates[0], coordinates[1]],
            maxRadiusKm / 6378.1,
          ],
        },
      },
    }).select('fcmTokens notificationPrefs notificationRadiusKm location _id');

    const { distanceKm } = await import('../utils/geo.js');

    const notifyPromises = users.map((user) => {
      if (!user.location?.coordinates) return Promise.resolve();
      const distKm = distanceKm(
        { lat: coordinates[1], lng: coordinates[0] },
        { lat: user.location.coordinates[1], lng: user.location.coordinates[0] }
      );
      if (distKm == null || distKm > (user.notificationRadiusKm || 3)) return Promise.resolve();
      if (
        payload.type === 'nearbyRescue' &&
        user.notificationPrefs?.nearbyRescue === false
      ) {
        return Promise.resolve();
      }
      return notifyUser({
        userId: user._id,
        ...payload,
      });
    });

    await Promise.all(notifyPromises);
  } catch (error) {
    console.error('[notification.service] notifyNearby error:', error.message);
  }
}
