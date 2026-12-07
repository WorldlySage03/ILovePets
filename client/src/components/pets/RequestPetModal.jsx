import { useState } from 'react';
import { Button, Modal, Textarea } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { useRequests } from '@/context/RequestsContext';
import { useToast } from '@/context/ToastContext';
import { LISTING_TYPES } from '@/config/constants';

// Dialog for sending an adoption / purchase request to the seller.
export default function RequestPetModal({ pet, open, onClose }) {
  const { user } = useAuth();
  const { createRequest } = useRequests();
  const toast = useToast();
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isAdoption = pet.listingType === LISTING_TYPES.ADOPTION;

  function handleClose() {
    setMessage('');
    setError('');
    onClose();
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (message.trim().length < 10) {
      setError('Please write at least a short sentence (10 characters).');
      return;
    }
    setSubmitting(true);
    try {
      await createRequest({ petId: pet.id, message });
      toast.success(
        `Your ${isAdoption ? 'adoption' : 'purchase'} request was sent to ${pet.sellerName}.`
      );
      handleClose();
    } catch {
      setError('Could not send request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={isAdoption ? `Request to adopt ${pet.name}` : `Request to buy ${pet.name}`}
      description="The seller will review your request. You can follow its status under My requests."
      footer={
        <>
          <Button variant="outline" onClick={handleClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" form="request-form" loading={submitting} loadingText="Sending request…">
            Send request
          </Button>
        </>
      }
    >
      <form id="request-form" onSubmit={handleSubmit} noValidate>
        <Textarea
          label="Message to the seller"
          required
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          error={error}
          placeholder={
            isAdoption
              ? 'Tell them about your home and experience with pets.'
              : 'Say when you can visit or ask about the pet.'
          }
        />
      </form>
    </Modal>
  );
}
