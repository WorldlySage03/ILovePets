import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, MailCheck } from 'lucide-react';
import { Button, InlineStatus, Input } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import useDocumentTitle from '@/hooks/useDocumentTitle';
import { ROUTES } from '@/config/routes';
import { isEmail } from '@/utils/validators';

export default function ForgotPasswordPage() {
  useDocumentTitle('Reset password');
  const { sendPasswordReset } = useAuth();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (!isEmail(email)) {
      setError('Enter a valid email address.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await sendPasswordReset(email);
      setSent(true);
    } catch (err) {
      setError(err?.message || 'Could not send reset email. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  if (sent) {
    return (
      <div className="text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
          <MailCheck className="h-7 w-7" aria-hidden="true" />
        </span>
        <h1 className="mt-5 text-2xl font-bold text-slate-900">Check your email</h1>
        <p className="mt-2 text-slate-600">
          If an account exists for <strong>{email}</strong>, we have sent a link to reset your password.
        </p>
        <Button to={ROUTES.login} variant="outline" className="mt-6">
          Back to log in
        </Button>
      </div>
    );
  }

  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight text-slate-900">Forgot your password?</h1>
      <p className="mt-2 text-slate-600">Enter your email and we will send you a reset link.</p>

      <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            setError('');
          }}
          error={error}
          placeholder="you@example.com"
        />
        {submitting && (
          <InlineStatus title="Sending reset link…" subtitle="Checking your email with our auth service." />
        )}
        <Button type="submit" size="lg" className="w-full" loading={submitting} loadingText="Sending…">
          Send reset link
        </Button>
      </form>

      <Link
        to={ROUTES.login}
        className="mt-8 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-primary-700"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to log in
      </Link>
    </>
  );
}
