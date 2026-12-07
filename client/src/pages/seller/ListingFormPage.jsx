import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ImagePlus, X } from 'lucide-react';
import LocationPicker from '@/components/location/LocationPicker';
import {
  Button,
  Card,
  Checkbox,
  EmptyState,
  InlineStatus,
  Input,
  PageHeader,
  PageLoader,
  Select,
  Spinner,
  Textarea,
} from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { usePets } from '@/context/PetsContext';
import { useToast } from '@/context/ToastContext';
import useDocumentTitle from '@/hooks/useDocumentTitle';
import { getAreaCoords } from '@/data/locations';
import { GENDERS, LISTING_TYPES, MAX_PHOTOS, MEDICAL_TAGS, SPECIES } from '@/config/constants';
import { ROUTES } from '@/config/routes';
import { cn } from '@/utils/cn';
import { toGeoJSON } from '@/utils/geo';
import { uploadImage } from '@/services/storage';

const typeChoices = [
  { value: LISTING_TYPES.ADOPTION, title: 'Adoption', text: 'Free. Buyers message you on WhatsApp to adopt.' },
  { value: LISTING_TYPES.SALE, title: 'For sale', text: 'Set a price in BDT. Buyers contact you to negotiate.' },
];

function buildForm(pet, fallbackPhone = '') {
  if (!pet) {
    return {
      listingType: LISTING_TYPES.ADOPTION,
      name: '',
      species: 'Dog',
      breed: '',
      gender: 'Male',
      ageValue: '',
      ageUnit: 'months',
      location: null,
      price: '',
      contactWhatsApp: fallbackPhone,
      description: '',
      medicalRecords: [],
      photos: [],
    };
  }
  const inYears = pet.ageMonths >= 12 && pet.ageMonths % 12 === 0;
  const fallbackCoords = pet.coords || getAreaCoords(pet.city, pet.area);
  return {
    listingType: pet.listingType,
    name: pet.name,
    species: pet.species,
    breed: pet.breed,
    gender: pet.gender,
    ageValue: String(inYears ? pet.ageMonths / 12 : pet.ageMonths),
    ageUnit: inYears ? 'years' : 'months',
    location: fallbackCoords
      ? {
          city: pet.city,
          area: pet.area,
          lat: fallbackCoords.lat,
          lng: fallbackCoords.lng,
          label: pet.area && pet.city ? `${pet.area}, ${pet.city}` : pet.area || pet.city,
          placeId: pet.placeId || '',
          source: 'preset',
        }
      : null,
    price: pet.price ? String(pet.price) : '',
    contactWhatsApp: pet.contactWhatsApp || fallbackPhone,
    description: pet.description,
    medicalRecords: pet.medicalRecords,
    photos: (pet.photos ?? []).map((p) => (typeof p === 'string' ? { url: p, storagePath: p } : p)),
  };
}

