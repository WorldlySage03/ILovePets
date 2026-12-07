import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { get, post } from '../services/api.js';
import { useAuth } from './AuthContext';
import { adaptPet } from './PetsContext';

const FavoritesContext = createContext(null);

const defaultFavoritesValue = {
  favoriteIds: [],
  favorites: [],
  isFavorite: () => false,
  toggleFavorite: async () => null,
  loading: false,
  loadFavoriteIds: async () => {},
  loadFavorites: async () => [],
};

export function FavoritesProvider({ children }) {
  const { user } = useAuth();
  const [favoriteIds, setFavoriteIds] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadFavoriteIds = useCallback(async () => {
    if (!user) {
      setFavoriteIds([]);
      return;
    }
    setLoading(true);
    try {
      const data = await get('/favorites/ids');
      setFavoriteIds((data.data ?? []).map(String));
    } catch {
      setFavoriteIds([]);
    } finally {
      setLoading(false);
    }
  }, [user]);

  const loadFavorites = useCallback(async () => {
    if (!user) {
      setFavorites([]);
      return [];
    }
    setLoading(true);
    try {
      const data = await get('/favorites');
      const adapted = (data.data ?? []).filter(Boolean).map(adaptPet);
      setFavorites(adapted);
      setFavoriteIds(adapted.map((p) => p.id));
      return adapted;
    } catch {
      setFavorites([]);
      return [];
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadFavoriteIds();
  }, [loadFavoriteIds]);

  const isFavorite = useCallback(
    (petId) => favoriteIds.includes(String(petId)),
    [favoriteIds]
  );

  const toggleFavorite = useCallback(
    async (petId) => {
      if (!user) return null;
      const targetId = String(petId);
      const data = await post(`/favorites/${targetId}/toggle`);
      const isFavoriteNow = Boolean(data.data?.isFavorite);
      setFavoriteIds((current) =>
        isFavoriteNow
          ? Array.from(new Set([...current, targetId]))
          : current.filter((id) => id !== targetId)
      );
      if (!isFavoriteNow) {
        setFavorites((current) => current.filter((p) => p.id !== targetId));
      }
      return isFavoriteNow;
    },
    [user]
  );

  const value = useMemo(
    () => ({
      favoriteIds,
      favorites,
      isFavorite,
      toggleFavorite,
      loading,
      loadFavoriteIds,
      loadFavorites,
    }),
    [favoriteIds, favorites, isFavorite, toggleFavorite, loading, loadFavoriteIds, loadFavorites]
  );

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites() {
  const context = useContext(FavoritesContext);
  return context ?? defaultFavoritesValue;
}
