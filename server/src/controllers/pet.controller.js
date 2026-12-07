import { Pet } from '../models/Pet.js';
import { Favorite } from '../models/Favorite.js';
import { buildFeedPipeline } from '../services/pet.service.js';

export async function listPets(req, res) {
  try {
    const {
      q,
      species,
      city,
      listingType,
      minPrice,
      maxPrice,
      lat,
      lng,
      maxDistanceKm,
      sort,
      page,
      limit,
    } = req.query;

    const pipeline = buildFeedPipeline({
      q,
      species,
      city,
      listingType,
      minPrice,
      maxPrice,
      lat,
      lng,
      maxDistanceKm,
      sort,
      page: Number(page),
      limit: Number(limit),
    });

    const [result] = await Pet.aggregate(pipeline);
    const total = result?.metadata?.[0]?.total ?? 0;
    const data = result?.data ?? [];

    // Attach favorite status for authenticated users
    let favoriteIds = [];
    if (req.mongoUser) {
      const favorites = await Favorite.find({
        userId: req.mongoUser.id,
        petId: { $in: data.map((p) => p._id) },
      }).select('petId');
      favoriteIds = favorites.map((f) => f.petId.toString());
    }

    const pets = data.map((pet) => ({
      ...pet,
      isFavorite: favoriteIds.includes(pet._id.toString()),
    }));

    return res.json({
      success: true,
      data: {
        pets,
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('[pet.controller] listPets error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to load pets',
    });
  }
}

export async function getPet(req, res) {
  try {
    const pet = await Pet.findById(req.params.id)
      .populate('sellerOrShelterId', 'name phone shelterProfile')
      .lean();
    if (!pet) {
      return res.status(404).json({
        success: false,
        message: 'Pet not found',
      });
    }

    const ownerId = pet.sellerOrShelterId?._id ?? pet.sellerOrShelterId;

    // Unapproved/hidden listings visible only to owner or admin
    if (!pet.isApprovedByAdmin || pet.isHidden) {
      const isAllowed =
        req.mongoUser &&
        (req.mongoUser.role === 'admin' ||
          String(ownerId) === String(req.mongoUser.id));
      if (!isAllowed) {
        return res.status(404).json({
          success: false,
          message: 'Pet not found',
        });
      }
    }

    let isFavorite = false;
    if (req.mongoUser) {
      const fav = await Favorite.findOne({
        userId: req.mongoUser.id,
        petId: pet._id,
      });
      isFavorite = !!fav;
    }

    return res.json({
      success: true,
      data: {
        ...pet,
        seller: pet.sellerOrShelterId?.name ? pet.sellerOrShelterId : undefined,
        sellerOrShelterId: ownerId,
        isFavorite,
      },
    });
  } catch (error) {
    console.error('[pet.controller] getPet error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to load pet',
    });
  }
}

export async function createPet(req, res) {
  try {
    const payload = {
      ...req.body,
      sellerOrShelterId: req.mongoUser.id,
      status: 'available',
      isApprovedByAdmin: false,
      isHidden: false,
    };
    if (payload.listingType === 'adoption') {
      payload.price = undefined;
    }

    const pet = await Pet.create(payload);

    return res.status(201).json({
      success: true,
      data: pet,
      message: 'Listing created. It will appear after admin approval.',
    });
  } catch (error) {
    console.error('[pet.controller] createPet error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to create listing',
    });
  }
}

export async function updatePet(req, res) {
  try {
    const pet = await Pet.findById(req.params.id);
    if (!pet) {
      return res.status(404).json({
        success: false,
        message: 'Pet not found',
      });
    }

    if (
      req.mongoUser.role !== 'admin' &&
      String(pet.sellerOrShelterId) !== String(req.mongoUser.id)
    ) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: not your listing',
      });
    }

    const updates = { ...req.body };
    if (req.mongoUser.role !== 'admin') {
      updates.isApprovedByAdmin = false;
    }

    const updated = await Pet.findByIdAndUpdate(req.params.id, updates, {
      new: true,
    });

    return res.json({
      success: true,
      data: updated,
      message: 'Listing updated',
    });
  } catch (error) {
    console.error('[pet.controller] updatePet error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to update listing',
    });
  }
}

export async function updatePetStatus(req, res) {
  try {
    const { status } = req.body;
    const pet = await Pet.findById(req.params.id);
    if (!pet) {
      return res.status(404).json({
        success: false,
        message: 'Pet not found',
      });
    }

    if (
      req.mongoUser.role !== 'admin' &&
      String(pet.sellerOrShelterId) !== String(req.mongoUser.id)
    ) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: not your listing',
      });
    }

    pet.status = status;
    await pet.save();

    return res.json({
      success: true,
      data: pet,
      message: `Listing marked as ${status}`,
    });
  } catch (error) {
    console.error('[pet.controller] updatePetStatus error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to update status',
    });
  }
}

export async function deletePet(req, res) {
  try {
    const pet = await Pet.findById(req.params.id);
    if (!pet) {
      return res.status(404).json({
        success: false,
        message: 'Pet not found',
      });
    }

    if (
      req.mongoUser.role !== 'admin' &&
      String(pet.sellerOrShelterId) !== String(req.mongoUser.id)
    ) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: not your listing',
      });
    }

    await Pet.findByIdAndDelete(req.params.id);
    await Favorite.deleteMany({ petId: req.params.id });

    return res.json({
      success: true,
      message: 'Listing deleted',
    });
  } catch (error) {
    console.error('[pet.controller] deletePet error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete listing',
    });
  }
}

export async function getMyPets(req, res) {
  try {
    const pets = await Pet.find({
      sellerOrShelterId: req.mongoUser.id,
    })
      .populate('sellerOrShelterId', 'name phone')
      .sort({ createdAt: -1 })
      .lean();

    const mapped = pets.map((pet) => ({
      ...pet,
      seller: pet.sellerOrShelterId?.name ? pet.sellerOrShelterId : undefined,
      sellerOrShelterId: pet.sellerOrShelterId?._id ?? pet.sellerOrShelterId,
    }));

    return res.json({
      success: true,
      data: mapped,
    });
  } catch (error) {
    console.error('[pet.controller] getMyPets error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to load your listings',
    });
  }
}
