import { Bird, Cat, Dog, PawPrint, Rabbit } from 'lucide-react';

const icons = { Dog, Cat, Bird, Rabbit };

// Soft background + icon colour per species (used by photo placeholders).
export const speciesTone = {
  Dog: 'bg-amber-100 text-amber-700',
  Cat: 'bg-sky-100 text-sky-700',
  Bird: 'bg-emerald-100 text-emerald-700',
  Rabbit: 'bg-rose-100 text-rose-700',
  Other: 'bg-slate-100 text-slate-600',
};

export default function SpeciesIcon({ species, className = 'h-5 w-5' }) {
  const Icon = icons[species] ?? PawPrint;
  return <Icon className={className} aria-hidden="true" />;
}
