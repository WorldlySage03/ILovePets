import { Application } from '../models/Application.js';
import { Pet } from '../models/Pet.js';
import { notifyUser } from '../services/notification.service.js';

export async function createApplication(req, res) {
  try {
    const { petId, message } = req.body;
    const applicantId = req.mongoUser.id;

    const pet = await Pet.findById(petId).lean();
    if (!pet) {
      return res.status(404).json({
        success: false,
        message: 'Pet not found',
      });
    }

    const existing = await Application.findOne({
      petId,
      applicantId,
      status: 'pending',
    });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'You already have a pending request for this pet',
      });
    }

    const application = await Application.create({
      petId,
      applicantId,
      ownerId: pet.sellerOrShelterId,
      type:
        pet.listingType === 'adoption'
          ? 'adoptionRequest'
          : 'purchaseRequest',
      message,
    });

    // Notify the seller (fire and forget)
    notifyUser({
      userId: pet.sellerOrShelterId,
      type: 'newRequest',
      title: 'New request',
      body: `New request for "${pet.title}"`,
      link: `/seller/requests`,
    }).catch(() => {});

    return res.status(201).json({
      success: true,
      data: application,
      message: 'Request sent',
    });
  } catch (error) {
    console.error('[application.controller] createApplication error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to send request',
    });
  }
}

export async function listMyApplications(req, res) {
  try {
    const applications = await Application.find({
      applicantId: req.mongoUser.id,
    }).populate('petId').sort({ createdAt: -1 }).lean();

    return res.json({
      success: true,
      data: applications,
    });
  } catch (error) {
    console.error('[application.controller] listMyApplications error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to load your requests',
    });
  }
}

export async function listReceivedApplications(req, res) {
  try {
    const applications = await Application.find({
      ownerId: req.mongoUser.id,
    }).populate('petId applicantId').sort({ createdAt: -1 }).lean();

    return res.json({
      success: true,
      data: applications,
    });
  } catch (error) {
    console.error('[application.controller] listReceivedApplications error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to load received requests',
    });
  }
}

export async function updateApplication(req, res) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const application = await Application.findById(id).populate('petId applicantId');
    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Request not found',
      });
    }

    if (String(application.ownerId) !== String(req.mongoUser.id)) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: not your request to decide',
      });
    }

    application.status = status;
    await application.save();

    // Notify the applicant (fire and forget)
    notifyUser({
      userId: application.applicantId._id,
      type: 'requestUpdate',
      title: 'Request updated',
      body: `Your request for "${application.petId.title}" was ${status}`,
      link: `/buyer/requests`,
    }).catch(() => {});

    return res.json({
      success: true,
      data: application,
      message: `Request ${status}`,
    });
  } catch (error) {
    console.error('[application.controller] updateApplication error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to update request',
    });
  }
}
