import { useEffect } from 'react';
import { Heart } from 'lucide-react';
import PetCard from '@/components/pets/PetCard';
import { Badge, Button, CardSkeletonGrid, EmptyState, PageHeader } from '@/components/ui';
import { useFavorites } from '@/context/FavoritesContext';
import useDocumentTitle from '@/hooks/useDocumentTitle';
import { AVAILABILITY, AVAILABILITY_LABELS, MODERATION } from '@/config/constants';
import { ROUTES } from '@/config/routes';

export default function FavoritesPage() {
  useDocumentTitle('Saved pets');
  const { favorites, loading, loadFavorites } = useFavorites();

  useEffect(() => {
    loadFavorites();
  }, [loadFavorites]);

  return (
    <>
      <PageHeader
        title="Saved pets"
        description="Pets you bookmarked to come back to later."
        actions={<Button to={ROUTES.pets} variant="outline">Browse more pets</Button>}
      />

      {loading ? <CardSkeletonGrid count={3} /> : favorites.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {favorites.map((pet) => {
            const unavailable =
              pet.moderationStatus !== MODERATION.APPROVED ||
              pet.availability !== AVAILABILITY.AVAILABLE;
            return (
              <div key={pet.id} className={unavailable ? 'relative opacity-65' : ''}>
                {unavailable && (
                  <div className="mb-2">
                    <Badge tone="amber">
                      {pet.moderationStatus !== MODERATION.APPROVED
                        ? 'Listing unavailable'
                        : AVAILABILITY_LABELS[pet.availability]}
                    </Badge>
                  </div>
                )}
                <PetCard pet={pet} />
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={Heart}
          title="No saved pets yet"
          description="Tap the heart on any pet to save it here."
        >
          <Button to={ROUTES.pets}>Browse pets</Button>
        </EmptyState>
      )}
    </>
  );
}
