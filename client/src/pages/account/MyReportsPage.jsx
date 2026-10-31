import { Link } from 'react-router-dom';
import { Siren } from 'lucide-react';
import ReportStatusBadge from '@/components/rescue/ReportStatusBadge';
import UrgencyBadge from '@/components/rescue/UrgencyBadge';
import { Button, EmptyState, PageHeader, TBody, THead, Table, Td, Th } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { useReports } from '@/context/ReportsContext';
import useDocumentTitle from '@/hooks/useDocumentTitle';
import { ROUTES } from '@/config/routes';
import { timeAgo } from '@/utils/format';

export default function MyReportsPage() {
  useDocumentTitle('My stray reports');
  const { user } = useAuth();
  const { reports } = useReports();

  const mine = reports.filter((report) => report.reporterId === user.id);

  return (
    <>
      <PageHeader
        title="My stray reports"
        description="Follow every animal you have reported, from pending to rescued."
        actions={<Button to={ROUTES.reportStray}>Report a stray</Button>}
      />

      {mine.length === 0 ? (
        <EmptyState
          icon={Siren}
          title="You have not reported any animals yet"
          description="If you see an injured or abandoned animal, report it and we will track the rescue."
        >
          <Button to={ROUTES.reportStray}>Report a stray</Button>
        </EmptyState>
      ) : (
        <Table>
          <THead>
            <Th>Animal</Th>
            <Th>Location</Th>
            <Th>Urgency</Th>
            <Th>Status</Th>
            <Th>Reported</Th>
            <Th className="text-right">Details</Th>
          </THead>
          <TBody>
            {mine.map((report) => (
              <tr key={report.id}>
                <Td className="font-medium text-slate-900">{report.animal}</Td>
                <Td>{report.locationLabel}</Td>
                <Td>
                  <UrgencyBadge urgency={report.urgency} />
                </Td>
                <Td>
                  <ReportStatusBadge status={report.status} />
                </Td>
                <Td className="whitespace-nowrap">{timeAgo(report.createdAt)}</Td>
                <Td className="text-right">
                  <Link to={ROUTES.rescueDetails(report.id)} className="font-medium text-primary-700 hover:underline">
                    Track
                  </Link>
                </Td>
              </tr>
            ))}
          </TBody>
        </Table>
      )}
    </>
  );
}
