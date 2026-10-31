const EARTH_RADIUS_KM = 6371;

const toRad = (degrees) => (degrees * Math.PI) / 180;

// Great-circle distance between two { lat, lng } points, in kilometres.
export function distanceKm(a, b) {
  if (!a || !b) return null;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}

export function isWithinRadius(a, b, radiusKm) {
  const km = distanceKm(a, b);
  return km !== null && km <= radiusKm;
}

// 0.45 -> "450 m", 2.43 -> "2.4 km"
export function formatDistance(km) {
  if (km === null || km === undefined) return '';
  if (km < 1) return `${Math.max(50, Math.round((km * 1000) / 10) * 10)} m`;
  return `${km.toFixed(1)} km`;
}
