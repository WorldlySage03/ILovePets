import { Favorite } from '../models/Favorite.js';
import { Pet } from '../models/Pet.js';

export async function listFavorites(req, res) {
  try {
    const favorites = await Favorite.find({
      userId: req.mongoUser.id,
    }).populate('petId').sort({ createdAt: -1 }).lean();

    return res.json({
      success: true,
      data: favorites.map((f) => f.petId),
    });
  } catch (error) {
    console.error('[favorite.controller] listFavorites error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to load favorites',
    });
  }
}

export async function listFavoriteIds(req, res) {
  try {
    const favorites = await Favorite.find({
      userId: req.mongoUser.id,
    }).select('petId').lean();

    return res.json({
      success: true,
      data: favorites.map((f) => f.petId.toString()),
    });
  } catch (error) {
    console.error('[favorite.controller] listFavoriteIds error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to load favorite IDs',
    });
  }
}

export async function toggleFavorite(req, res) {
  try {
    const { petId } = req.params;
    const userId = req.mongoUser.id;

    const existing = await Favorite.findOne({ userId, petId });

    if (existing) {
      await existing.deleteOne();
      await Pet.findByIdAndUpdate(petId, { $inc: { favoritesCount: -1 } });
      return res.json({
        success: true,
        data: { isFavorite: false },
        message: 'Removed from favorites',
      });
    }

    await Favorite.create({ userId, petId });
    await Pet.findByIdAndUpdate(petId, { $inc: { favoritesCount: 1 } });

    return res.json({
      success: true,
      data: { isFavorite: true },
      message: 'Added to favorites',
    });
  } catch (error) {
    console.error('[favorite.controller] toggleFavorite error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to toggle favorite',
    });
  }
}
