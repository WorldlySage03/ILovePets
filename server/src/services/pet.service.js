import { Pet } from '../models/Pet.js';
import { distanceKm } from '../utils/geo.js';

/**
 * Build a MongoDB aggregate pipeline for the public pet feed.
 * Mirrors the frontend filter logic: species, city, listing type, price,
 * keyword search, plus geo "near me" sorting.
 */
export function buildFeedPipeline({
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
}) {
  const match = {
    isApprovedByAdmin: true,
    isHidden: false,
  };

  if (species) match.species = species;
  if (city) match['location.city'] = city;
  if (listingType) match.listingType = listingType;

  // Price only applies to sale listings
  if (minPrice !== undefined || maxPrice !== undefined) {
    match.$and = match.$and || [];
    match.$and.push({
      $or: [
        { listingType: 'adoption' },
        {
          listingType: 'sale',
          ...(minPrice !== undefined && { price: { $gte: minPrice } }),
          ...(maxPrice !== undefined && { price: { $lte: maxPrice } }),
        },
      ],
    });
  }

  const hasGeoNear = lat != null && lng != null;

  if (q) {
    if (hasGeoNear) {
      const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      match.$or = [{ title: regex }, { breed: regex }, { description: regex }];
    } else {
      match.$text = { $search: q };
    }
  }

  const geoNearStage = hasGeoNear
    ? {
        $geoNear: {
          near: { type: 'Point', coordinates: [Number(lng), Number(lat)] },
          distanceField: 'distance',
          ...(maxDistanceKm ? { maxDistance: maxDistanceKm * 1000 } : {}),
          spherical: true,
        },
      }
    : null;

  const sortStage = {};
  if (sort === 'nearest' && hasGeoNear) {
    sortStage.distance = 1;
  } else if (sort === 'priceAsc' || sort === 'price-asc') {
    sortStage.price = 1;
  } else if (sort === 'priceDesc' || sort === 'price-desc') {
    sortStage.price = -1;
  } else {
    sortStage.createdAt = -1;
  }

  const pipeline = [];
  if (geoNearStage) pipeline.push(geoNearStage);
  pipeline.push({ $match: match });

  // Facet for total count + paginated results
  pipeline.push({
    $facet: {
      metadata: [{ $count: 'total' }],
      data: [
        { $sort: sortStage },
        { $skip: (page - 1) * limit },
        { $limit: limit },
        {
          $lookup: {
            from: 'users',
            localField: 'sellerOrShelterId',
            foreignField: '_id',
            as: 'seller',
          },
        },
        { $unwind: { path: '$seller', preserveNullAndEmptyArrays: true } },
        {
          $project: {
            'seller.password': 0,
            'seller.fcmTokens': 0,
          },
        },
      ],
    },
  });

  return pipeline;
}
