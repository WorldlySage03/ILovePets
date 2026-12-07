import { CITIES } from '@/data/locations';
import { findNearestArea } from '@/utils/location';

const GEOAPIFY_KEY = import.meta.env.VITE_GEOAPIFY_API_KEY?.trim() || '';

export const DEFAULT_MAP_CENTER = { lat: 22.3569, lng: 91.8123 };

let leafletPromise = null;

export function isGeoapifyConfigured() {
  return Boolean(GEOAPIFY_KEY);
}

export function getFallbackTileLayer() {
  return {
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors',
    maxZoom: 19,
  };
}

/**
 * Tile layer URL & attribution: uses Geoapify osm-bright when VITE_GEOAPIFY_API_KEY
 * is set, falling back to OpenStreetMap standard tiles if blank.
 */
export function getMapTileLayer() {
  if (GEOAPIFY_KEY) {
    return {
      url: `https://maps.geoapify.com/v1/tile/osm-bright/{z}/{x}/{y}.png?apiKey=${encodeURIComponent(
        GEOAPIFY_KEY
      )}`,
      attribution:
        'Powered by <a href="https://www.geoapify.com/" target="_blank" rel="noreferrer">Geoapify</a> | &copy; OpenStreetMap contributors',
      maxZoom: 20,
      isGeoapify: true,
    };
  }
  return {
    ...getFallbackTileLayer(),
    isGeoapify: false,
  };
}

function loadLeafletCss() {
  return new Promise((resolve) => {
    const existing = document.querySelector('link[data-leaflet-css]');
    if (existing) {
      if (existing.sheet) resolve();
      else existing.addEventListener('load', () => resolve(), { once: true });
      return;
    }
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    link.setAttribute('data-leaflet-css', '1');
    link.onload = () => resolve();
    link.onerror = () => resolve();
    document.head.appendChild(link);
  });
}

/**
 * Load Leaflet CSS + JS once from CDN so maps work with zero extra npm setup.
 */
export function loadLeaflet() {
  if (typeof window !== 'undefined' && window.L) {
    return loadLeafletCss().then(() => window.L);
  }
  if (leafletPromise) {
    return leafletPromise;
  }

  leafletPromise = Promise.all([
    loadLeafletCss(),
    new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      script.async = true;
      script.onload = () => {
        if (window.L) {
          resolve(window.L);
        } else {
          reject(new Error('Could not initialize Leaflet map library.'));
        }
      };
      script.onerror = () => {
        reject(new Error('Failed to load map library. Check your internet connection.'));
      };
      document.head.appendChild(script);
    }),
  ])
    .then(([, L]) => L)
    .catch((err) => {
      leafletPromise = null;
      throw err;
    });

  return leafletPromise;
}

function matchKnownCity(raw = '') {
  const lower = raw.toLowerCase();
  if (lower.includes('chittagong') || lower.includes('chattogram')) return 'Chattogram';
  if (lower.includes('barisal') || lower.includes('barishal')) return 'Barishal';
  return CITIES.find((c) => lower.includes(c.toLowerCase())) || raw;
}

function parseGeoapifyFeature(feature) {
  const props = feature?.properties || {};
  const coords = feature?.geometry?.coordinates;
  const lat = typeof props.lat === 'number' ? props.lat : coords?.[1];
  const lng = typeof props.lon === 'number' ? props.lon : coords?.[0];
  if (typeof lat !== 'number' || typeof lng !== 'number') return null;

  const nearest = findNearestArea({ lat, lng }, 50);
  const rawCity =
    props.city ||
    props.town ||
    props.state_district ||
    props.county ||
    props.state ||
    nearest?.city ||
    '';
  const city = matchKnownCity(rawCity);
  const area =
    props.suburb ||
    props.neighbourhood ||
    props.quarter ||
    props.street ||
    props.name ||
    nearest?.area ||
    '';
  const label =
    props.formatted ||
    (area && city ? `${area}, ${city}` : area || city || `${lat.toFixed(4)}, ${lng.toFixed(4)}`);

  return {
    city,
    area: area || label,
    lat,
    lng,
    label,
    placeId: props.place_id || '',
    source: 'map',
  };
}

/**
 * Autocomplete places in Bangladesh using Geoapify Geocoding Autocomplete API.
 */
export async function searchGeoapifyPlaces(query) {
  const text = query.trim();
  if (!GEOAPIFY_KEY || text.length < 2) return [];

  const url = `https://api.geoapify.com/v1/geocode/autocomplete?text=${encodeURIComponent(
    text
  )}&filter=countrycode:bd&limit=5&apiKey=${encodeURIComponent(GEOAPIFY_KEY)}`;

  const res = await fetch(url);
  if (!res.ok) return [];
  const data = await res.json();
  return (data?.features ?? []).map(parseGeoapifyFeature).filter(Boolean);
}

/**
 * Reverse-geocode { lat, lng } using Geoapify (if key is set) or OpenStreetMap Nominatim fallback.
 */
export async function reverseGeocodeMapPin({ lat, lng }) {
  if (GEOAPIFY_KEY) {
    try {
      const url = `https://api.geoapify.com/v1/geocode/reverse?lat=${encodeURIComponent(
        lat
      )}&lon=${encodeURIComponent(lng)}&apiKey=${encodeURIComponent(GEOAPIFY_KEY)}`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        const parsed = parseGeoapifyFeature(data?.features?.[0]);
        if (parsed) return parsed;
      }
    } catch {
      // Fall through to Nominatim / preset fallback
    }
  }

  const nearest = findNearestArea({ lat, lng }, 50);
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4500);
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
      lat
    )}&lon=${encodeURIComponent(lng)}&accept-language=en`;
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);
    if (res.ok) {
      const data = await res.json();
      const addr = data?.address || {};
      const city = matchKnownCity(
        addr.city || addr.town || addr.state_district || addr.county || nearest?.city || ''
      );
      const area =
        addr.suburb || addr.neighbourhood || addr.road || addr.village || nearest?.area || '';
      const label =
        area && city
          ? `${area}, ${city}`
          : data.display_name?.split(',').slice(0, 3).join(',').trim() ||
            `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
      return {
        city,
        area: area || label,
        lat,
        lng,
        label,
        placeId: '',
        source: 'map',
      };
    }
  } catch {
    // Fall through to preset/coordinate fallback
  }

  return {
    city: nearest?.city ?? '',
    area: nearest?.area ?? '',
    lat,
    lng,
    label: nearest ? `${nearest.area}, ${nearest.city}` : `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
    placeId: '',
    source: 'map',
  };
}
