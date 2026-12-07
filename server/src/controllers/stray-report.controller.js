import { StrayReport } from '../models/StrayReport.js';
import { User } from '../models/User.js';
import { notifyNearby, notifyUser } from '../services/notification.service.js';

export async function createStrayReport(req, res) {
  try {
    const report = await StrayReport.create({
      ...req.body,
      reporterId: req.mongoUser.id,
    });

    // Notify nearby users (fire and forget, never block)
    if (report.location?.coordinates) {
      notifyNearby({
        coordinates: report.location.coordinates,
        radiusMeters: 3000,
        payload: {
          type: 'nearbyRescue',
          title: 'Stray animal reported nearby',
          body: `${report.animalType} reported ${report.urgency} urgency`,
          link: `/rescue/${report._id}`,
        },
        excludeUserId: req.mongoUser.id,
      }).catch(() => {});
    }

    return res.status(201).json({
      success: true,
      data: report,
      message: 'Stray report submitted',
    });
  } catch (error) {
    console.error('[stray-report.controller] createStrayReport error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to submit report',
    });
  }
}

const REPORT_POPULATE = [
  { path: 'reporterId', select: 'name phone' },
  { path: 'assignedTo', select: 'name' },
  { path: 'statusHistory.changedBy', select: 'name' },
  { path: 'statusRequests.requesterId', select: 'name phone email' },
  { path: 'statusRequests.reviewedBy', select: 'name' },
];

function serializeReport(reportDoc, mongoUser) {
  const report = typeof reportDoc?.toObject === 'function' ? reportDoc.toObject() : reportDoc;
  if (!report) return report;

  const isAdmin = mongoUser?.role === 'admin';
  const currentUserId = mongoUser?.id ? String(mongoUser.id) : null;
  const isOwnerOrAssigned =
    currentUserId &&
    (String(report.reporterId?._id ?? report.reporterId) === currentUserId ||
      String(report.assignedTo?._id ?? report.assignedTo) === currentUserId);

  const rawRequests = Array.isArray(report.statusRequests) ? report.statusRequests : [];
  const visibleRequests = isAdmin
    ? rawRequests
    : currentUserId
      ? rawRequests.filter(
          (sr) => String(sr.requesterId?._id ?? sr.requesterId) === currentUserId
        )
      : [];

  return {
    ...report,
    reporterPhone: isAdmin || isOwnerOrAssigned ? report.reporterPhone : undefined,
    statusRequests: [...visibleRequests].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    ),
  };
}

export async function listStrayReports(req, res) {
  try {
    const { status, urgency, city } = req.query;

    const match = {};
    if (status) match.status = status;
    if (urgency) match.urgency = urgency;
    if (city) match['location.city'] = city;

    const reports = await StrayReport.find(match)
      .populate(REPORT_POPULATE)
      .sort({ createdAt: -1 })
      .lean();

    const sanitized = reports.map((r) => serializeReport(r, req.mongoUser));

    return res.json({
      success: true,
      data: sanitized,
    });
  } catch (error) {
    console.error('[stray-report.controller] listStrayReports error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to load reports',
    });
  }
}

export async function getStrayReport(req, res) {
  try {
    const report = await StrayReport.findById(req.params.id)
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
      data: serializeReport(report, req.mongoUser),
    });
  } catch (error) {
    console.error('[stray-report.controller] getStrayReport error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to load report',
    });
  }
}

export async function listMyStrayReports(req, res) {
  try {
    const reports = await StrayReport.find({
      reporterId: req.mongoUser.id,
    }).sort({ createdAt: -1 }).lean();

    return res.json({
      success: true,
      data: reports,
    });
  } catch (error) {
    console.error('[stray-report.controller] listMyStrayReports error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to load your reports',
    });
  }
}

export async function updateStrayReportStatus(req, res) {
  try {
    const { id } = req.params;
    const { status, note } = req.body;

    const report = await StrayReport.findById(id);
    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found',
      });
    }

    const isAdmin = req.mongoUser.role === 'admin';
    const isAssigned =
      report.assignedTo && String(report.assignedTo) === String(req.mongoUser.id);

    if (!isAdmin && !isAssigned) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: not authorized to update this report',
      });
    }

    report.status = status;
    report.statusHistory.push({
      status,
      changedBy: req.mongoUser.id,
      note: note || '',
      at: new Date(),
    });
    await report.save();
    await report.populate(REPORT_POPULATE);

    // Notify the reporter (fire and forget)
    if (report.reporterId && String(report.reporterId._id ?? report.reporterId) !== String(req.mongoUser.id)) {
      notifyUser({
        userId: report.reporterId._id ?? report.reporterId,
        type: 'reportStatus',
        title: 'Report status updated',
        body: `Your report is now ${status}`,
        link: `/rescue/${report._id}`,
      }).catch(() => {});
    }

    return res.json({
      success: true,
      data: serializeReport(report, req.mongoUser),
      message: `Report status updated to ${status}`,
    });
  } catch (error) {
    console.error('[stray-report.controller] updateStrayReportStatus error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to update report status',
    });
  }
}

