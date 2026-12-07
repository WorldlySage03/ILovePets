import { useState } from 'react';
import { ImagePlus, X } from 'lucide-react';
import { Button, Modal, Select, Spinner, Textarea } from '@/components/ui';
import { useToast } from '@/context/ToastContext';
import { post } from '@/services/api';
import { uploadImage } from '@/services/storage';

const MAX_EVIDENCE = 3;

const REASON_OPTIONS = [
  { value: 'scam', label: 'Scam or fraud attempt' },
  { value: 'fake-listing', label: 'Fake or misleading listing' },
  { value: 'harassment', label: 'Harassment or abusive messages' },
  { value: 'inappropriate-content', label: 'Inappropriate content' },
  { value: 'animal-abuse', label: 'Animal welfare concern' },
  { value: 'other', label: 'Other issue' },
];

export default function ReportUserModal({
  open,
  onClose,
  reportedUserId,
  reportedUserName = 'this user',
  context = 'other',
  petId,
  conversationId,
  subjectLabel,
}) {
  const toast = useToast();
  const [reason, setReason] = useState(context === 'chat' ? 'harassment' : 'fake-listing');
  const [description, setDescription] = useState('');
  const [evidencePhotos, setEvidencePhotos] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [photoError, setPhotoError] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function resetAndClose() {
    setDescription('');
    setEvidencePhotos([]);
    setPhotoError('');
    setError('');
    onClose();
  }

  async function handlePhotos(event) {
    const files = Array.from(event.target.files ?? []).slice(
      0,
      MAX_EVIDENCE - evidencePhotos.length
    );
    event.target.value = '';
    if (files.length === 0) return;

    setPhotoError('');
    setUploading(true);
    try {
      const uploaded = await Promise.all(
        files.map((file) => uploadImage(file, 'reports'))
      );
      setEvidencePhotos((current) => [...current, ...uploaded].slice(0, MAX_EVIDENCE));
    } catch (err) {
      setPhotoError(err.message || 'Could not upload screenshot.');
    } finally {
      setUploading(false);
    }
  }

  function removePhoto(index) {
    setEvidencePhotos((current) => current.filter((_, idx) => idx !== index));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (description.trim().length < 10) {
      setError('Please describe what happened (at least 10 characters).');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      await post('/user-reports', {
        reportedUserId,
        context,
        ...(petId ? { petId } : {}),
        ...(conversationId ? { conversationId } : {}),
        reason,
        description: description.trim(),
        evidencePhotos,
      });
      toast.success('Report submitted. An admin will review it.');
      resetAndClose();
    } catch (err) {
      setError(err.message || 'Could not submit report. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={resetAndClose}
      title={`Report ${reportedUserName}`}
      description={
        subjectLabel
          ? `Reporting ${subjectLabel}. Only admins can see your report and screenshots.`
          : 'Send a report to admins with optional screenshot proof.'
      }
      footer={
        <>
          <Button variant="outline" onClick={resetAndClose} disabled={submitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="user-report-form"
            variant="danger"
            loading={submitting || uploading}
            loadingText={uploading ? 'Uploading proof…' : 'Submitting report…'}
          >
            Submit report
          </Button>
        </>
      }
    >
      <form id="user-report-form" onSubmit={handleSubmit} noValidate className="space-y-4">
        <Select
          label="Reason"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          options={REASON_OPTIONS}
        />

        <Textarea
          label="What happened?"
          required
          rows={4}
          value={description}
          onChange={(e) => {
            setDescription(e.target.value);
            setError('');
          }}
          error={error}
          placeholder="Describe the issue clearly (wrong listing details, scam attempt, abusive messages, etc.)."
        />

        <div>
          <p className="mb-1.5 text-sm font-medium text-slate-700">
            Screenshot or photo proof (optional, up to {MAX_EVIDENCE})
          </p>
          <div className="grid grid-cols-3 gap-2.5">
            {evidencePhotos.map((photo, index) => (
              <div key={`${index}-${photo.storagePath}`} className="relative">
                <img
                  src={photo.url}
                  alt={`Proof ${index + 1}`}
                  className="aspect-square w-full rounded-lg border border-slate-200 object-cover"
                />
                <button
                  type="button"
                  onClick={() => removePhoto(index)}
                  aria-label={`Remove proof ${index + 1}`}
                  className="absolute right-1 top-1 rounded-full bg-white p-1 text-slate-700 shadow"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            ))}
            {evidencePhotos.length < MAX_EVIDENCE && (
              <label className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-slate-300 px-2 text-center text-xs text-slate-600 hover:bg-slate-50">
                {uploading ? (
                  <Spinner size="sm" label="Uploading…" className="flex-col text-xs" />
                ) : (
                  <>
                    <ImagePlus className="h-5 w-5" aria-hidden="true" />
                    <span>Add screenshot</span>
                  </>
                )}
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  disabled={uploading}
                  onChange={handlePhotos}
                  className="sr-only"
                />
              </label>
            )}
          </div>
          {photoError && <p className="mt-1.5 text-sm text-red-600">{photoError}</p>}
        </div>
      </form>
    </Modal>
  );
}
