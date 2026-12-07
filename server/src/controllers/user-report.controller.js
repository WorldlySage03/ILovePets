import { Conversation } from '../models/Conversation.js';
import { Pet } from '../models/Pet.js';
import { User } from '../models/User.js';
import { UserReport } from '../models/UserReport.js';
import { notifyUser } from '../services/notification.service.js';

const REPORT_POPULATE = [
  { path: 'reporterId', select: 'name email role' },
  { path: 'reportedUserId', select: 'name email phone role isActive' },
  { path: 'petId', select: 'title listingType status isHidden' },
  { path: 'conversationId', select: 'lastMessageText lastMessageAt' },
  { path: 'reviewedBy', select: 'name' },
];

export async function createUserReport(req, res) {
  try {
    const reporterId = req.mongoUser.id;
    const {
      reportedUserId,
      context,
      petId,
      conversationId,
      reason,
      description,
      evidencePhotos,
    } = req.body;

    if (String(reportedUserId) === String(reporterId)) {
      return res.status(400).json({
        success: false,
        message: 'You cannot report your own account.',
      });
    }

    const reportedUser = await User.findById(reportedUserId)
      .select('name role isActive')
      .lean();
    if (!reportedUser) {
      return res.status(404).json({
        success: false,
        message: 'Reported user not found.',
      });
    }

    let resolvedPetId = petId;
    if (conversationId) {
      const conv = await Conversation.findById(conversationId).lean();
      if (!conv) {
        return res.status(404).json({
          success: false,
          message: 'Conversation not found.',
        });
      }
      const isMember =
        String(conv.buyerId) === String(reporterId) ||
        String(conv.sellerId) === String(reporterId);
      if (!isMember) {
        return res.status(403).json({
          success: false,
          message: 'You can only report conversations you participate in.',
        });
      }
      if (!resolvedPetId && conv.petId) {
        resolvedPetId = conv.petId;
      }
    }

    if (resolvedPetId) {
      const petExists = await Pet.exists({ _id: resolvedPetId });
      if (!petExists) resolvedPetId = undefined;
    }

    const report = await UserReport.create({
      reporterId,
      reportedUserId,
      context,
      petId: resolvedPetId,
      conversationId,
      reason,
      description,
      evidencePhotos: evidencePhotos ?? [],
    });

    // Notify all active admins (fire and forget)
    User.find({ role: 'admin', isActive: true })
      .select('_id')
      .lean()
      .then((admins) =>
        Promise.all(
          admins.map((admin) =>
            notifyUser({
              userId: admin._id,
              type: 'userReport',
              title: `New ${context} report against ${reportedUser.name}`,
              body: `${req.mongoUser.name} reported ${reportedUser.name} (${reason.replace('-', ' ')})`,
              link: '/admin/user-reports',
            }).catch(() => {})
          )
        )
      )
      .catch(() => {});

    return res.status(201).json({
      success: true,
      data: report,
      message: 'Report submitted. An admin will review it.',
    });
  } catch (error) {
    console.error('[user-report.controller] createUserReport error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to submit report',
    });
  }
}

export async function listMyUserReports(req, res) {
  try {
    const reports = await UserReport.find({ reporterId: req.mongoUser.id })
      .populate('reportedUserId', 'name role')
      .populate('petId', 'title')
      .sort({ createdAt: -1 })
      .lean();

    return res.json({ success: true, data: reports });
  } catch (error) {
    console.error('[user-report.controller] listMyUserReports error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to load your reports',
    });
  }
}

export async function listAdminUserReports(req, res) {
  try {
    const { status, context } = req.query;
    const match = {};
    if (status) match.status = status;
    if (context) match.context = context;

    const reports = await UserReport.find(match)
      .populate(REPORT_POPULATE)
      .sort({ createdAt: -1 })
      .lean();

    return res.json({ success: true, data: reports });
  } catch (error) {
    console.error('[user-report.controller] listAdminUserReports error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to load user reports',
    });
  }
}

export async function updateAdminUserReport(req, res) {
  try {
    const { status, adminNote } = req.body;
    const report = await UserReport.findByIdAndUpdate(
      req.params.id,
      {
        status,
        ...(adminNote !== undefined && { adminNote }),
        reviewedBy: req.mongoUser.id,
        reviewedAt: new Date(),
      },
      { new: true }
    )
      .populate(REPORT_POPULATE)
      .lean();

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found',
      });
    }

    return res.json({
      success: true,
      data: report,
      message: `Report marked as ${status}`,
    });
  } catch (error) {
    console.error('[user-report.controller] updateAdminUserReport error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to update report',
    });
  }
}