export async function submitStatusRequest(req, res) {
  try {
    const { id } = req.params;
    const { requestedStatus, details, proofPhotos } = req.body;

    const report = await StrayReport.findById(id);
    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found',
      });
    }

    if (report.status === 'rescued') {
      return res.status(400).json({
        success: false,
        message: 'This stray animal has already been marked as rescued.',
      });
    }

    const alreadyPending = report.statusRequests.some(
      (sr) =>
        String(sr.requesterId) === String(req.mongoUser.id) &&
        sr.state === 'pending'
    );
    if (alreadyPending) {
      return res.status(400).json({
        success: false,
        message: 'You already have a pending status change request for this report.',
      });
    }

    report.statusRequests.push({
      requesterId: req.mongoUser.id,
      requestedStatus,
      details,
      proofPhotos,
      state: 'pending',
      createdAt: new Date(),
    });
    await report.save();
    await report.populate(REPORT_POPULATE);

    // Notify all active admins (fire and forget)
    User.find({ role: 'admin', isActive: true })
      .select('_id')
      .lean()
      .then((admins) =>
        Promise.all(
          admins.map((admin) =>
            notifyUser({
              userId: admin._id,
              type: 'reportStatus',
              title: `Rescue status proof submitted (${report.animalType})`,
              body: `${req.mongoUser.name} requested marking this report as ${requestedStatus.replace('-', ' ')}`,
              link: '/admin/rescue',
            }).catch(() => {})
          )
        )
      )
      .catch(() => {});

    return res.status(201).json({
      success: true,
      data: serializeReport(report, req.mongoUser),
      message: 'Status change request with proof sent to admin for review.',
    });
  } catch (error) {
    console.error('[stray-report.controller] submitStatusRequest error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to submit rescue status request',
    });
  }
}

export async function reviewStatusRequest(req, res) {
  try {
    const { id, requestId } = req.params;
    const { action, adminNote } = req.body;

    const report = await StrayReport.findById(id);
    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found',
      });
    }

    const requestDoc = report.statusRequests.id(requestId);
    if (!requestDoc) {
      return res.status(404).json({
        success: false,
        message: 'Status change request not found',
      });
    }

    if (requestDoc.state !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'This request has already been reviewed.',
      });
    }

    requestDoc.state = action === 'approve' ? 'approved' : 'rejected';
    requestDoc.adminNote = adminNote || '';
    requestDoc.reviewedBy = req.mongoUser.id;
    requestDoc.reviewedAt = new Date();

    if (action === 'approve') {
      report.status = requestDoc.requestedStatus;
      if (!report.assignedTo) {
        report.assignedTo = requestDoc.requesterId;
      }
      report.statusHistory.push({
        status: requestDoc.requestedStatus,
        changedBy: req.mongoUser.id,
        note: (adminNote && adminNote.trim()) || requestDoc.details,
        at: new Date(),
      });
    }

    await report.save();
    await report.populate(REPORT_POPULATE);

    const requesterId = requestDoc.requesterId?._id ?? requestDoc.requesterId;
    if (requesterId && String(requesterId) !== String(req.mongoUser.id)) {
      notifyUser({
        userId: requesterId,
        type: 'reportStatus',
        title:
          action === 'approve'
            ? 'Rescue status request approved'
            : 'Rescue status request rejected',
        body:
          action === 'approve'
            ? `Admin approved your proof and marked the ${report.animalType} report as ${requestDoc.requestedStatus}.`
            : adminNote?.trim()
              ? `Admin rejected your request: ${adminNote.trim()}`
              : 'Admin rejected your rescue status change request.',
        link: `/rescue/${report._id}`,
      }).catch(() => {});
    }

    const reporterId = report.reporterId?._id ?? report.reporterId;
    if (
      action === 'approve' &&
      reporterId &&
      String(reporterId) !== String(req.mongoUser.id) &&
      String(reporterId) !== String(requesterId)
    ) {
      notifyUser({
        userId: reporterId,
        type: 'reportStatus',
        title: 'Stray report status updated',
        body: `Your ${report.animalType} report is now ${requestDoc.requestedStatus}.`,
        link: `/rescue/${report._id}`,
      }).catch(() => {});
    }

    return res.json({
      success: true,
      data: serializeReport(report, req.mongoUser),
      message:
        action === 'approve'
          ? `Approved and updated report status to ${requestDoc.requestedStatus}.`
          : 'Status change request rejected.',
    });
  } catch (error) {
    console.error('[stray-report.controller] reviewStatusRequest error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to review status change request',
    });
  }
}
