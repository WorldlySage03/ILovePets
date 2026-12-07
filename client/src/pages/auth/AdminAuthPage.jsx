import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { Button, InlineStatus, Input, SegmentedControl } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import useDocumentTitle from '@/hooks/useDocumentTitle';
import { ROUTES } from '@/config/routes';
import { firstName } from '@/utils/format';
import { isBdPhone, isEmail } from '@/utils/validators';

const modeOptions = [
  { value: 'login', label: 'Admin log in' },
  { value: 'register', label: 'Register admin' },
];

export default function AdminAuthPage() {
  useDocumentTitle('Admin access');
  const { login, registerAdmin } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [showPassword, setShowPassword] = useState(false);
  const [showSecret, setShowSecret] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [regForm, setRegForm] = useState({
    name: '',
    email: '',
    phone: '',
    adminSecret: '',
    password: '',
    confirm: '',
  });

  function switchMode(nextMode) {
    setMode(nextMode);
    setErrors({});
  }

  function setLoginField(key, value) {
    setLoginForm((c) => ({ ...c, [key]: value }));
    setErrors((c) => ({ ...c, [key]: undefined, form: undefined }));
  }

  function setRegField(key, value) {
    setRegForm((c) => ({ ...c, [key]: value }));
    setErrors((c) => ({ ...c, [key]: undefined, form: undefined }));
  }

  function friendlyAuthError(error, fallback) {
    const code = error?.code || '';
    if (
      code === 'auth/invalid-credential' ||
      code === 'auth/wrong-password' ||
      code === 'auth/user-not-found'
    ) {
      return 'Email or password is incorrect.';
    }
    if (code === 'auth/email-already-in-use') {
      return 'An account with this email already exists in Firebase. Switch to Admin log in if it is already an admin.';
    }
    if (code === 'auth/too-many-requests') {
      return 'Too many attempts. Please wait a few minutes and try again.';
    }
    return error?.message || fallback;
  }

  async function handleLogin(event) {
    event.preventDefault();
    const next = {};
    if (!isEmail(loginForm.email)) next.email = 'Enter a valid email address.';
    if (!loginForm.password) next.password = 'Enter your password.';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSubmitting(true);
    try {
      const resolvedUser = await login(loginForm.email, loginForm.password, { portal: 'admin' });
      toast.success(`Welcome back, ${firstName(resolvedUser?.name ?? '')}!`);
      navigate(ROUTES.admin.root, { replace: true });
    } catch (error) {
      setErrors({ form: friendlyAuthError(error, 'Admin log in failed.') });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRegister(event) {
    event.preventDefault();
    const next = {};
    if (regForm.name.trim().length < 2) next.name = 'Enter your full name.';
    if (!isEmail(regForm.email)) next.email = 'Enter a valid email address.';
    if (regForm.phone.trim() && !isBdPhone(regForm.phone)) {
      next.phone = 'Enter a valid Bangladeshi mobile number, for example 01712345678.';
    }
    if (!regForm.adminSecret.trim()) next.adminSecret = 'Enter the admin setup key.';
    if (regForm.password.length < 8) next.password = 'Use at least 8 characters.';
    if (regForm.confirm !== regForm.password) next.confirm = 'Passwords do not match.';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSubmitting(true);
    try {
      const resolvedUser = await registerAdmin({
        name: regForm.name.trim(),
        email: regForm.email.trim(),
        phone: regForm.phone.trim(),
        password: regForm.password,
        adminSecret: regForm.adminSecret,
      });
      toast.success(`Admin account ready, ${firstName(resolvedUser?.name ?? regForm.name)}!`);
      navigate(ROUTES.admin.root, { replace: true });
    } catch (error) {
      setErrors({ form: friendlyAuthError(error, 'Admin registration failed.') });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <div className="inline-flex items-center gap-2 rounded-full bg-primary-50 px-3 py-1 text-xs font-semibold text-primary-800">
        <ShieldCheck className="h-4 w-4" aria-hidden="true" />
        Administrator portal
      </div>

      <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
        {mode === 'login' ? 'Admin log in' : 'Create admin account'}
      </h1>
      <p className="mt-2 text-slate-600">
        {mode === 'login'
          ? 'Sign in with your administrator account.'
          : 'Restricted access. Requires the server admin setup key.'}
      </p>

      <SegmentedControl
        ariaLabel="Admin auth mode"
        options={modeOptions}
        value={mode}
        onChange={switchMode}
        className="mt-6 w-full grid grid-cols-2"
      />

      {mode === 'login' ? (
        <form onSubmit={handleLogin} noValidate className="mt-6 space-y-5">
          {errors.form && (
            <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              {errors.form}
            </p>
          )}

          <Input
            label="Admin email"
            type="email"
            autoComplete="email"
            value={loginForm.email}
            onChange={(e) => setLoginField('email', e.target.value)}
            error={errors.email}
            placeholder="admin@ilovepets.bd"
          />

          <div className="relative">
            <Input
              label="Password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={loginForm.password}
              onChange={(e) => setLoginField('password', e.target.value)}
              error={errors.password}
              inputClassName="pr-11"
            />
            <button
              type="button"
              onClick={() => setShowPassword((c) => !c)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-2 top-[1.95rem] rounded p-1 text-slate-500 hover:text-slate-700"
            >
              {showPassword ? <EyeOff className="h-5 w-5" aria-hidden="true" /> : <Eye className="h-5 w-5" aria-hidden="true" />}
            </button>
          </div>

          {submitting && (
            <InlineStatus
              title="Signing in as admin…"
              subtitle="Verifying admin privileges and workspace access."
            />
          )}

          <Button type="submit" size="lg" className="w-full" loading={submitting} loadingText="Signing in…">
            Log in as admin
          </Button>
        </form>
      ) : (
        <form onSubmit={handleRegister} noValidate className="mt-6 space-y-5">
          {errors.form && (
            <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              {errors.form}
            </p>
          )}

          <Input
            label="Full name"
            required
            autoComplete="name"
            value={regForm.name}
            onChange={(e) => setRegField('name', e.target.value)}
            error={errors.name}
          />

          <Input
            label="Admin email"
            required
            type="email"
            autoComplete="email"
            value={regForm.email}
            onChange={(e) => setRegField('email', e.target.value)}
            error={errors.email}
            placeholder="admin@ilovepets.bd"
          />

          <Input
            label="Mobile number (optional)"
            type="tel"
            autoComplete="tel"
            value={regForm.phone}
            onChange={(e) => setRegField('phone', e.target.value)}
            error={errors.phone}
            placeholder="01XXXXXXXXX"
          />

          <div className="relative">
            <Input
              label="Admin setup key"
              required
              type={showSecret ? 'text' : 'password'}
              autoComplete="off"
              value={regForm.adminSecret}
              onChange={(e) => setRegField('adminSecret', e.target.value)}
              error={errors.adminSecret}
              inputClassName="pr-11"
              hint="Matches ADMIN_SETUP_SECRET in server/.env."
            />
            <button
              type="button"
              onClick={() => setShowSecret((c) => !c)}
              aria-label={showSecret ? 'Hide setup key' : 'Show setup key'}
              className="absolute right-2 top-[1.95rem] rounded p-1 text-slate-500 hover:text-slate-700"
            >
              {showSecret ? <EyeOff className="h-5 w-5" aria-hidden="true" /> : <Eye className="h-5 w-5" aria-hidden="true" />}
            </button>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <Input
              label="Password"
              required
              type="password"
              autoComplete="new-password"
              value={regForm.password}
              onChange={(e) => setRegField('password', e.target.value)}
              error={errors.password}
            />
            <Input
              label="Confirm password"
              required
              type="password"
              autoComplete="new-password"
              value={regForm.confirm}
              onChange={(e) => setRegField('confirm', e.target.value)}
              error={errors.confirm}
            />
          </div>

          {submitting && (
            <InlineStatus
              title="Creating admin account…"
              subtitle="Validating your setup key and provisioning admin permissions."
            />
          )}

          <Button
            type="submit"
            size="lg"
            className="w-full"
            loading={submitting}
            loadingText="Creating admin…"
          >
            Create admin account
          </Button>
        </form>
      )}
    </>
  );
}
