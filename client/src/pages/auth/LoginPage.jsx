import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { Button, Input } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import useDocumentTitle from '@/hooks/useDocumentTitle';
import { DEMO_ACCOUNTS } from '@/data/users';
import { ROUTES, roleHome } from '@/config/routes';
import { firstName } from '@/utils/format';
import { isEmail } from '@/utils/validators';

export default function LoginPage() {
  useDocumentTitle('Log in');
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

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
    return error?.message || 'Log in failed. Please try again.';
  }

  async function signIn(email, password) {
    setSubmitting(true);
    try {
      const resolvedUser = await login(email, password, { portal: 'public' });
      toast.success(`Welcome back, ${firstName(resolvedUser?.name ?? '')}!`);
      navigate(
        from ? `${from.pathname}${from.search ?? ''}` : roleHome(resolvedUser?.role ?? 'buyer'),
        { replace: true }
      );
    } catch (error) {
      setErrors({ form: friendlyAuthError(error) });
    } finally {
      setSubmitting(false);
    }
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

        <Button type="submit" size="lg" className="w-full" disabled={submitting}>
          {submitting ? 'Signing in...' : 'Log in'}
        </Button>
      </form>

      <div className="mt-8 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <p className="text-sm font-semibold text-slate-900">Try a demo account</p>
        <p className="mt-0.5 text-xs text-slate-500">
          One-click demo sign-in (Firebase Auth).
        </p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {DEMO_ACCOUNTS.filter((account) => account.role !== 'admin').map((account) => (
            <Button
              key={account.role}
              variant="outline"
              size="sm"
              onClick={() => signIn(account.email, 'demo1234')}
              disabled={submitting}
            >
              {account.label}
            </Button>
          ))}
        </div>
      </div>

      <p className="mt-8 text-center text-sm text-slate-600">
        New to ILovePets?{' '}
        <Link to={ROUTES.register} className="font-semibold text-primary-700 hover:underline">
          Create an account
        </Link>
      </p>
    </>
  );
}
