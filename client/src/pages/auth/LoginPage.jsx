import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Heart, Store } from 'lucide-react';
import EmailVerificationPending from '@/components/common/EmailVerificationPending';
import GoogleAuthButton from '@/components/common/GoogleAuthButton';
import { Avatar, Button, InlineStatus, Input } from '@/components/ui';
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
    text: 'Find pets to adopt or buy, save favorites and chat with sellers.',
  },
  {
    value: ROLES.SELLER,
    icon: Store,
    title: 'Seller / Shelter',
    text: 'List pets for adoption or sale and manage buyer requests.',
  },
];

export default function LoginPage() {
  useDocumentTitle('Log in');
  const {
    login,
    loginWithGoogle,
    pendingRoleProfile,
    pendingVerificationUser,
    completeGoogleRegistration,
    cancelPendingAuth,
  } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  // First-time Google sign-in role selection state
  const [selectedRole, setSelectedRole] = useState('');
  const [googlePhone, setGooglePhone] = useState('');
  const [roleError, setRoleError] = useState('');
  const [completingRole, setCompletingRole] = useState(false);

  // ProtectedRoute remembers the page the visitor wanted.
  const from = location.state?.from;

  function setField(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined, form: undefined }));
  }

  function friendlyAuthError(error) {
    const code = error?.code || '';
    if (
      code === 'auth/invalid-credential' ||
      code === 'auth/wrong-password' ||
      code === 'auth/user-not-found'
    ) {
      return 'Email or password is incorrect.';
    }
    if (code === 'auth/too-many-requests') {
      return 'Too many failed attempts. Please wait a few minutes and try again.';
    }
    if (code === 'auth/popup-blocked') {
      return 'Your browser blocked the Google sign-in popup. Please allow popups and try again.';
    }
    if (code === 'auth/account-exists-with-different-credential') {
      return 'An account already exists with this email using a different sign-in method.';
    }
    return error?.message || 'Log in failed. Please try again.';
  }

  async function handleGoogleLogin() {
    setErrors({});
    setRoleError('');
    setSelectedRole('');
    setGoogleLoading(true);
    try {
      const result = await loginWithGoogle({ portal: 'public' });
      if (result?.needsRoleSelection || result?.needsEmailVerification) {
        return;
      }
      toast.success(`Welcome back, ${firstName(result?.name ?? '')}!`);
      navigate(
        from ? `${from.pathname}${from.search ?? ''}` : roleHome(result?.role ?? 'buyer'),
        { replace: true }
      );
    } catch (error) {
      const code = error?.code || '';
      if (code !== 'auth/popup-closed-by-user' && code !== 'auth/cancelled-popup-request') {
        setErrors({ form: friendlyAuthError(error) });
      }
    } finally {
      setGoogleLoading(false);
    }
  }

  async function handleCompleteRole(event) {
    event.preventDefault();
    if (!selectedRole) {
      setRoleError('Please choose whether you want to join as an Adopter/Buyer or Seller/Shelter.');
      return;
    }
    if (googlePhone.trim() && !isBdPhone(googlePhone.trim())) {
      setRoleError('Enter a valid Bangladeshi mobile number (for example 01712345678) or leave it blank.');
      return;
    }

    setRoleError('');
    setCompletingRole(true);
    try {
      const resolvedUser = await completeGoogleRegistration({
        role: selectedRole,
        phone: googlePhone.trim(),
        name: pendingRoleProfile?.name,
      });
      const finalRole = resolvedUser?.role ?? selectedRole;
      toast.success(
        finalRole === ROLES.SELLER
          ? `Welcome to ILovePets, ${firstName(resolvedUser?.name ?? '')}! Your seller account is ready.`
          : `Welcome to ILovePets, ${firstName(resolvedUser?.name ?? '')}! Save your location to get rescue alerts.`
      );
      navigate(
        from ? `${from.pathname}${from.search ?? ''}` : roleHome(finalRole),
        { replace: true }
      );
    } catch (error) {
      setRoleError(error?.message || 'Could not complete registration. Please try again.');
    } finally {
      setCompletingRole(false);
    }
  }

  async function signIn(email, password) {
    setSubmitting(true);
    try {
      const result = await login(email, password, { portal: 'public' });
      if (result?.needsRoleSelection || result?.needsEmailVerification) {
        return;
      }
      toast.success(`Welcome back, ${firstName(result?.name ?? '')}!`);
      navigate(
        from ? `${from.pathname}${from.search ?? ''}` : roleHome(result?.role ?? 'buyer'),
        { replace: true }
      );
    } catch (error) {
      setErrors({ form: friendlyAuthError(error) });
    } finally {
      setSubmitting(false);
    }
  }

  if (pendingVerificationUser) {
    return (
      <EmailVerificationPending
        profile={pendingVerificationUser}
        onVerified={(verifiedUser) => {
          navigate(
            from ? `${from.pathname}${from.search ?? ''}` : roleHome(verifiedUser?.role ?? 'buyer'),
            { replace: true }
          );
        }}
      />
    );
  }

  if (pendingRoleProfile) {
    return (
      <>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Choose your account type</h1>
        <p className="mt-2 text-slate-600">
          This is your first time signing in with Google. Select how you want to use ILovePets.
        </p>

        <div className="mt-6 flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
          <Avatar name={pendingRoleProfile.name || pendingRoleProfile.email} size="sm" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900">
              {pendingRoleProfile.name || 'Google user'}
            </p>
            <p className="truncate text-xs text-slate-500">{pendingRoleProfile.email}</p>
          </div>
        </div>

        <form onSubmit={handleCompleteRole} noValidate className="mt-6 space-y-5">
          {roleError && (
            <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              {roleError}
            </p>
          )}

          <fieldset>
            <legend className="mb-2 text-sm font-medium text-slate-700">I want to join as *</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {roleChoices.map(({ value, icon: Icon, title, text }) => {
                const active = selectedRole === value;
                return (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setSelectedRole(value);
                      setRoleError('');
                    }}
                    className={cn(
                      'rounded-xl border p-4 text-left transition-colors',
                      active
                        ? 'border-primary-600 bg-primary-50'
                        : 'border-slate-300 bg-white hover:bg-slate-50'
                    )}
                  >
                    <Icon
                      className={cn('h-5 w-5', active ? 'text-primary-700' : 'text-slate-500')}
                      aria-hidden="true"
                    />
                    <span className="mt-2 block text-sm font-semibold text-slate-900">{title}</span>
                    <span className="mt-0.5 block text-xs text-slate-500">{text}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <Input
            label="Mobile number (optional)"
            type="tel"
            autoComplete="tel"
            value={googlePhone}
            onChange={(e) => {
              setGooglePhone(e.target.value);
              setRoleError('');
            }}
            placeholder="01XXXXXXXXX"
            hint={
              selectedRole === ROLES.SELLER
                ? 'Recommended so buyers can contact you on phone or WhatsApp.'
                : 'Optional — you can also add this later in Profile.'
            }
          />

          {completingRole && (
            <InlineStatus
              title="Finishing your setup…"
              subtitle="Saving your selected role and preparing your dashboard."
            />
          )}

          <div className="flex flex-col-reverse gap-3 sm:flex-row">
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="sm:w-auto"
              disabled={completingRole}
              onClick={() => {
                setSelectedRole('');
                setGooglePhone('');
                setRoleError('');
                cancelPendingAuth();
              }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="lg"
              className="flex-1"
              loading={completingRole}
              loadingText="Creating account…"
            >
              Complete registration
            </Button>
          </div>
        </form>
      </>
    );
  }

  function handleSubmit(event) {
    event.preventDefault();
    const next = {};
    if (!isEmail(form.email)) next.email = 'Enter a valid email address.';
    if (!form.password) next.password = 'Enter your password.';
    setErrors(next);
    if (Object.keys(next).length === 0) signIn(form.email, form.password);
  }

  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight text-slate-900">Welcome back</h1>
      <p className="mt-2 text-slate-600">
        Log in to manage your pets, requests and rescue alerts.
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
        {errors.form && (
          <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {errors.form}
          </p>
        )}

        <Input
          label="Email"
          type="email"
          autoComplete="email"
          value={form.email}
          onChange={(event) => setField('email', event.target.value)}
          error={errors.email}
          placeholder="you@example.com"
        />

        <div>
          <div className="relative">
            <Input
              label="Password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={form.password}
              onChange={(event) => setField('password', event.target.value)}
              error={errors.password}
              inputClassName="pr-11"
            />
            <button
              type="button"
              onClick={() => setShowPassword((current) => !current)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-2 top-[1.95rem] rounded p-1 text-slate-500 hover:text-slate-700"
            >
              {showPassword ? (
                <EyeOff className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Eye className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
          <div className="mt-2 text-right">
            <Link
              to={ROUTES.forgotPassword}
              className="text-sm font-medium text-primary-700 hover:underline"
            >
              Forgot password?
            </Link>
          </div>
        </div>

        {submitting && (
          <InlineStatus
            title="Signing you in…"
            subtitle="Verifying your credentials and syncing your account."
          />
        )}

        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={googleLoading}
          loading={submitting}
          loadingText="Signing in…"
        >
          Log in
        </Button>
      </form>

      <div className="my-6 flex items-center gap-3">
        <div className="h-px flex-1 bg-slate-200" />
        <span className="text-xs font-medium uppercase tracking-wide text-slate-400">or</span>
        <div className="h-px flex-1 bg-slate-200" />
      </div>

      {googleLoading && (
        <InlineStatus
          title="Signing in with Google…"
          subtitle="Complete sign-in in the Google popup window."
          className="mb-3"
        />
      )}

      <GoogleAuthButton
        loading={googleLoading}
        disabled={submitting}
        onClick={handleGoogleLogin}
      />

      <p className="mt-8 text-center text-sm text-slate-600">
        New to ILovePets?{' '}
        <Link to={ROUTES.register} className="font-semibold text-primary-700 hover:underline">
          Create an account
        </Link>
      </p>
    </>
  );
}
