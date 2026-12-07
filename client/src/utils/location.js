import { CITIES, LOCATIONS } from '@/data/locations';
import { distanceKm } from './geo';

// Nearest known area to a coordinate (used as fallback to label GPS positions).
export function findNearestArea(coords, maxKm = 50) {
  let best = null;
  LOCATIONS.forEach(({ city, areas }) => {
    areas.forEach((area) => {
      const km = distanceKm(coords, area);
      if (best === null || km < best.km) best = { city, area: area.name, km };
    });
  });
  return best && best.km <= maxKm ? best : null;
}

function normalizeCityName(raw = '') {
  const lower = raw.toLowerCase();
  if (lower.includes('chittagong') || lower.includes('chattogram')) return 'Chattogram';
  if (lower.includes('barisal') || lower.includes('barishal')) return 'Barishal';
  const matched = CITIES.find((c) => lower.includes(c.toLowerCase()));
  return matched || raw;
}

/**
 * Reverse-geocode { lat, lng } using OpenStreetMap Nominatim (no API key needed).
 * Falls back to the nearest preset area or coordinates if offline/unavailable.
 */
async function reverseGeocodeCoords(lat, lng) {
  const nearest = findNearestArea({ lat, lng });

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);

    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
      lat
    )}&lon=${encodeURIComponent(lng)}&accept-language=en`;

    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    clearTimeout(timer);

    if (res.ok) {
      const data = await res.json();
      const addr = data?.address || {};
      const rawCity =
        addr.city ||
        addr.town ||
        addr.state_district ||
        addr.county ||
        addr.state ||
        nearest?.city ||
        '';
      const city = normalizeCityName(rawCity);
      const area =
        addr.suburb ||
        addr.neighbourhood ||
        addr.quarter ||
        addr.road ||
        addr.village ||
        addr.hamlet ||
        nearest?.area ||
        '';

      const label =
        area && city
          ? `${area}, ${city}`
          : data.display_name?.split(',').slice(0, 3).join(',').trim() ||
            city ||
            `${lat.toFixed(4)}, ${lng.toFixed(4)}`;

      return {
        city,
        area: area || label,
        lat,
        lng,
        label,
        source: 'gps',
      };
    }
  } catch {
    // Fall through to local area preset fallback
  }

  return {
    city: nearest?.city ?? '',
    area: nearest?.area ?? '',
    lat,
    lng,
    label: nearest
      ? `Near ${nearest.area}, ${nearest.city}`
      : `Location (${lat.toFixed(4)}, ${lng.toFixed(4)})`,
    source: 'gps',
  };
}

function getCurrentPositionPromise(options) {
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(resolve, reject, options);
  });
}

// Asks the browser for the current position (high-accuracy first, then standard-accuracy
// fallback for desktop/Windows devices without GPS hardware) and resolves with a readable location.
export async function detectPosition() {
  if (!navigator.geolocation) {
    throw new Error('Location is not supported by this browser. Choose your area from the list.');
  }

  let position;
  try {
    position = await getCurrentPositionPromise({
      enableHighAccuracy: true,
      timeout: 6000,
      maximumAge: 60000,
    });
  } catch (firstError) {
    if (firstError.code === firstError.PERMISSION_DENIED) {
      throw new Error(
        'Location permission was denied. Allow location access in your browser, or choose your city & area below.'
      );
    }

    // Retry with standard network/Wi-Fi location (often required on Windows laptops/desktops)
    try {
      position = await getCurrentPositionPromise({
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 300000,
      });
    } catch (secondError) {
      if (secondError.code === secondError.PERMISSION_DENIED) {
        throw new Error(
          'Location permission was denied. Allow location access in your browser, or choose your city & area below.'
        );
      }
      throw new Error(
        'Browser could not read your device location (make sure Location Services are enabled in Windows/browser settings), or select your city & area below.'
      );
    }
  }

  const { latitude, longitude } = position.coords;
  return reverseGeocodeCoords(latitude, longitude);
}
