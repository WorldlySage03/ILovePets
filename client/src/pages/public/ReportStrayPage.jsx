import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { BellRing, CircleCheck, ImagePlus, Trash2 } from 'lucide-react';
import LocationPicker from '@/components/location/LocationPicker';
import SpeciesIcon from '@/components/pets/SpeciesIcon';
import { Button, Card, InlineStatus, Input, PageHeader, Spinner, Textarea } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { useNotifications } from '@/context/NotificationContext';
import { useReports } from '@/context/ReportsContext';
import { useUserLocation } from '@/context/UserLocationContext';
import { useToast } from '@/context/ToastContext';
import useDocumentTitle from '@/hooks/useDocumentTitle';
import { RESCUE_ALERT_RADIUS_KM, STRAY_ANIMALS, URGENCY_LEVELS } from '@/config/constants';
import { ROUTES } from '@/config/routes';
import { cn } from '@/utils/cn';
import { uploadImage } from '@/services/storage';
import { isBdPhone } from '@/utils/validators';

const choiceClass = (active) =>
  cn(
    'rounded-lg border p-3 text-left text-sm',
    active ? 'border-primary-600 bg-primary-50 text-primary-900' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
  );

export default function ReportStrayPage() {
  useDocumentTitle('Report a stray');
  const { user } = useAuth();
  const navigate = useNavigate();
  const routerLocation = useLocation();
  const { addReport } = useReports();
  const { location: savedLocation } = useUserLocation();
  const { countPeopleToAlert } = useNotifications();
  const toast = useToast();

  const [form, setForm] = useState({
    animal: 'Dog',
    urgency: 'medium',
    landmark: '',
    description: '',
    name: user?.name ?? '',
    phone: user?.phone ?? '',
  });
  const [animalLocation, setAnimalLocation] = useState(null);
  const [photo, setPhoto] = useState(null);
  const [photoError, setPhotoError] = useState('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const toAlert = animalLocation ? countPeopleToAlert(animalLocation) : null;

  function setField(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  }

  async function handlePhoto(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!user) {
      setPhotoError('Please log in first to upload a photo, or submit your report after logging in.');
      return;
    }
    setPhotoError('');
    setUploadingPhoto(true);
    try {
      setPhoto(await uploadImage(file, 'strays'));
    } catch (error) {
      setPhotoError(error.message);
    } finally {
      setUploadingPhoto(false);
    }
  }

  function validate() {
    const next = {};
    if (!animalLocation) next.location = 'Choose where the animal is.';
    if (form.description.trim().length < 10) next.description = 'Please describe the animal and its condition (at least 10 characters).';
    if (!form.name.trim()) next.name = 'Enter your name.';
    if (!isBdPhone(form.phone)) next.phone = 'Enter a valid Bangladeshi mobile number, for example 01712345678.';
    return next;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!user) {
      toast.info('Log in to submit a stray report.');
      navigate(ROUTES.login, { state: { from: routerLocation } });
      return;
    }
    const next = validate();
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const notified = countPeopleToAlert(animalLocation);
    setSubmitting(true);
    try {
      const report = await addReport({
        animal: form.animal,
        urgency: form.urgency,
        location: animalLocation,
        landmark: form.landmark.trim(),
        description: form.description.trim(),
        photo,
        reporterId: user?.id ?? null,
        reporterName: form.name.trim(),
        reporterPhone: form.phone.trim(),
      });
      setSubmitted({ report, notified });
      window.scrollTo(0, 0);
    } catch (error) {
      toast.error(error.message || 'Could not submit report. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  function handleReset() {
    setSubmitted(null);
    setAnimalLocation(null);
    setPhoto(null);
    setPhotoError('');
    setErrors({});
    setForm({
      animal: 'Dog',
      urgency: 'medium',
      landmark: '',
      description: '',
      name: user?.name ?? '',
      phone: user?.phone ?? '',
    });
  }

  if (submitted) {
    const { report, notified } = submitted;
    return (
      <div className="container-page py-16">
        <Card className="mx-auto max-w-xl text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <CircleCheck className="h-8 w-8" aria-hidden="true" />
          </span>
          <h1 className="mt-5 text-2xl font-bold text-slate-900">Report submitted</h1>
          <p className="mt-2 text-slate-600">
            Thank you for speaking up for this animal. The rescue team has been notified and you can follow progress
            at any time.
          </p>
          <p className="mt-4 text-sm text-slate-500">
            Reference: <span className="font-mono font-medium text-slate-900">{report.id.toUpperCase()}</span>
          </p>

          <p className="mt-5 flex items-start justify-center gap-2 rounded-lg bg-primary-50 p-4 text-left text-sm text-primary-900">
            <BellRing className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            {notified > 0
              ? `${notified} ${notified === 1 ? 'person' : 'people'} within ${RESCUE_ALERT_RADIUS_KM} km of this spot ${
                  notified === 1 ? 'was' : 'were'
                } alerted.`
              : `No registered users are within ${RESCUE_ALERT_RADIUS_KM} km of this spot yet, so the rescue team will handle it.`}
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Button to={ROUTES.rescueDetails(report.id)}>Track this report</Button>
            <Button variant="outline" onClick={handleReset}>
              Report another animal
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="container-page py-10">
      <PageHeader
        title="Report a street animal"
        description="Found an injured, lost or abandoned animal? Tell us where it is and we will track the rescue."
      />

      <form onSubmit={handleSubmit} noValidate className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="min-w-0 space-y-6">
          <Card>
            <h2 className="text-lg font-semibold text-slate-900">1. What did you see?</h2>

            <fieldset className="mt-4">
              <legend className="mb-2 text-sm font-medium text-slate-700">Animal</legend>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {STRAY_ANIMALS.map((animal) => (
                  <button
                    key={animal}
                    type="button"
                    aria-pressed={form.animal === animal}
                    onClick={() => setField('animal', animal)}
                    className={cn(choiceClass(form.animal === animal), 'flex items-center gap-2')}
                  >
                    <SpeciesIcon species={animal} />
                    {animal}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset className="mt-5">
              <legend className="mb-2 text-sm font-medium text-slate-700">Urgency</legend>
              <div className="grid gap-3 sm:grid-cols-3">
                {URGENCY_LEVELS.map((level) => (
                  <button
                    key={level.value}
                    type="button"
                    aria-pressed={form.urgency === level.value}
                    onClick={() => setField('urgency', level.value)}
                    className={choiceClass(form.urgency === level.value)}
                  >
                    <span className="block font-semibold">{level.label}</span>
                    <span className="mt-1 block text-xs text-slate-500">{level.description}</span>
                  </button>
                ))}
              </div>
            </fieldset>

            <Textarea
              className="mt-5"
              label="Description"
              required
              value={form.description}
              onChange={(event) => setField('description', event.target.value)}
              error={errors.description}
              placeholder="Describe the animal, its condition and anything that helps the rescuers."
            />

            <div className="mt-5">
              <p className="mb-1.5 text-sm font-medium text-slate-700">Photo (optional)</p>
              {photo ? (
                <div className="flex flex-wrap items-center gap-4">
                  <img
                    src={typeof photo === 'string' ? photo : photo.url}
                    alt="Preview of the reported animal"
                    className="h-24 w-24 rounded-lg object-cover"
                  />
                  <Button variant="dangerOutline" size="sm" onClick={() => setPhoto(null)}>
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    Remove photo
                  </Button>
                </div>
              ) : (
                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 px-4 py-6 text-sm text-slate-600 hover:bg-slate-50">
                  {uploadingPhoto ? (
                    <Spinner size="sm" label="Uploading photo…" />
                  ) : (
                    <>
                      <ImagePlus className="h-5 w-5" aria-hidden="true" />
                      <span>Choose a photo (optional, max 5 MB)</span>
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    disabled={uploadingPhoto}
                    onChange={handlePhoto}
                    className="sr-only"
                  />
                </label>
              )}
              {photoError && <p className="mt-1.5 text-sm text-red-600">{photoError}</p>}
            </div>
          </Card>

          <Card>
            <h2 className="text-lg font-semibold text-slate-900">2. Where is the animal?</h2>
            <div className="mt-4 space-y-4">
              {savedLocation && (
                <Button variant="outline" size="sm" onClick={() => setAnimalLocation(savedLocation)}>
                  Use my saved location ({savedLocation.label})
                </Button>
              )}
              <LocationPicker value={animalLocation} onChange={setAnimalLocation} error={errors.location} />
              <Input
                label="Landmark or directions"
                value={form.landmark}
                onChange={(event) => setField('landmark', event.target.value)}
                placeholder="For example: in front of the pharmacy, near the bus stop"
              />
            </div>
          </Card>

          <Card>
            <h2 className="text-lg font-semibold text-slate-900">3. Your contact details</h2>
            <p className="mt-1 text-sm text-slate-500">Only logged-in users can see your phone number.</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Input
                label="Your name"
                required
                value={form.name}
                onChange={(event) => setField('name', event.target.value)}
                error={errors.name}
                autoComplete="name"
              />
              <Input
                label="Mobile number"
                required
                type="tel"
                value={form.phone}
                onChange={(event) => setField('phone', event.target.value)}
                error={errors.phone}
                placeholder="01XXXXXXXXX"
                autoComplete="tel"
              />
            </div>
          </Card>

          {(submitting || uploadingPhoto) && (
            <InlineStatus
              title={uploadingPhoto ? 'Uploading animal photo…' : 'Submitting stray rescue report…'}
              subtitle={
                uploadingPhoto
                  ? 'Saving photo to cloud storage.'
                  : 'Saving report location and sending nearby rescue alerts.'
              }
            />
          )}

          <Button
            type="submit"
            size="lg"
            className="w-full sm:w-auto"
            loading={submitting || uploadingPhoto}
            loadingText={uploadingPhoto ? 'Uploading photo…' : 'Submitting report…'}
          >
            Submit report
          </Button>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <Card className="border-primary-200 bg-primary-50">
            <h2 className="flex items-center gap-2 font-semibold text-primary-900">
              <BellRing className="h-5 w-5" aria-hidden="true" />
              Nearby people are alerted
            </h2>
            <p className="mt-2 text-sm text-primary-900">
              Everyone with alerts on and a saved location within {RESCUE_ALERT_RADIUS_KM} km of the animal gets a
              notification.
            </p>
            <p className="mt-3 rounded-lg bg-white px-3 py-2 text-sm font-medium text-slate-800">
              {toAlert === null
                ? 'Choose a location to see how many people will be alerted.'
                : toAlert > 0
                  ? `About ${toAlert} ${toAlert === 1 ? 'person' : 'people'} will be alerted.`
                  : 'No registered users nearby yet. The rescue team will still be notified.'}
            </p>
          </Card>

          <Card>
            <h2 className="font-semibold text-slate-900">Before you report</h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-slate-600">
              <li>Keep a safe distance from injured or frightened animals.</li>
              <li>Do not feed an injured animal.</li>
              <li>Stay nearby if you can, so rescuers can find it.</li>
            </ul>
            {!user && (
              <p className="mt-3 text-sm text-slate-600">
                Have an account?{' '}
                <Link to={ROUTES.login} className="font-medium text-primary-700 hover:underline">
                  Log in
                </Link>{' '}
                to track your reports.
              </p>
            )}
          </Card>
        </aside>
      </form>
    </div>
  );
}
