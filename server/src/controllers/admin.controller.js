import { User } from '../models/User.js';
import { Pet } from '../models/Pet.js';
import { Favorite } from '../models/Favorite.js';
import { StrayReport } from '../models/StrayReport.js';

export async function getStats(req, res) {
  try {
    const [
      totalUsers,
      pendingListings,
      activeListings,
      openReports,
      rescuedThisMonth,
    ] = await Promise.all([
      User.countDocuments(),
      Pet.countDocuments({ isApprovedByAdmin: false }),
      Pet.countDocuments({ isApprovedByAdmin: true, isHidden: false, status: 'available' }),
      StrayReport.countDocuments({ status: { $ne: 'rescued' } }),
      StrayReport.countDocuments({
        status: 'rescued',
        updatedAt: { $gte: new Date(new Date().setDate(1)) },
      }),
    ]);

    return res.json({
      success: true,
      data: {
        totalUsers,
        pendingListings,
        activeListings,
        openReports,
        rescuedThisMonth,
      },
    });
  } catch (error) {
    console.error('[admin.controller] getStats error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to load stats',
    });
  }
}

function formatAdminPet(pet) {
  if (!pet) return pet;
  const obj = typeof pet.toObject === 'function' ? pet.toObject() : pet;
  return {
    ...obj,
    seller: obj.sellerOrShelterId?.name ? obj.sellerOrShelterId : undefined,
    sellerOrShelterId: obj.sellerOrShelterId?._id ?? obj.sellerOrShelterId,
  };
}

export async function listAdminPets(req, res) {
  try {
    const pets = await Pet.find()
      .populate('sellerOrShelterId', 'name phone email role isActive')
      .sort({ createdAt: -1 })
      .lean();
    return res.json({ success: true, data: pets.map(formatAdminPet) });
  } catch (error) {
    console.error('[admin.controller] listAdminPets error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to load listings',
    });
  }
}

export async function approvePet(req, res) {
  try {
    const pet = await Pet.findByIdAndUpdate(
      req.params.id,
      { isApprovedByAdmin: true, isHidden: false },
      { new: true }
    )
      .populate('sellerOrShelterId', 'name phone email role isActive')
      .lean();
    if (!pet) {
      return res.status(404).json({ success: false, message: 'Pet not found' });
    }
    return res.json({ success: true, data: formatAdminPet(pet), message: 'Listing approved' });
  } catch (error) {
    console.error('[admin.controller] approvePet error:', error.message);
    return res.status(500).json({ success: false, message: 'Failed to approve' });
  }
}

export async function hidePet(req, res) {
  try {
    const pet = await Pet.findByIdAndUpdate(
      req.params.id,
      { isHidden: true },
      { new: true }
    )
      .populate('sellerOrShelterId', 'name phone email role isActive')
      .lean();
    if (!pet) {
      return res.status(404).json({ success: false, message: 'Pet not found' });
    }
    return res.json({ success: true, data: formatAdminPet(pet), message: 'Listing hidden' });
  } catch (error) {
    console.error('[admin.controller] hidePet error:', error.message);
    return res.status(500).json({ success: false, message: 'Failed to hide' });
  }
}

export async function deleteAdminPet(req, res) {
  try {
    await Pet.findByIdAndDelete(req.params.id);
    await Favorite.deleteMany({ petId: req.params.id });
    return res.json({ success: true, message: 'Listing deleted' });
  } catch (error) {
    console.error('[admin.controller] deleteAdminPet error:', error.message);
    return res.status(500).json({ success: false, message: 'Failed to delete' });
  }
}

export async function listAdminUsers(req, res) {
  try {
    const users = await User.find().select('-fcmTokens').sort({ createdAt: -1 }).lean();
    return res.json({ success: true, data: users });
  } catch (error) {
    console.error('[admin.controller] listAdminUsers error:', error.message);
    return res.status(500).json({ success: false, message: 'Failed to load users' });
  }
}

export async function updateUserRole(req, res) {
  try {
    const { role } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    ).select('-fcmTokens');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    return res.json({ success: true, data: user, message: 'Role updated' });
  } catch (error) {
    console.error('[admin.controller] updateUserRole error:', error.message);
    return res.status(500).json({ success: false, message: 'Failed to update role' });
  }
}

export async function toggleUserActive(req, res) {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isActive: req.body.isActive },
      { new: true }
    ).select('-fcmTokens');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    return res.json({ success: true, data: user, message: 'User status updated' });
  } catch (error) {
    console.error('[admin.controller] toggleUserActive error:', error.message);
    return res.status(500).json({ success: false, message: 'Failed to update user' });
  }
}

export async function listAdminStrayReports(req, res) {
  try {
    const { status, urgency } = req.query;
    const match = {};
    if (status) match.status = status;
    if (urgency) match.urgency = urgency;

    const reports = await StrayReport.find(match)
      .populate('reporterId', 'name')
      .populate('assignedTo', 'name')
      .sort({ createdAt: -1 })
      .lean();

    return res.json({ success: true, data: reports });
  } catch (error) {
    console.error('[admin.controller] listAdminStrayReports error:', error.message);
    return res.status(500).json({ success: false, message: 'Failed to load reports' });
  }
}
