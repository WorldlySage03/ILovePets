import { createContext, useCallback, useContext, useMemo } from 'react';
import usePersistedState from '@/hooks/usePersistedState';
import { useAuth } from './AuthContext';

// The user's saved location, used for rescue alerts and "near me" sorting.
// Logged-in users: stored on their profile. Guests: stored on this device only.
// Named UserLocation to avoid clashing with React Router's useLocation.

const UserLocationContext = createContext(null);

export function UserLocationProvider({ children }) {
  const { user, updateProfile } = useAuth();
  const [guestLocation, setGuestLocation] = usePersistedState('guest-location', null);

  const location = user?.location ?? guestLocation;

  const saveLocation = useCallback(
    (next) => {
      if (user) updateProfile({ location: next });
      else setGuestLocation(next);
    },
    [user, updateProfile, setGuestLocation]
  );

  const clearLocation = useCallback(() => {
    if (user) updateProfile({ location: null });
    setGuestLocation(null);
  }, [user, updateProfile, setGuestLocation]);

  const value = useMemo(
    () => ({ location, hasLocation: Boolean(location), saveLocation, clearLocation }),
    [location, saveLocation, clearLocation]
  );

  return <UserLocationContext.Provider value={value}>{children}</UserLocationContext.Provider>;
}

export function useUserLocation() {
  return useContext(UserLocationContext);
}
