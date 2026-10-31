import { createContext, useCallback, useContext, useMemo } from 'react';
import usePersistedState from '@/hooks/usePersistedState';
import { useAuth } from './AuthContext';

// Favorites are stored per user: { [userId]: [petId, ...] }

const FavoritesContext = createContext(null);

const seedFavorites = { 'u-buyer': ['p-2', 'p-9', 'p-4'] };

export function FavoritesProvider({ children }) {
  const { user } = useAuth();
  const [favoritesByUser, setFavoritesByUser] = usePersistedState('favorites', seedFavorites);

  const favoriteIds = useMemo(
    () => (user ? favoritesByUser[user.id] ?? [] : []),
    [user, favoritesByUser]
  );

  const isFavorite = useCallback((petId) => favoriteIds.includes(petId), [favoriteIds]);

  // Returns true when the pet was added, false when removed, null when nobody is logged in.
  const toggleFavorite = useCallback(
    (petId) => {
      if (!user) return null;
      const exists = favoriteIds.includes(petId);
      setFavoritesByUser((current) => ({
        ...current,
        [user.id]: exists ? favoriteIds.filter((id) => id !== petId) : [...favoriteIds, petId],
      }));
      return !exists;
    },
    [user, favoriteIds, setFavoritesByUser]
  );

  const value = useMemo(
    () => ({ favoriteIds, isFavorite, toggleFavorite }),
    [favoriteIds, isFavorite, toggleFavorite]
  );

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites() {
  return useContext(FavoritesContext);
}
