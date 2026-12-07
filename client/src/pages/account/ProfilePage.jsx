import { useState } from 'react';
import { Badge, Button, Card, Input, PageHeader, Switch } from '@/components/ui';
import LocationEditor from '@/components/location/LocationEditor';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import useDocumentTitle from '@/hooks/useDocumentTitle';
import { ROLES, ROLE_LABELS, RESCUE_ALERT_RADIUS_KM } from '@/config/constants';
import { isBdPhone } from '@/utils/validators';

export default function ProfilePage() {
  useDocumentTitle('Profile & location');
  const { user, updateProfile } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({ name: user.name, phone: user.phone });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const changed = form.name.trim() !== user.name || form.phone.trim() !== user.phone;

  function setField(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  }

  async function handleSave(event) {
    event.preventDefault();
    const next = {};
    if (form.name.trim().length < 2) next.name = 'Enter your name.';
    if (!isBdPhone(form.phone)) next.phone = 'Enter a valid Bangladeshi mobile number.';
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    setSubmitting(true);
    try {
      await updateProfile({ name: form.name.trim(), phone: form.phone.trim() });
      toast.success('Profile updated.');
    } catch {
      toast.error('Could not update profile. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleAlertsChange(enabled) {
    try {
      await updateProfile({
        notificationPrefs: { nearbyRescue: enabled },
      });
      toast.info(enabled ? 'Rescue alerts are on.' : 'Rescue alerts are off.');
    } catch {
      toast.error('Could not update alert preferences. Please try again.');
    }
  }

  return (
    <>
      <PageHeader title="Profile & location" description="Manage your details, saved location and rescue alerts." />

      <div className="space-y-6">
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-slate-900">Your details</h2>
            <Badge tone="green">{ROLE_LABELS[user.role]}</Badge>
          </div>
          <form onSubmit={handleSave} noValidate className="mt-5 grid gap-5 sm:grid-cols-2">
            <Input
              label="Name"
              value={form.name}
              onChange={(event) => setField('name', event.target.value)}
              error={errors.name}
              autoComplete="name"
            />
            <Input
              label="Mobile number"
              type="tel"
              value={form.phone}
              onChange={(event) => setField('phone', event.target.value)}
              error={errors.phone}
              hint={user.role === ROLES.SELLER ? 'Buyers contact you on this number.' : undefined}
              autoComplete="tel"
            />
            <Input label="Email" value={user.email} disabled hint="Email cannot be changed here." className="sm:col-span-2" />
            <div className="sm:col-span-2">
              <Button type="submit" disabled={!changed} loading={submitting} loadingText="Saving…">
                Save changes
              </Button>
            </div>
          </form>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold text-slate-900">Saved location</h2>
          <p className="mt-1 text-sm text-slate-600">
            Choose where you usually are. We use it to alert you about animals within {RESCUE_ALERT_RADIUS_KM} km.
          </p>
          <div className="mt-5">
            <LocationEditor />
          </div>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold text-slate-900">Rescue alerts</h2>
          <div className="mt-4">
            <Switch
              checked={user.notificationPrefs?.nearbyRescue !== false}
              onChange={handleAlertsChange}
              label={`Alert me about animals within ${RESCUE_ALERT_RADIUS_KM} km`}
              description="You will see them in the bell menu and on the Rescue alerts page. Reports you submit yourself never alert you."
            />
          </div>
        </Card>
      </div>
    </>
  );
}
