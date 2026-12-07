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

export async function listStrayReports(req, res) {
  try {
    const { status, urgency, city, lat, lng, maxDistanceKm } = req.query;

    const match = {};
    if (status) match.status = status;
    if (urgency) match.urgency = urgency;
    if (city) match['location.city'] = city;

    const reports = await StrayReport.find(match)
      .populate('reporterId', 'name phone')
      .sort({ createdAt: -1 })
      .lean();

    // Hide reporter phone from the public
    const sanitized = reports.map((r) => {
      const isOwnerOrAdmin =
        req.mongoUser &&
        (req.mongoUser.role === 'admin' ||
          String(r.reporterId?._id) === String(req.mongoUser.id));
      return {
        ...r,
        reporterPhone: isOwnerOrAdmin ? r.reporterPhone : undefined,
      };
    });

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
      .populate('reporterId', 'name phone')
      .populate('assignedTo', 'name')
      .lean();

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found',
      });
    }

    const isOwnerOrAdmin =
      req.mongoUser &&
      (req.mongoUser.role === 'admin' ||
        String(report.reporterId?._id) === String(req.mongoUser.id) ||
        String(report.assignedTo?._id) === String(req.mongoUser.id));

    return res.json({
      success: true,
      data: {
        ...report,
        reporterPhone: isOwnerOrAdmin ? report.reporterPhone : undefined,
      },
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

    // Notify the reporter (fire and forget)
    if (report.reporterId && String(report.reporterId) !== String(req.mongoUser.id)) {
      notifyUser({
        userId: report.reporterId,
        type: 'reportStatus',
        title: 'Report status updated',
        body: `Your report is now ${status}`,
        link: `/rescue/${report._id}`,
      }).catch(() => {});
    }

    return res.json({
      success: true,
      data: report,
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
