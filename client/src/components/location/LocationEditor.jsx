import { useState } from 'react';
import { Button } from '@/components/ui';
import LocationPicker from './LocationPicker';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { useUserLocation } from '@/context/UserLocationContext';
import { RESCUE_ALERT_RADIUS_KM } from '@/config/constants';

// Picker + save/remove buttons for the user's saved location.
// Used in the navbar dialog and on the profile page.
export default function LocationEditor({ onDone, onCancel }) {
  const { user } = useAuth();
  const { location, saveLocation, clearLocation } = useUserLocation();
  const toast = useToast();
  const [draft, setDraft] = useState(location);

  const [saving, setSaving] = useState(false);

  const unchanged = draft && location && draft.lat === location.lat && draft.lng === location.lng;

  async function handleSave() {
    setSaving(true);
    try {
      await saveLocation(draft);
      toast.success(
        user
          ? `Location saved. You will get rescue alerts within ${RESCUE_ALERT_RADIUS_KM} km.`
          : 'Location saved on this device. Log in to receive rescue alerts.'
      );
      onDone?.();
    } catch {
      toast.error('Could not save location. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  async function handleRemove() {
    setSaving(true);
    try {
      await clearLocation();
      setDraft(null);
      toast.info('Saved location removed.');
      onDone?.();
    } catch {
      toast.error('Could not remove location. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <LocationPicker value={draft} onChange={setDraft} />

      <p className="text-sm text-slate-500">
        Your saved location is only used to find rescue reports within {RESCUE_ALERT_RADIUS_KM} km of you and to
        sort pets by distance. It is never shown to other people.
      </p>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        {onCancel && (
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
        {location && (
          <Button variant="dangerOutline" onClick={handleRemove} disabled={saving}>
            Remove location
          </Button>
        )}
        <Button onClick={handleSave} disabled={!draft || unchanged} loading={saving} loadingText="Saving…">
          Save location
        </Button>
      </div>
    </div>
  );
}
