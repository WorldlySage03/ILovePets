import { Heart } from 'lucide-react';
import PetCard from '@/components/pets/PetCard';
import { Button, EmptyState, PageHeader } from '@/components/ui';
import { useFavorites } from '@/context/FavoritesContext';
import { usePets } from '@/context/PetsContext';
import useDocumentTitle from '@/hooks/useDocumentTitle';
import { ROUTES } from '@/config/routes';

export default function FavoritesPage() {
  useDocumentTitle('Saved pets');
  const { favoriteIds } = useFavorites();
  const { publicPets } = usePets();

  // Pets that were hidden, adopted or sold disappear from the list automatically.
  const saved = publicPets.filter((pet) => favoriteIds.includes(pet.id));

  return (
    <>
      <PageHeader
        title="Saved pets"
        description="Pets you bookmarked to come back to later."
        actions={<Button to={ROUTES.pets} variant="outline">Browse more pets</Button>}
      />

      {saved.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {saved.map((pet) => (
            <PetCard key={pet.id} pet={pet} />
          ))}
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
