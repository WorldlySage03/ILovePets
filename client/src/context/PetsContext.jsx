import { createContext, useCallback, useContext, useMemo } from 'react';
import usePersistedState from '@/hooks/usePersistedState';
import { seedPets } from '@/data/pets';
import { AVAILABILITY, MODERATION } from '@/config/constants';

// Mock "pets" table. Swap the internals for /api/pets calls later.

const PetsContext = createContext(null);

const newestFirst = (a, b) => new Date(b.createdAt) - new Date(a.createdAt);

export function PetsProvider({ children }) {
  const [pets, setPets] = usePersistedState('pets', seedPets);

  // What the public sees: approved by an admin and still available.
  const publicPets = useMemo(
    () =>
      pets
        .filter(
          (pet) =>
            pet.moderationStatus === MODERATION.APPROVED && pet.availability === AVAILABILITY.AVAILABLE
        )
        .sort(newestFirst),
    [pets]
  );

  const getPet = useCallback((id) => pets.find((pet) => pet.id === id) ?? null, [pets]);

  // New listings always start as "pending" until an admin approves them.
  const addPet = useCallback(
    (data, seller) => {
      const pet = {
        ...data,
        id: `p-${Date.now()}`,
        sellerId: seller.id,
        sellerName: seller.name,
        sellerPhone: seller.phone,
        moderationStatus: MODERATION.PENDING,
        availability: AVAILABILITY.AVAILABLE,
        createdAt: new Date().toISOString(),
      };
      setPets((current) => [pet, ...current]);
      return pet;
    },
    [setPets]
  );

  const updatePet = useCallback(
    (id, patch) => {
      setPets((current) => current.map((pet) => (pet.id === id ? { ...pet, ...patch } : pet)));
    },
    [setPets]
  );

  const deletePet = useCallback(
    (id) => setPets((current) => current.filter((pet) => pet.id !== id)),
    [setPets]
  );

  const setModeration = useCallback(
    (id, moderationStatus) => updatePet(id, { moderationStatus }),
    [updatePet]
  );

  const setAvailability = useCallback(
    (id, availability) => updatePet(id, { availability }),
    [updatePet]
  );

  const value = useMemo(
    () => ({ pets, publicPets, getPet, addPet, updatePet, deletePet, setModeration, setAvailability }),
    [pets, publicPets, getPet, addPet, updatePet, deletePet, setModeration, setAvailability]
  );

  return <PetsContext.Provider value={value}>{children}</PetsContext.Provider>;
}

export function usePets() {
  return useContext(PetsContext);
}
