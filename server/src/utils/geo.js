const EARTH_RADIUS_KM = 6371;

const toRad = (degrees) => (degrees * Math.PI) / 180;

/**
 * Great-circle distance between two { lat, lng } points, in kilometres.
 */
export function distanceKm(a, b) {
  if (!a || !b) return null;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}

/**
 * Convert Google Maps {lat, lng} to MongoDB GeoJSON [lng, lat].
 */
export function toGeoJSON({ lat, lng }) {
  return [Number(lng), Number(lat)];
}

/**
 * Convert MongoDB GeoJSON [lng, lat] to Google Maps {lat, lng}.
 */
export function fromGeoJSON(coordinates) {
  return { lat: coordinates[1], lng: coordinates[0] };
}
