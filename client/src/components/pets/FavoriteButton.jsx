import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { Button } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { useFavorites } from '@/context/FavoritesContext';
import { useToast } from '@/context/ToastContext';
import { ROLES } from '@/config/constants';
import { ROUTES } from '@/config/routes';
import { cn } from '@/utils/cn';

// variant="icon": round heart for cards. variant="button": labelled button for the details page.
export default function FavoriteButton({ petId, variant = 'icon', className }) {
  const { user } = useAuth();
  const { isFavorite, toggleFavorite } = useFavorites();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [toggling, setToggling] = useState(false);
  const saved = isFavorite(petId);

  async function handleClick() {
    if (!user) {
      toast.info('Log in to save pets to your favorites.');
      navigate(ROUTES.login, { state: { from: location } });
      return;
    }
    if (user.role !== ROLES.BUYER) {
      toast.info('Saving pets is available for adopter / buyer accounts.');
      return;
    }
    setToggling(true);
    try {
      const added = await toggleFavorite(petId);
      if (added === null) return;
      toast.success(added ? 'Saved to your favorites.' : 'Removed from your favorites.');
    } catch {
      toast.error('Could not update favorites. Please try again.');
    } finally {
      setToggling(false);
    }
  }

  const heart = (
    <Heart className={cn('h-5 w-5', saved ? 'fill-red-500 text-red-500' : 'text-slate-600')} aria-hidden="true" />
  );

  if (variant === 'button') {
    return (
      <Button
        variant="outline"
        onClick={handleClick}
        aria-pressed={saved}
        disabled={toggling}
        className={className}
      >
        {heart}
        {saved ? 'Saved' : 'Save to favorites'}
      </Button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={saved}
      disabled={toggling}
      aria-label={saved ? 'Remove from favorites' : 'Save to favorites'}
      className={cn(
        'flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white shadow-sm hover:bg-slate-50',
        className
      )}
    >
      {heart}
    </button>
  );
}
