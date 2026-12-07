import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { get, post, patch } from '../services/api.js';
import { REPORT_STATUS } from '../config/constants.js';
import { fromGeoJSON, toGeoJSON } from '../utils/geo.js';

const ReportsContext = createContext(null);

function capitalize(str = '') {
  return str ? str.charAt(0).toUpperCase() + str.slice(1).toLowerCase() : '';
}

function adaptReport(report) {
  if (!report) return null;
  const address = report.location?.address ?? '';
  const city = report.location?.city ?? '';
  const locationLabel =
    address && city ? `${address}, ${city}` : address || city || 'Unknown location';

  const history = (report.statusHistory ?? []).map((entry) => ({
    status: entry.status,
    note: entry.note ?? '',
    at: entry.at ?? report.createdAt,
    by: entry.changedBy?.name ?? entry.by ?? 'Rescue team',
  }));

  if (history.length === 0) {
    history.push({
      status: report.status ?? REPORT_STATUS.PENDING,
      note: 'Report submitted.',
      at: report.createdAt,
      by: report.reporterId?.name ?? 'Reporter',
    });
  }

  const statusRequests = (report.statusRequests ?? []).map((sr) => ({
    id: String(sr._id ?? sr.id ?? ''),
    requesterId: String(sr.requesterId?._id ?? sr.requesterId ?? ''),
    requesterName: sr.requesterId?.name ?? 'Rescuer',
    requesterEmail: sr.requesterId?.email ?? '',
    requesterPhone: sr.requesterId?.phone ?? '',
    requestedStatus: sr.requestedStatus,
    details: sr.details ?? '',
    proofPhotos: (sr.proofPhotos ?? [])
      .map((p) => (typeof p === 'string' ? { url: p, storagePath: p } : p))
      .filter((p) => p?.url),
    state: sr.state ?? 'pending',
    adminNote: sr.adminNote ?? '',
    reviewedByName: sr.reviewedBy?.name ?? '',
    reviewedAt: sr.reviewedAt ?? null,
    createdAt: sr.createdAt,
  }));

  return {
    id: String(report._id ?? report.id ?? ''),
    animal: capitalize(report.animalType ?? report.animal),
    urgency: report.urgency,
    status: report.status,
    city,
    area: address,
    landmark: address,
    locationLabel,
    coords: fromGeoJSON(report.location?.coordinates),
    description: report.description ?? '',
    photo: report.photos?.[0]?.url ?? null,
    reporterId: String(report.reporterId?._id ?? report.reporterId ?? ''),
    reporterName: report.reporterId?.name ?? 'Reporter',
    reporterPhone: report.reporterPhone ?? '',
    createdAt: report.createdAt,
    updates: history,
    statusRequests,
    pendingRequestsCount: statusRequests.filter((sr) => sr.state === 'pending').length,
  };
}

const defaultReportsValue = {
  reports: [],
  loading: false,
  error: null,
  getReport: async () => null,
  addReport: async () => null,
  updateReportStatus: async () => null,
  submitStatusRequest: async () => null,
  reviewStatusRequest: async () => null,
  fetchReports: async () => [],
};

export function ReportsProvider({ children }) {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchReports = useCallback(async (params = {}) => {
    setLoading(true);
    setError(null);
    try {
      const cleanParams = Object.fromEntries(
        Object.entries(params).filter(([, v]) => v !== '' && v != null)
      );
      const query = new URLSearchParams(cleanParams).toString();
      const data = await get(`/stray-reports${query ? `?${query}` : ''}`);
      const adapted = (data.data ?? []).map(adaptReport);
      setReports(adapted);
      return adapted;
    } catch (err) {
      setError(err.message);
      setReports([]);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReports().catch(() => {});
  }, [fetchReports]);

  const getReport = useCallback(async (id) => {
    try {
      const data = await get(`/stray-reports/${id}`);
      return adaptReport(data.data);
    } catch (err) {
      setError(err.message);
      return null;
    }
  }, []);

  const addReport = useCallback(async (data) => {
    const address = [data.location?.area || data.location?.label, data.landmark]
      .filter(Boolean)
      .join(' — ');

    const apiData = {
      animalType: (data.animal || 'other').toLowerCase(),
      urgency: data.urgency,
      reporterPhone: data.reporterPhone,
      description: data.description,
      photos: data.photo
        ? [
            typeof data.photo === 'string'
              ? { url: data.photo, storagePath: data.photo }
              : data.photo,
          ]
        : [],
      location: data.location
        ? {
            type: 'Point',
            coordinates: toGeoJSON(data.location),
            address: address || '',
            city: data.location.city || '',
            ...(data.location.placeId ? { placeId: data.location.placeId } : {}),
          }
        : undefined,
    };
    const created = await post('/stray-reports', apiData);
    const adapted = adaptReport(created.data);
    if (adapted) {
      setReports((current) => [adapted, ...current]);
    }
    return adapted;
  }, []);

  const updateReportStatus = useCallback(async (id, status, note = '') => {
    const updated = await patch(`/stray-reports/${id}/status`, { status, note });
    const adapted = adaptReport(updated.data);
    if (adapted) {
      setReports((current) =>
        current.map((r) => (r.id === adapted.id ? { ...r, ...adapted } : r))
      );
    }
    return adapted;
  }, []);

  const submitStatusRequest = useCallback(async (id, payload) => {
    const created = await post(`/stray-reports/${id}/status-requests`, payload);
    const adapted = adaptReport(created.data);
    if (adapted) {
      setReports((current) =>
        current.map((r) => (r.id === adapted.id ? { ...r, ...adapted } : r))
      );
    }
    return adapted;
  }, []);

  const reviewStatusRequest = useCallback(async (id, requestId, payload) => {
    const updated = await patch(`/stray-reports/${id}/status-requests/${requestId}`, payload);
    const adapted = adaptReport(updated.data);
    if (adapted) {
      setReports((current) =>
        current.map((r) => (r.id === adapted.id ? { ...r, ...adapted } : r))
      );
    }
    return adapted;
  }, []);

  const value = useMemo(
    () => ({
      reports,
      loading,
      error,
      getReport,
      addReport,
      updateReportStatus,
      submitStatusRequest,
      reviewStatusRequest,
      fetchReports,
    }),
    [
      reports,
      loading,
      error,
      getReport,
      addReport,
      updateReportStatus,
      submitStatusRequest,
      reviewStatusRequest,
      fetchReports,
    ]
  );

  return <ReportsContext.Provider value={value}>{children}</ReportsContext.Provider>;
}

export function useReports() {
  const context = useContext(ReportsContext);
  return context ?? defaultReportsValue;
}
