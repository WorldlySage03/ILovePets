import { useState } from 'react';
import { MapPin } from 'lucide-react';
import { Modal } from '@/components/ui';
import LocationEditor from './LocationEditor';
import { useUserLocation } from '@/context/UserLocationContext';
import { cn } from '@/utils/cn';

// Button that shows the saved location and opens a dialog to change it.
export default function LocationChip({ className }) {
  const { location } = useUserLocation();
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          'inline-flex max-w-[14rem] items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50',
          className
        )}
      >
        <MapPin className="h-4 w-4 shrink-0 text-primary-600" aria-hidden="true" />
        <span className="truncate">{location ? location.label : 'Set location'}</span>
      </button>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Your location"
        description="Save where you are to get rescue alerts for animals within 3 km."
      >
        <LocationEditor onDone={() => setOpen(false)} onCancel={() => setOpen(false)} />
      </Modal>
    </>
  );
}
