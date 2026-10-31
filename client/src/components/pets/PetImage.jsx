import SpeciesIcon, { speciesTone } from './SpeciesIcon';
import { cn } from '@/utils/cn';

// Shows an uploaded photo, or a species-tinted placeholder when there is none.
export default function PetImage({ pet, index = 0, className, iconClassName = 'h-12 w-12' }) {
  const src = pet.photos?.[index];

  if (src) {
    return (
      <img
        src={src}
        alt={`${pet.name}, ${pet.breed}`}
        loading="lazy"
        className={cn('w-full object-cover', className)}
      />
    );
  }

  return (
    <div
      className={cn('flex w-full items-center justify-center', speciesTone[pet.species] ?? speciesTone.Other, className)}
      role="img"
      aria-label={`${pet.name}, ${pet.species}`}
    >
      <SpeciesIcon species={pet.species} className={iconClassName} />
    </div>
  );
}
