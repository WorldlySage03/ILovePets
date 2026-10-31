import { LOCATIONS } from '@/data/locations';
import { distanceKm } from './geo';

// Nearest known area to a coordinate (used to label GPS positions).
export function findNearestArea(coords, maxKm = 30) {
  let best = null;
  LOCATIONS.forEach(({ city, areas }) => {
    areas.forEach((area) => {
      const km = distanceKm(coords, area);
      if (best === null || km < best.km) best = { city, area: area.name, km };
    });
  });
  return best && best.km <= maxKm ? best : null;
}

export function buildGpsLocation(lat, lng) {
  const nearest = findNearestArea({ lat, lng });
  return {
    city: nearest?.city ?? '',
    area: nearest?.area ?? '',
    lat,
    lng,
    label: nearest ? `Near ${nearest.area}, ${nearest.city}` : 'Current location',
    source: 'gps',
  };
}

// Asks the browser for the current position and resolves with a location object.
export function detectPosition() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Location is not supported by this browser. Choose your area from the list.'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => resolve(buildGpsLocation(position.coords.latitude, position.coords.longitude)),
      (error) =>
        reject(
          new Error(
            error.code === error.PERMISSION_DENIED
              ? 'Location permission was denied. Choose your area from the list instead.'
              : 'Could not detect your location. Choose your area from the list instead.'
          )
        ),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  });
}