// Create (/seller/listings/new) and edit (/seller/listings/:id/edit) share this form.
export default function ListingFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { user } = useAuth();
  const { getPet, addPet, updatePet } = usePets();
  const toast = useToast();

  const [existing, setExisting] = useState(null);
  const [existingLoading, setExistingLoading] = useState(isEdit);
  const [form, setForm] = useState(() => buildForm(null, user?.phone || ''));
  const [errors, setErrors] = useState({});
  const [photoError, setPhotoError] = useState('');
  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useDocumentTitle(isEdit ? 'Edit listing' : 'Add listing');

  // Fetch existing pet for edit mode.
  useEffect(() => {
    if (!isEdit) return;
    let cancelled = false;
    async function load() {
      setExistingLoading(true);
      try {
        const data = await getPet(id);
        if (!cancelled) setExisting(data);
      } catch {
        if (!cancelled) setExisting(null);
      } finally {
        if (!cancelled) setExistingLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, [id, getPet, isEdit]);

  // Initialize form from existing pet when it loads.
  useEffect(() => {
    if (existing) {
      setForm(buildForm(existing, user?.phone || ''));
    }
  }, [existing, user?.phone]);

  if (isEdit && existingLoading) {
    return (
      <PageLoader
        title="Loading listing details…"
        subtitle="Fetching your pet photos and form information."
      />
    );
  }

  if (isEdit && (!existing || existing.sellerId !== user?.id)) {
    return (
      <EmptyState title="Listing not found" description="This listing does not exist or belongs to another seller.">
        <Button to={ROUTES.seller.listings}>Back to my listings</Button>
      </EmptyState>
    );
  }

  const isSale = form.listingType === LISTING_TYPES.SALE;

  function setField(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  }

  function toggleMedical(tag, checked) {
    setField(
      'medicalRecords',
      checked ? [...form.medicalRecords, tag] : form.medicalRecords.filter((item) => item !== tag)
    );
  }

  async function handlePhotos(event) {
    const files = Array.from(event.target.files ?? []).slice(0, MAX_PHOTOS - form.photos.length);
    event.target.value = '';
    if (files.length === 0) return;
    setPhotoError('');
    setUploadingPhotos(true);
    try {
      const added = await Promise.all(files.map((file) => uploadImage(file, 'pets')));
      setForm((current) => ({ ...current, photos: [...current.photos, ...added].slice(0, MAX_PHOTOS) }));
    } catch (error) {
      setPhotoError(error.message);
    } finally {
      setUploadingPhotos(false);
    }
  }

  function removePhoto(index) {
    setField(
      'photos',
      form.photos.filter((_, position) => position !== index)
    );
  }

  function validate() {
    const next = {};
    if (form.name.trim().length < 2) next.name = 'Enter the pet name.';
    if (!form.breed.trim()) next.breed = 'Enter the breed (or "Local mix").';
    if (!(Number(form.ageValue) > 0)) next.ageValue = 'Enter the age.';
    if (!form.location) next.location = 'Choose the pet location.';
    if (isSale && !(Number(form.price) > 0)) next.price = 'Enter a price in BDT.';
    if (!form.contactWhatsApp.trim()) next.contactWhatsApp = 'Enter a WhatsApp / phone number.';
    if (form.description.trim().length < 20) next.description = 'Write at least 20 characters about the pet.';
    return next;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const next = validate();
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const age = Number(form.ageValue);
    const loc = form.location;

    const data = {
      title: form.name.trim(),
      species: form.species.toLowerCase(),
      breed: form.breed.trim(),
      gender: form.gender.toLowerCase(),
      ageMonths: form.ageUnit === 'years' ? Math.round(age * 12) : Math.round(age),
      listingType: form.listingType,
      price: isSale ? Number(form.price) : null,
      description: form.description.trim(),
      medicalRecords: form.medicalRecords.map((tag) => tag.toLowerCase().replace(' ', '-')),
      photos: form.photos.map((item) =>
        typeof item === 'string' ? { url: item, storagePath: item } : item
      ),
      contactWhatsApp: form.contactWhatsApp.trim(),
      location: {
        type: 'Point',
        coordinates: toGeoJSON(loc),
        address: loc.area || loc.label || '',
        city: loc.city || '',
        ...(loc.placeId ? { placeId: loc.placeId } : {}),
      },
    };

    setSubmitting(true);
    try {
      if (isEdit) {
        const updated = await updatePet(existing.id, data);
        toast.success(
          updated?.isApprovedByAdmin
            ? 'Listing updated and approved by AI check!'
            : 'Listing updated and sent to an admin for review.'
        );
      } else {
        const created = await addPet(data);
        toast.success(
          created?.isApprovedByAdmin
            ? 'Listing passed AI check and is now live!'
            : 'Listing submitted. It will appear publicly once an admin approves it.'
        );
      }
      navigate(ROUTES.seller.listings);
    } catch (error) {
      toast.error(error.message || 'Could not save listing. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <Link to={ROUTES.seller.listings} className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-primary-700">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to my listings
      </Link>
      <PageHeader
        title={isEdit ? `Edit ${existing?.name}` : 'Add a listing'}
        description="Listings are checked automatically by AI; flagged or uncertain posts wait for admin review."
      />

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        <Card>
          <h2 className="text-lg font-semibold text-slate-900">Listing type</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {typeChoices.map((choice) => {
              const active = form.listingType === choice.value;
              return (
                <button
                  key={choice.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setField('listingType', choice.value)}
                  className={cn(
                    'rounded-xl border p-4 text-left',
                    active ? 'border-primary-600 bg-primary-50' : 'border-slate-300 bg-white hover:bg-slate-50'
                  )}
                >
                  <span className="block font-semibold text-slate-900">{choice.title}</span>
                  <span className="mt-0.5 block text-sm text-slate-600">{choice.text}</span>
                </button>
              );
            })}
          </div>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold text-slate-900">About the pet</h2>
          <div className="mt-4 grid gap-5 sm:grid-cols-2">
            <Input label="Name" required value={form.name} onChange={(event) => setField('name', event.target.value)} error={errors.name} />
            <Select label="Species" required value={form.species} onChange={(event) => setField('species', event.target.value)} options={SPECIES} />
            <Input label="Breed" required value={form.breed} onChange={(event) => setField('breed', event.target.value)} error={errors.breed} placeholder="For example: Persian, Local mix" />
            <Select label="Gender" required value={form.gender} onChange={(event) => setField('gender', event.target.value)} options={GENDERS} />

            <div>
              <label htmlFor="age-value" className="mb-1.5 block text-sm font-medium text-slate-700">
                Age<span className="ml-0.5 text-red-600" aria-hidden="true">*</span>
              </label>
              <div className="flex gap-2">
                <input
                  id="age-value"
                  type="number"
                  min="1"
                  value={form.ageValue}
                  onChange={(event) => setField('ageValue', event.target.value)}
                  aria-invalid={errors.ageValue ? 'true' : undefined}
                  className={cn(
                    'block w-full min-w-0 rounded-lg border bg-white px-3 py-2 text-sm',
                    errors.ageValue ? 'border-red-400' : 'border-slate-300'
                  )}
                />
                <select
                  aria-label="Age unit"
                  value={form.ageUnit}
                  onChange={(event) => setField('ageUnit', event.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="months">months</option>
                  <option value="years">years</option>
                </select>
              </div>
              {errors.ageValue && <p className="mt-1.5 text-sm text-red-600">{errors.ageValue}</p>}
            </div>

            {isSale ? (
              <Input
                label="Price (BDT)"
                required
                type="number"
                min="1"
                value={form.price}
                onChange={(event) => setField('price', event.target.value)}
                error={errors.price}
                placeholder="For example: 12000"
              />
            ) : (
              <div className="hidden sm:block" />
            )}

            <Textarea
              className="sm:col-span-2"
              label="Description"
              required
              value={form.description}
              onChange={(event) => setField('description', event.target.value)}
              error={errors.description}
              placeholder="Temperament, habits, diet, reason for rehoming, anything a new owner should know."
            />
          </div>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold text-slate-900">Location</h2>
          <p className="mt-1 text-sm text-slate-500">
            Pin where the pet is located or choose a city and area.
          </p>
          <div className="mt-4">
            <LocationPicker
              value={form.location}
              onChange={(nextLoc) => setField('location', nextLoc)}
              error={errors.location}
            />
          </div>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold text-slate-900">Medical records</h2>
          <p className="mt-1 text-sm text-slate-500">Shown as tags on the pet card. Only tick what you can prove.</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {MEDICAL_TAGS.map((tag) => (
              <Checkbox
                key={tag}
                label={tag}
                checked={form.medicalRecords.includes(tag)}
                onChange={(event) => toggleMedical(tag, event.target.checked)}
              />
            ))}
          </div>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold text-slate-900">Photos</h2>
          <p className="mt-1 text-sm text-slate-500">
            Up to {MAX_PHOTOS} photos (max 5 MB each, uploaded to Cloudinary). The first one is the cover.
          </p>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {form.photos.map((photo, index) => {
              const photoUrl = typeof photo === 'string' ? photo : photo.url;
              return (
                <div key={`${index}-${photoUrl.slice(-16)}`} className="relative">
                  <img src={photoUrl} alt={`Pet photo ${index + 1}`} className="aspect-square w-full rounded-lg object-cover" />
                  <button
                    type="button"
                    onClick={() => removePhoto(index)}
                    aria-label={`Remove photo ${index + 1}`}
                    className="absolute right-1.5 top-1.5 rounded-full bg-white p-1 text-slate-700 shadow"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              );
            })}
            {form.photos.length < MAX_PHOTOS && (
              <label className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-slate-300 text-sm text-slate-600 hover:bg-slate-50">
                {uploadingPhotos ? (
                  <Spinner size="sm" label="Uploading…" className="flex-col text-xs" />
                ) : (
                  <>
                    <ImagePlus className="h-6 w-6" aria-hidden="true" />
                    <span>Add photo</span>
                  </>
                )}
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  disabled={uploadingPhotos}
                  onChange={handlePhotos}
                  className="sr-only"
                />
              </label>
            )}
          </div>
          {photoError && <p className="mt-2 text-sm text-red-600">{photoError}</p>}
        </Card>

        <Input
          label="WhatsApp / contact number"
          required
          type="tel"
          value={form.contactWhatsApp}
          onChange={(event) => setField('contactWhatsApp', event.target.value)}
          error={errors.contactWhatsApp}
          placeholder="01XXXXXXXXX"
          hint="Buyers contact you on this number via WhatsApp or phone."
        />

        {(submitting || uploadingPhotos) && (
          <InlineStatus
            title={
              uploadingPhotos
                ? 'Uploading pet photos…'
                : isEdit
                  ? 'Updating listing & running AI review…'
                  : 'Submitting listing & running AI verification…'
            }
            subtitle={
              uploadingPhotos
                ? 'Compressing and saving your images to cloud storage.'
                : 'Gemini AI is inspecting photos and listing details so verified posts go live fast.'
            }
          />
        )}

        <div className="flex flex-col-reverse gap-3 sm:flex-row">
          <Button to={ROUTES.seller.listings} variant="outline" size="lg" disabled={submitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            size="lg"
            loading={submitting || uploadingPhotos}
            loadingText={uploadingPhotos ? 'Uploading photos…' : isEdit ? 'Updating & verifying…' : 'Posting & verifying…'}
          >
            {isEdit ? 'Save and send for review' : 'Submit listing'}
          </Button>
        </div>
      </form>
    </>
  );
}
