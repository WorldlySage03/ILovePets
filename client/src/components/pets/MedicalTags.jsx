import { ShieldCheck } from 'lucide-react';

// Medical record tags (vaccinated, dewormed, ...). `limit` shows the first N and a "+n" chip.
export default function MedicalTags({ tags = [], limit }) {
  if (tags.length === 0) {
    return <p className="text-xs text-slate-400">No medical records added</p>;
  }

  const shown = limit ? tags.slice(0, limit) : tags;
  const extra = tags.length - shown.length;

  return (
    <ul className="flex flex-wrap gap-1.5">
      {shown.map((tag) => (
        <li
          key={tag}
          className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-800"
        >
          <ShieldCheck className="h-3 w-3" aria-hidden="true" />
          {tag}
        </li>
      ))}
      {extra > 0 && (
        <li className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600">+{extra}</li>
      )}
    </ul>
  );
}
