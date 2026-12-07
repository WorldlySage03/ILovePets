import { User } from '../models/User.js';
import { Notification } from '../models/Notification.js';
import { initMessaging } from '../services/notification.service.js';

export async function registerFcmToken(req, res) {
  try {
    const { token, device } = req.body;

    await User.findByIdAndUpdate(req.mongoUser.id, {
      $addToSet: {
        fcmTokens: { token, device: device || 'web', createdAt: new Date() },
      },
    });

    initMessaging();

    return res.json({ success: true, message: 'FCM token registered' });
  } catch (error) {
    console.error('[notification.controller] registerFcmToken error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to register token',
    });
  }
}

export async function listNotifications(req, res) {
  try {
    const notifications = await Notification.find({
      userId: req.mongoUser.id,
    }).sort({ createdAt: -1 }).limit(50).lean();

    return res.json({ success: true, data: notifications });
  } catch (error) {
    console.error('[notification.controller] listNotifications error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to load notifications',
    });
  }
}

export async function markNotificationRead(req, res) {
  try {
    await Notification.findOneAndUpdate(
      { _id: req.params.id, userId: req.mongoUser.id },
      { isRead: true }
    );
    return res.json({ success: true, message: 'Marked as read' });
  } catch (error) {
    console.error('[notification.controller] markNotificationRead error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to mark as read',
    });
  }
}

export async function markAllRead(req, res) {
  try {
    await Notification.updateMany(
      { userId: req.mongoUser.id, isRead: false },
      { isRead: true }
    );
    return res.json({ success: true, message: 'All marked as read' });
  } catch (error) {
    console.error('[notification.controller] markAllRead error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to mark all as read',
    });
  }
}
