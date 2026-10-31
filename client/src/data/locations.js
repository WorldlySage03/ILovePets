// Cities and well-known areas with approximate coordinates.
// Used for the location picker, listing areas and distance calculations.
export const LOCATIONS = [
  {
    city: 'Chattogram',
    areas: [
      { name: 'GEC Circle', lat: 22.359, lng: 91.821 },
      { name: 'Agrabad', lat: 22.3239, lng: 91.8105 },
      { name: 'Halishahar', lat: 22.3317, lng: 91.775 },
      { name: 'Muradpur', lat: 22.3697, lng: 91.834 },
      { name: 'Khulshi', lat: 22.353, lng: 91.804 },
      { name: 'Pahartali', lat: 22.3722, lng: 91.8052 },
      { name: 'Chawkbazar', lat: 22.36, lng: 91.84 },
    ],
  },
  {
    city: 'Dhaka',
    areas: [
      { name: 'Dhanmondi', lat: 23.7461, lng: 90.3742 },
      { name: 'Mirpur', lat: 23.8069, lng: 90.3687 },
      { name: 'Uttara', lat: 23.8759, lng: 90.3795 },
      { name: 'Gulshan', lat: 23.7806, lng: 90.4163 },
      { name: 'Mohammadpur', lat: 23.7662, lng: 90.3589 },
      { name: 'Motijheel', lat: 23.7330, lng: 90.4172 },
    ],
  },
  {
    city: 'Sylhet',
    areas: [
      { name: 'Zindabazar', lat: 24.8949, lng: 91.8687 },
      { name: 'Ambarkhana', lat: 24.9019, lng: 91.8765 },
    ],
  },
  {
    city: 'Rajshahi',
    areas: [
      { name: 'Shaheb Bazar', lat: 24.3636, lng: 88.6241 },
      { name: 'Kazla', lat: 24.3723, lng: 88.6306 },
    ],
  },
  {
    city: 'Khulna',
    areas: [
      { name: 'Sonadanga', lat: 22.8058, lng: 89.5497 },
      { name: 'Khalishpur', lat: 22.8233, lng: 89.5427 },
    ],
  },
  {
    city: 'Barishal',
    areas: [
      { name: 'Sadar Road', lat: 22.701, lng: 90.3535 },
      { name: 'Nathullabad', lat: 22.695, lng: 90.358 },
    ],
  },
  {
    city: 'Rangpur',
    areas: [
      { name: 'Station Road', lat: 25.748, lng: 89.262 },
      { name: 'Dhap', lat: 25.738, lng: 89.278 },
    ],
  },
  {
    city: 'Mymensingh',
    areas: [
      { name: 'Charpara', lat: 24.748, lng: 90.4 },
      { name: 'Ganginar Par', lat: 24.753, lng: 90.41 },
    ],
  },
];

export const CITIES = LOCATIONS.map((item) => item.city);

export function getAreas(city) {
  return LOCATIONS.find((item) => item.city === city)?.areas ?? [];
}

// { lat, lng } for a city + area (falls back to the first area of the city).
export function getAreaCoords(city, areaName) {
  const areas = getAreas(city);
  const area = areas.find((item) => item.name === areaName) ?? areas[0];
  return area ? { lat: area.lat, lng: area.lng } : null;
}

// Builds the location object that is saved on a user or attached to a report.
export function buildPresetLocation(city, areaName) {
  const area = getAreas(city).find((item) => item.name === areaName);
  if (!area) return null;
  return {
    city,
    area: area.name,
    lat: area.lat,
    lng: area.lng,
    label: `${area.name}, ${city}`,
    source: 'preset',
  };
}
