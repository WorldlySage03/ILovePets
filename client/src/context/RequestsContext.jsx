import { createContext, useCallback, useContext, useMemo } from 'react';
import usePersistedState from '@/hooks/usePersistedState';
import { seedRequests } from '@/data/requests';
import { LISTING_TYPES, REQUEST_STATUS, REQUEST_TYPES } from '@/config/constants';

// Mock "applications" table (adoption and purchase requests).

const RequestsContext = createContext(null);

const newestFirst = (a, b) => new Date(b.createdAt) - new Date(a.createdAt);

export function RequestsProvider({ children }) {
  const [rawRequests, setRequests] = usePersistedState('requests', seedRequests);

  const requests = useMemo(() => [...rawRequests].sort(newestFirst), [rawRequests]);

  const createRequest = useCallback(
    ({ pet, applicant, message }) => {
      const request = {
        id: `q-${Date.now()}`,
        petId: pet.id,
        petName: pet.name,
        petListingType: pet.listingType,
        applicantId: applicant.id,
        applicantName: applicant.name,
        applicantPhone: applicant.phone,
        sellerId: pet.sellerId,
        type: pet.listingType === LISTING_TYPES.ADOPTION ? REQUEST_TYPES.ADOPTION : REQUEST_TYPES.PURCHASE,
        message: message.trim(),
        status: REQUEST_STATUS.PENDING,
        createdAt: new Date().toISOString(),
      };
      setRequests((current) => [request, ...current]);
      return request;
    },
    [setRequests]
  );

  const setRequestStatus = useCallback(
    (id, status) => {
      setRequests((current) => current.map((item) => (item.id === id ? { ...item, status } : item)));
    },
    [setRequests]
  );

  // A buyer may only have one open request per pet.
  const hasPendingRequest = useCallback(
    (petId, applicantId) =>
      rawRequests.some(
        (item) =>
          item.petId === petId && item.applicantId === applicantId && item.status === REQUEST_STATUS.PENDING
      ),
    [rawRequests]
  );

  const value = useMemo(
    () => ({ requests, createRequest, setRequestStatus, hasPendingRequest }),
    [requests, createRequest, setRequestStatus, hasPendingRequest]
  );

  return <RequestsContext.Provider value={value}>{children}</RequestsContext.Provider>;
}

export function useRequests() {
  return useContext(RequestsContext);
}
