import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { get, post, patch } from '../services/api.js';
import { useAuth } from './AuthContext';
import { LISTING_TYPES, REQUEST_STATUS } from '../config/constants.js';

const RequestsContext = createContext(null);

function adaptRequest(item) {
  if (!item) return null;
  const petObj = typeof item.petId === 'object' && item.petId !== null ? item.petId : null;
  const applicantObj =
    typeof item.applicantId === 'object' && item.applicantId !== null ? item.applicantId : null;

  return {
    id: String(item._id ?? item.id ?? ''),
    petId: String(petObj?._id ?? item.petId ?? ''),
    petName: petObj?.title ?? item.petName ?? 'Pet',
    petListingType:
      petObj?.listingType ??
      item.petListingType ??
      (item.type === 'purchaseRequest' ? LISTING_TYPES.SALE : LISTING_TYPES.ADOPTION),
    applicantId: String(applicantObj?._id ?? item.applicantId ?? ''),
    applicantName: applicantObj?.name ?? item.applicantName ?? 'Applicant',
    applicantPhone: applicantObj?.phone ?? item.applicantPhone ?? '',
    ownerId: String(item.ownerId?._id ?? item.ownerId ?? ''),
    sellerId: String(item.ownerId?._id ?? item.ownerId ?? ''),
    type: item.type,
    message: item.message ?? '',
    status: item.status,
    createdAt: item.createdAt,
  };
}

const defaultRequestsValue = {
  requests: [],
  loading: false,
  error: null,
  fetchMine: async () => [],
  fetchReceived: async () => [],
  createRequest: async () => null,
  setRequestStatus: async () => null,
  hasPendingRequest: async () => false,
};

export function RequestsProvider({ children }) {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchMine = useCallback(async () => {
    if (!user) {
      setRequests([]);
      return [];
    }
    setLoading(true);
    setError(null);
    try {
      const data = await get('/applications/mine');
      const adapted = (data.data ?? []).map(adaptRequest);
      setRequests(adapted);
      return adapted;
    } catch (err) {
      setError(err.message);
      setRequests([]);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user]);

  const fetchReceived = useCallback(async () => {
    if (!user) {
      setRequests([]);
      return [];
    }
    setLoading(true);
    setError(null);
    try {
      const data = await get('/applications/received');
      const adapted = (data.data ?? []).map(adaptRequest);
      setRequests(adapted);
      return adapted;
    } catch (err) {
      setError(err.message);
      setRequests([]);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user]);

  const createRequest = useCallback(async ({ petId, message }) => {
    const created = await post('/applications', {
      petId,
      message,
    });
    const adapted = adaptRequest(created.data);
    if (adapted) {
      setRequests((current) => [adapted, ...current]);
    }
    return adapted;
  }, []);

  const setRequestStatus = useCallback(async (id, status) => {
    const updated = await patch(`/applications/${id}`, { status });
    const adapted = adaptRequest(updated.data);
    if (adapted) {
      setRequests((current) =>
        current.map((item) => (item.id === adapted.id ? { ...item, status: adapted.status } : item))
      );
    }
    return adapted;
  }, []);

  const hasPendingRequest = useCallback(
    async (petId, applicantId) => {
      try {
        const data = await get('/applications/mine');
        const list = (data.data ?? []).map(adaptRequest);
        return list.some(
          (item) =>
            item.petId === String(petId) &&
            item.applicantId === String(applicantId) &&
            item.status === REQUEST_STATUS.PENDING
        );
      } catch {
        return false;
      }
    },
    []
  );

  useEffect(() => {
    if (!user) {
      setRequests([]);
      return;
    }
    if (user.role === 'seller') {
      fetchReceived().catch(() => {});
    } else if (user.role === 'buyer') {
      fetchMine().catch(() => {});
    }
  }, [user, fetchMine, fetchReceived]);

  const value = useMemo(
    () => ({
      requests,
      loading,
      error,
      fetchMine,
      fetchReceived,
      createRequest,
      setRequestStatus,
      hasPendingRequest,
    }),
    [requests, loading, error, fetchMine, fetchReceived, createRequest, setRequestStatus, hasPendingRequest]
  );

  return <RequestsContext.Provider value={value}>{children}</RequestsContext.Provider>;
}

export function useRequests() {
  const context = useContext(RequestsContext);
  return context ?? defaultRequestsValue;
}
