import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { useAuth } from './AuthContext';
import { fromGeoJSON, toGeoJSON } from '@/utils/geo';

function fromApiLocation(loc) {
  if (!loc) return null;
  if (typeof loc.lat === 'number' && typeof loc.lng === 'number') return loc;
  const coords = fromGeoJSON(loc.coordinates);
  if (!coords) return null;

  const area = loc.address || '';
  const city = loc.city || '';
  const label = area && city ? `${area}, ${city}` : area || city || 'Saved location';
  return {
    ...coords,
    city,
    area,
    label,
    source: 'preset',
  };
}

function toApiLocation(loc) {
  if (!loc) return null;
  return {
    type: 'Point',
    coordinates: toGeoJSON(loc),
    address: loc.area || loc.label || '',
    city: loc.city || '',
  };
}

// The user's saved location, used for rescue alerts and "near me" sorting.
// Logged-in users: stored on their profile via /users/me.
// Guests: stored on this device only.
const UserLocationContext = createContext(null);

const defaultUserLocationValue = {
  location: null,
  hasLocation: false,
  saveLocation: async () => {},
  clearLocation: async () => {},
};

export function UserLocationProvider({ children }) {
  const { user, updateProfile } = useAuth();
  const [guestLocation, setGuestLocation] = useState(null);

  const location = useMemo(
    () => (user ? fromApiLocation(user.location) : guestLocation),
    [user, guestLocation]
  );

  const saveLocation = useCallback(
    async (next) => {
      if (user) {
        await updateProfile({ location: toApiLocation(next) });
      } else {
        setGuestLocation(next);
      }
    },
    [user, updateProfile]
  );

  const clearLocation = useCallback(async () => {
    if (user) {
      await updateProfile({ location: null });
    }
    setGuestLocation(null);
  }, [user, updateProfile]);

  const value = useMemo(
    () => ({
      location,
      hasLocation: Boolean(location),
      saveLocation,
      clearLocation,
    }),
    [location, saveLocation, clearLocation]
  );

  return <UserLocationContext.Provider value={value}>{children}</UserLocationContext.Provider>;
}

export function useUserLocation() {
  const context = useContext(UserLocationContext);
  return context ?? defaultUserLocationValue;
}
