import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ImagePlus, X } from 'lucide-react';
import {
  Button,
  Card,
  Checkbox,
  EmptyState,
  Input,
  PageHeader,
  Select,
  Textarea,
} from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { usePets } from '@/context/PetsContext';
import { useToast } from '@/context/ToastContext';
import useDocumentTitle from '@/hooks/useDocumentTitle';
import { CITIES, getAreas } from '@/data/locations';
import { GENDERS, LISTING_TYPES, MAX_PHOTOS, MEDICAL_TAGS, MODERATION, SPECIES } from '@/config/constants';
import { ROUTES } from '@/config/routes';
import { cn } from '@/utils/cn';
import { resizeImage } from '@/utils/image';

const typeChoices = [
  { value: LISTING_TYPES.ADOPTION, title: 'Adoption', text: 'Free. Buyers message you on WhatsApp to adopt.' },
  { value: LISTING_TYPES.SALE, title: 'For sale', text: 'Set a price in BDT. Buyers contact you to negotiate.' },
];

function buildForm(pet) {
  if (!pet) {
    return {
      listingType: LISTING_TYPES.ADOPTION,
      name: '',
      species: 'Dog',
      breed: '',
      gender: 'Male',
      ageValue: '',
      ageUnit: 'months',
      city: '',
      area: '',
      price: '',
      description: '',
      medicalRecords: [],
      photos: [],
    };
  }
  const inYears = pet.ageMonths >= 12 && pet.ageMonths % 12 === 0;
  return {
    listingType: pet.listingType,
    name: pet.name,
    species: pet.species,
    breed: pet.breed,
    gender: pet.gender,
    ageValue: String(inYears ? pet.ageMonths / 12 : pet.ageMonths),
    ageUnit: inYears ? 'years' : 'months',
    city: pet.city,
    area: pet.area,
    price: pet.price ? String(pet.price) : '',
    description: pet.description,
    medicalRecords: pet.medicalRecords,
    photos: pet.photos ?? [],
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

  const existing = isEdit ? getPet(id) : null;
  const [form, setForm] = useState(() => buildForm(existing));
  const [errors, setErrors] = useState({});
  const [photoError, setPhotoError] = useState('');

  useDocumentTitle(isEdit ? 'Edit listing' : 'Add listing');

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
    try {
      const added = await Promise.all(files.map((file) => resizeImage(file)));
      setForm((current) => ({ ...current, photos: [...current.photos, ...added].slice(0, MAX_PHOTOS) }));
    } catch (error) {
      setPhotoError(error.message);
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
    if (!form.city) next.city = 'Choose a city.';
    if (form.city && !form.area) next.area = 'Choose an area.';
    if (isSale && !(Number(form.price) > 0)) next.price = 'Enter a price in BDT.';
    if (form.description.trim().length < 20) next.description = 'Write at least 20 characters about the pet.';
    return next;
  }

  function handleSubmit(event) {
    event.preventDefault();
    const next = validate();
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const age = Number(form.ageValue);
    const data = {
      name: form.name.trim(),
      species: form.species,
      breed: form.breed.trim(),
      gender: form.gender,
      ageMonths: form.ageUnit === 'years' ? Math.round(age * 12) : Math.round(age),
      city: form.city,
      area: form.area,
      listingType: form.listingType,
      price: isSale ? Number(form.price) : null,
      description: form.description.trim(),
      medicalRecords: form.medicalRecords,
      photos: form.photos,
    };

    if (isEdit) {
      // Any edit goes back to the admin for review.
      updatePet(existing.id, { ...data, moderationStatus: MODERATION.PENDING });
      toast.success('Listing updated and sent to an admin for review.');
    } else {
      addPet(data, user);
      toast.success('Listing submitted. It will appear publicly once an admin approves it.');
    }
    navigate(ROUTES.seller.listings);
  }

  return (
    <>
      <Link to={ROUTES.seller.listings} className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-primary-700">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to my listings
      </Link>
      <PageHeader
        title={isEdit ? `Edit ${existing.name}` : 'Add a listing'}
        description="One form for both adoption and sale listings. Admins review every listing before it goes live."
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
                    'block w-full rounded-lg border bg-white px-3 py-2 text-sm',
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

            <Select
              label="City"
              required
              value={form.city}
              onChange={(event) => {
                setField('city', event.target.value);
                setField('area', '');
              }}
              options={CITIES}
              placeholder="Select city"
              error={errors.city}
            />
            <Select
              label="Area"
              required
              value={form.area}
              onChange={(event) => setField('area', event.target.value)}
              options={getAreas(form.city).map((area) => area.name)}
              placeholder={form.city ? 'Select area' : 'Choose a city first'}
              disabled={!form.city}
              error={errors.area}
            />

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
          <p className="mt-1 text-sm text-slate-500">Up to {MAX_PHOTOS} photos. The first one is the cover.</p>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {form.photos.map((photo, index) => (
              <div key={`${index}-${photo.slice(-16)}`} className="relative">
                <img src={photo} alt={`Pet photo ${index + 1}`} className="aspect-square w-full rounded-lg object-cover" />
                <button
                  type="button"
                  onClick={() => removePhoto(index)}
                  aria-label={`Remove photo ${index + 1}`}
                  className="absolute right-1.5 top-1.5 rounded-full bg-white p-1 text-slate-700 shadow"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ))}
            {form.photos.length < MAX_PHOTOS && (
              <label className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-slate-300 text-sm text-slate-600 hover:bg-slate-50">
                <ImagePlus className="h-6 w-6" aria-hidden="true" />
                Add photo
                <input type="file" accept="image/*" multiple onChange={handlePhotos} className="sr-only" />
              </label>
            )}
          </div>
          {photoError && <p className="mt-2 text-sm text-red-600">{photoError}</p>}
        </Card>

        <p className="text-sm text-slate-600">
          Buyers will contact you on <strong>{user.phone}</strong>. Change it from your profile.
        </p>

        <div className="flex flex-col-reverse gap-3 sm:flex-row">
          <Button to={ROUTES.seller.listings} variant="outline" size="lg">
            Cancel
          </Button>
          <Button type="submit" size="lg">
            {isEdit ? 'Save and send for review' : 'Submit for approval'}
          </Button>
        </div>
      </form>
    </>
  );
}
