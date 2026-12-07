import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { get, post, patch, del } from '../services/api.js';
import { AVAILABILITY, MODERATION } from '../config/constants.js';
import { fromGeoJSON } from '../utils/geo.js';

const PetsContext = createContext(null);

function capitalize(str = '') {
  return str ? str.charAt(0).toUpperCase() + str.slice(1).toLowerCase() : '';
}

function formatMedicalTag(tag = '') {
  const clean = tag.replace(/-/g, ' ');
  return clean ? clean.charAt(0).toUpperCase() + clean.slice(1) : '';
}

// Map API pet fields to the shape used across client pages and components.
export function adaptPet(pet) {
  if (!pet) return null;
  const photos = (pet.photos ?? [])
    .map((photo) => (typeof photo === 'string' ? photo : photo?.url))
    .filter(Boolean);

  return {
    id: String(pet._id ?? pet.id ?? ''),
    name: pet.title ?? pet.name ?? '',
    species: capitalize(pet.species),
    breed: pet.breed ?? '',
    gender: capitalize(pet.gender),
    ageMonths: pet.ageMonths ?? 0,
    size: pet.size ?? '',
    description: pet.description ?? '',
    listingType: pet.listingType,
    price: pet.price ?? null,
    photos,
    medicalRecords: (pet.medicalRecords ?? []).map(formatMedicalTag),
    city: pet.location?.city ?? pet.city ?? '',
    area: pet.location?.address ?? pet.area ?? '',
    placeId: pet.location?.placeId ?? '',
    coords: fromGeoJSON(pet.location?.coordinates),
    contactWhatsApp: pet.contactWhatsApp ?? '',
    sellerId: String(pet.sellerOrShelterId?._id ?? pet.sellerOrShelterId ?? pet.sellerId ?? ''),
    sellerName: pet.seller?.name ?? pet.sellerOrShelterId?.name ?? 'Seller',
    sellerPhone: pet.contactWhatsApp || pet.seller?.phone || '',
    sellerEmail: pet.seller?.email ?? pet.sellerOrShelterId?.email ?? '',
    sellerRole: pet.seller?.role ?? pet.sellerOrShelterId?.role ?? '',
    sellerIsActive: pet.seller?.isActive ?? pet.sellerOrShelterId?.isActive ?? true,
    status: pet.status,
    availability:
      pet.status === 'adopted'
        ? AVAILABILITY.ADOPTED
        : pet.status === 'sold'
          ? AVAILABILITY.SOLD
          : AVAILABILITY.AVAILABLE,
    moderationStatus: pet.isHidden
      ? MODERATION.HIDDEN
      : pet.isApprovedByAdmin
        ? MODERATION.APPROVED
        : MODERATION.PENDING,
    isApprovedByAdmin: Boolean(pet.isApprovedByAdmin),
    isHidden: Boolean(pet.isHidden),
    aiReview: pet.aiReview ?? null,
    favoritesCount: pet.favoritesCount ?? 0,
    isFavorite: Boolean(pet.isFavorite),
    createdAt: pet.createdAt,
  };
}

const defaultPetsValue = {
  pets: [],
  publicPets: [],
  loading: false,
  error: null,
  getPet: async () => null,
  addPet: async () => null,
  updatePet: async () => null,
  deletePet: async () => {},
  setModeration: async () => {},
  setAvailability: async () => {},
  fetchPets: async () => ({ pets: [], page: 1, limit: 50, total: 0, totalPages: 0 }),
  ensurePublicPets: async () => ({ pets: [], page: 1, limit: 50, total: 0, totalPages: 0 }),
  fetchMyPets: async () => [],
  fetchAdminPets: async () => [],
};

