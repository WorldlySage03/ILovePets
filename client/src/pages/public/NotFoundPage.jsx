import { PawPrint } from 'lucide-react';
import { Button, EmptyState } from '@/components/ui';
import useDocumentTitle from '@/hooks/useDocumentTitle';
import { ROUTES } from '@/config/routes';

export default function NotFoundPage() {
  useDocumentTitle('Page not found');

  return (
    <div className="container-page py-20">
      <EmptyState
        icon={PawPrint}
        title="404: this page ran away"
        description="The page you are looking for does not exist or has moved."
      >
        <Button to={ROUTES.home}>Go to homepage</Button>
        <Button to={ROUTES.pets} variant="outline">
          Browse pets
        </Button>
      </EmptyState>
    </div>
  );
}
