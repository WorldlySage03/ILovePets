import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Heart, Store } from 'lucide-react';
import EmailVerificationPending from '@/components/common/EmailVerificationPending';
import GoogleAuthButton from '@/components/common/GoogleAuthButton';
import { Button, InlineStatus, Input } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import useDocumentTitle from '@/hooks/useDocumentTitle';
import { ROLES } from '@/config/constants';
import { ROUTES, roleHome } from '@/config/routes';
import { cn } from '@/utils/cn';
import { firstName } from '@/utils/format';
import { isBdPhone, isEmail } from '@/utils/validators';

const roleChoices = [
  {
    value: ROLES.BUYER,
    icon: Heart,
    title: 'Adopter / Buyer',
    text: 'Find a pet, save favourites and send requests.',
  },
  {
    value: ROLES.SELLER,
    icon: Store,
    title: 'Seller / Shelter',
    text: 'List pets for adoption or sale and manage requests.',
  },
];

export default function RegisterPage() {
  useDocumentTitle('Create account');
  const { register, loginWithGoogle, pendingVerificationUser } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const [form, setForm] = useState({
    role: params.get('role') === ROLES.SELLER ? ROLES.SELLER : ROLES.BUYER,
    name: '',
    email: '',
    phone: '',
    password: '',
    confirm: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  function setField(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined, form: undefined }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const next = {};
    if (form.name.trim().length < 2) next.name = 'Enter your full name.';
    if (!isEmail(form.email)) next.email = 'Enter a valid email address.';
    if (!isBdPhone(form.phone))
      next.phone = 'Enter a valid Bangladeshi mobile number, for example 01712345678.';
    if (form.password.length < 8)
      next.password = 'Use at least 8 characters.';
    if (form.confirm !== form.password) next.confirm = 'Passwords do not match.';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSubmitting(true);
    try {
      const result = await register({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        role: form.role,
        password: form.password,
      });
      if (result?.needsEmailVerification) {
        toast.info(`Verification link sent to ${form.email.trim()}.`);
        return;
      }
      toast.success(
        `Welcome to ILovePets, ${firstName(result?.name ?? form.name)}! Save your location to get rescue alerts.`
      );
      navigate(roleHome(result?.role ?? form.role), { replace: true });
    } catch (error) {
      const message =
        error?.code === 'auth/email-already-in-use'
          ? 'An account with this email already exists. Try logging in instead.'
          : error?.message || 'Account creation failed. Please try again.';
      setErrors({ form: message });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogleRegister() {
    setErrors({});
    setGoogleLoading(true);
    try {
      const resolvedUser = await loginWithGoogle({ role: form.role, portal: 'public' });
      const role = resolvedUser?.role ?? form.role;
      toast.success(
        role === ROLES.SELLER
          ? `Welcome to ILovePets, ${firstName(resolvedUser?.name ?? '')}! Add your mobile number in Profile when you are ready to post.`
          : `Welcome to ILovePets, ${firstName(resolvedUser?.name ?? '')}! Save your location to get rescue alerts.`
      );
      navigate(roleHome(role), { replace: true });
    } catch (error) {
      const code = error?.code || '';
      if (code !== 'auth/popup-closed-by-user' && code !== 'auth/cancelled-popup-request') {
        const message =
          code === 'auth/popup-blocked'
            ? 'Your browser blocked the Google sign-in popup. Please allow popups and try again.'
            : error?.message || 'Google sign-up failed. Please try again.';
        setErrors({ form: message });
      }
    } finally {
      setGoogleLoading(false);
    }
  }

  if (pendingVerificationUser) {
    return (
      <EmailVerificationPending
        profile={pendingVerificationUser}
        onVerified={(verifiedUser) => {
          navigate(roleHome(verifiedUser?.role ?? form.role), { replace: true });
        }}
      />
    );
  }

  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight text-slate-900">
        Create your account
      </h1>
      <p className="mt-2 text-slate-600">
        Join ILovePets to adopt, sell or help animals in need.
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
        {errors.form && (
          <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {errors.form}
          </p>
        )}

        <fieldset>
          <legend className="mb-2 text-sm font-medium text-slate-700">I want to</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {roleChoices.map(({ value, icon: Icon, title, text }) => {
              const active = form.role === value;
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setField('role', value)}
                  className={cn(
                    'rounded-xl border p-4 text-left',
                    active
                      ? 'border-primary-600 bg-primary-50'
                      : 'border-slate-300 bg-white hover:bg-slate-50'
                  )}
                >
                  <Icon
                    className={cn(
                      'h-5 w-5',
                      active ? 'text-primary-700' : 'text-slate-500'
                    )}
                    aria-hidden="true"
                  />
                  <span className="mt-2 block text-sm font-semibold text-slate-900">
                    {title}
                  </span>
                  <span className="mt-0.5 block text-xs text-slate-500">{text}</span>
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="space-y-3">
          {googleLoading && (
            <InlineStatus
              title="Connecting with Google…"
              subtitle="Complete sign-in in the Google popup window to set up your account."
            />
          )}
          <GoogleAuthButton
            loading={googleLoading}
            disabled={submitting}
            onClick={handleGoogleRegister}
            label={`Continue with Google as ${form.role === ROLES.SELLER ? 'Seller' : 'Adopter'}`}
          />
        </div>

        <div className="flex items-center gap-3">
          <div className="h-px flex-1 bg-slate-200" />
          <span className="text-xs font-medium uppercase tracking-wide text-slate-400">
            or sign up with email
          </span>
          <div className="h-px flex-1 bg-slate-200" />
        </div>

        <Input
          label={form.role === ROLES.SELLER ? 'Name or shelter name' : 'Full name'}
          required
          autoComplete="name"
          value={form.name}
          onChange={(event) => setField('name', event.target.value)}
          error={errors.name}
        />
        <Input
          label="Email"
          required
          type="email"
          autoComplete="email"
          value={form.email}
          onChange={(event) => setField('email', event.target.value)}
          error={errors.email}
          placeholder="you@example.com"
        />
        <Input
          label="Mobile number"
          required
          type="tel"
          autoComplete="tel"
          value={form.phone}
          onChange={(event) => setField('phone', event.target.value)}
          error={errors.phone}
          placeholder="01XXXXXXXXX"
          hint="Used for WhatsApp and phone contact."
        />
        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            label="Password"
            required
            type="password"
            autoComplete="new-password"
            value={form.password}
            onChange={(event) => setField('password', event.target.value)}
            error={errors.password}
          />
          <Input
            label="Confirm password"
            required
            type="password"
            autoComplete="new-password"
            value={form.confirm}
            onChange={(event) => setField('confirm', event.target.value)}
            error={errors.confirm}
          />
        </div>

        {submitting && (
          <InlineStatus
            title="Creating your account…"
            subtitle="Registering your credentials and setting up your ILovePets profile."
          />
        )}

        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={googleLoading}
          loading={submitting}
          loadingText="Creating account…"
        >
          Create account
        </Button>
      </form>

      <p className="mt-8 text-center text-sm text-slate-600">
        Already have an account?{' '}
        <Link to={ROUTES.login} className="font-semibold text-primary-700 hover:underline">
          Log in
        </Link>
      </p>
    </>
  );
}