export function PetsProvider({ children }) {
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const scopeRef = useRef(null);
  const publicInFlightRef = useRef(null);

  const upsertPet = useCallback((adapted) => {
    if (!adapted) return;
    setPets((current) => {
      const idx = current.findIndex((p) => p.id === adapted.id);
      if (idx === -1) return [adapted, ...current];
      const next = [...current];
      next[idx] = { ...next[idx], ...adapted };
      return next;
    });
  }, []);

  const fetchPets = useCallback(async (params = {}) => {
    const isDefaultPublicQuery = Object.keys(params).length === 0;
    if (isDefaultPublicQuery && publicInFlightRef.current) {
      return publicInFlightRef.current;
    }

    const request = (async () => {
      setLoading(true);
      setError(null);
      scopeRef.current = 'public';
      try {
        const cleanParams = Object.fromEntries(
          Object.entries({ limit: 50, ...params }).filter(([, v]) => v !== '' && v != null)
        );
        const query = new URLSearchParams(cleanParams).toString();
        const data = await get(`/pets${query ? `?${query}` : ''}`);
        const pageData = data.data ?? {};
        const adapted = (pageData.pets ?? []).map(adaptPet);
        setPets(adapted);
        return { ...pageData, pets: adapted };
      } catch (err) {
        scopeRef.current = null;
        setError(err.message);
        setPets([]);
        throw err;
      } finally {
        if (isDefaultPublicQuery) {
          publicInFlightRef.current = null;
        }
        setLoading(false);
      }
    })();

    if (isDefaultPublicQuery) {
      publicInFlightRef.current = request;
    }
    return request;
  }, []);

  const ensurePublicPets = useCallback(async () => {
    if (scopeRef.current === 'public') return null;
    return fetchPets();
  }, [fetchPets]);

  const publicPets = useMemo(
    () => pets.filter((pet) => pet.moderationStatus === MODERATION.APPROVED),
    [pets]
  );

  const getPet = useCallback(async (id) => {
    try {
      const data = await get(`/pets/${id}`);
      return adaptPet(data.data);
    } catch (err) {
      setError(err.message);
      return null;
    }
  }, []);

  const addPet = useCallback(
    async (data) => {
      const created = await post('/pets', data);
      const adapted = adaptPet(created.data);
      upsertPet(adapted);
      return adapted;
    },
    [upsertPet]
  );

  const updatePet = useCallback(
    async (id, patchData) => {
      const updated = await patch(`/pets/${id}`, patchData);
      const adapted = adaptPet(updated.data);
      upsertPet(adapted);
      return adapted;
    },
    [upsertPet]
  );

  const deletePet = useCallback(async (id) => {
    await del(`/pets/${id}`);
    setPets((current) => current.filter((p) => p.id !== String(id)));
  }, []);

  const setModeration = useCallback(
    async (id, moderationStatus) => {
      let res;
      if (moderationStatus === MODERATION.APPROVED) {
        res = await patch(`/admin/pets/${id}/approve`);
      } else if (moderationStatus === MODERATION.HIDDEN) {
        res = await patch(`/admin/pets/${id}/hide`);
      }
      if (res?.data) {
        upsertPet(adaptPet(res.data));
      }
    },
    [upsertPet]
  );

  const setAvailability = useCallback(
    async (id, availability) => {
      const statusMap = {
        [AVAILABILITY.AVAILABLE]: 'available',
        [AVAILABILITY.ADOPTED]: 'adopted',
        [AVAILABILITY.SOLD]: 'sold',
      };
      const res = await patch(`/pets/${id}/status`, { status: statusMap[availability] });
      if (res?.data) {
        upsertPet(adaptPet(res.data));
      }
    },
    [upsertPet]
  );

  const fetchMyPets = useCallback(async () => {
    setLoading(true);
    setError(null);
    scopeRef.current = 'mine';
    try {
      const data = await get('/pets/mine');
      const adapted = (data.data ?? []).map(adaptPet);
      setPets(adapted);
      return adapted;
    } catch (err) {
      scopeRef.current = null;
      setError(err.message);
      setPets([]);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchAdminPets = useCallback(async () => {
    setLoading(true);
    setError(null);
    scopeRef.current = 'admin';
    try {
      const data = await get('/admin/pets');
      const adapted = (data.data ?? []).map(adaptPet);
      setPets(adapted);
      return adapted;
    } catch (err) {
      scopeRef.current = null;
      setError(err.message);
      setPets([]);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    ensurePublicPets().catch(() => {});
  }, [ensurePublicPets]);

  const value = useMemo(
    () => ({
      pets,
      publicPets,
      loading,
      error,
      getPet,
      addPet,
      updatePet,
      deletePet,
      setModeration,
      setAvailability,
      fetchPets,
      ensurePublicPets,
      fetchMyPets,
      fetchAdminPets,
    }),
    [
      pets,
      publicPets,
      loading,
      error,
      getPet,
      addPet,
      updatePet,
      deletePet,
      setModeration,
      setAvailability,
      fetchPets,
      ensurePublicPets,
      fetchMyPets,
      fetchAdminPets,
    ]
  );

  return <PetsContext.Provider value={value}>{children}</PetsContext.Provider>;
}

export function usePets() {
  const context = useContext(PetsContext);
  return context ?? defaultPetsValue;
}
