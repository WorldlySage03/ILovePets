import { createContext, useCallback, useContext, useMemo } from 'react';
import usePersistedState from '@/hooks/usePersistedState';
import { seedReports } from '@/data/reports';
import { REPORT_STATUS } from '@/config/constants';

// Mock "stray reports" table. Swap the internals for /api/stray-reports calls later.

const ReportsContext = createContext(null);

const newestFirst = (a, b) => new Date(b.createdAt) - new Date(a.createdAt);

export function ReportsProvider({ children }) {
  const [rawReports, setReports] = usePersistedState('reports', seedReports);

  const reports = useMemo(() => [...rawReports].sort(newestFirst), [rawReports]);

  const getReport = useCallback(
    (id) => rawReports.find((report) => report.id === id) ?? null,
    [rawReports]
  );

  // data: { animal, urgency, location, landmark, description, photo, reporter... }
  const addReport = useCallback(
    (data) => {
      const now = new Date().toISOString();
      const { location, ...rest } = data;
      const report = {
        ...rest,
        id: `r-${Date.now()}`,
        status: REPORT_STATUS.PENDING,
        city: location.city,
        area: location.area,
        locationLabel: location.label,
        coords: { lat: location.lat, lng: location.lng },
        createdAt: now,
        updates: [{ status: REPORT_STATUS.PENDING, note: 'Report submitted', at: now, by: 'Reporter' }],
      };
      setReports((current) => [report, ...current]);
      return report;
    },
    [setReports]
  );

  // Every status change (or note) is appended to the timeline.
  const updateReportStatus = useCallback(
    (id, status, note = '', by = 'Admin') => {
      const now = new Date().toISOString();
      setReports((current) =>
        current.map((report) =>
          report.id === id
            ? {
                ...report,
                status,
                updates: [...report.updates, { status, note: note.trim(), at: now, by }],
              }
            : report
        )
      );
    },
    [setReports]
  );

  const value = useMemo(
    () => ({ reports, getReport, addReport, updateReportStatus }),
    [reports, getReport, addReport, updateReportStatus]
  );

  return <ReportsContext.Provider value={value}>{children}</ReportsContext.Provider>;
}

export function useReports() {
  return useContext(ReportsContext);
}
