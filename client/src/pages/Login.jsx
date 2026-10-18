<<<<<<< HEAD
import { useEffect, useState } from 'react';
=======
import { useState } from 'react';
>>>>>>> 2a2271198968af94cdeea52707f1f61b30ee26b6
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const inputClass =
  'w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-primary-600 focus:outline-none';

<<<<<<< HEAD
function friendlyError(err) {
  switch (err.code) {
    case 'auth/invalid-credential':
    case 'auth/user-not-found':
    case 'auth/wrong-password':
      return 'Wrong email or password.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a bit and try again.';
    case 'auth/network-request-failed':
      return 'Network error. Check your internet connection.';
    case 'auth/popup-closed-by-user':
      return ''; // user closed the Google popup, not an error worth showing
    default:
      return err.message;
  }
}

=======
>>>>>>> 2a2271198968af94cdeea52707f1f61b30ee26b6
export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
<<<<<<< HEAD
  const [submitting, setSubmitting] = useState(false);
  const { user, login, loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  // Redirect once the user (with role) is available
  useEffect(() => {
    if (!user) return;
    if (user.role === 'seller') navigate('/seller', { replace: true });
    else if (user.role === 'admin') navigate('/admin', { replace: true });
    else navigate('/favorites', { replace: true });
  }, [user, navigate]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
=======
  const { login } = useAuth();
  const navigate = useNavigate();

  function handleSubmit(e) {
    e.preventDefault();
>>>>>>> 2a2271198968af94cdeea52707f1f61b30ee26b6

    if (!email || !password) {
      setError('Please enter your email and password.');
      return;
    }

<<<<<<< HEAD
    setSubmitting(true);
    try {
      await login(email, password);
      // redirect is handled by the useEffect above
    } catch (err) {
      setError(friendlyError(err));
      setSubmitting(false);
    }
  }

  async function handleGoogle() {
    setError('');
    setSubmitting(true);
    try {
      await loginWithGoogle();
    } catch (err) {
      setError(friendlyError(err));
      setSubmitting(false);
=======
    try {
      const user = login(email);
      if (user.role === 'seller') navigate('/seller');
      else if (user.role === 'admin') navigate('/admin');
      else navigate('/favorites');
    } catch (err) {
      setError(err.message);
>>>>>>> 2a2271198968af94cdeea52707f1f61b30ee26b6
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <div className="rounded-lg border border-slate-200 bg-white p-6 sm:p-8">
        <h1 className="text-xl font-semibold text-slate-900">Log in</h1>
        <p className="mt-1 text-sm text-slate-600">Welcome back. Enter your details to continue.</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
<<<<<<< HEAD
              autoComplete="email"
=======
>>>>>>> 2a2271198968af94cdeea52707f1f61b30ee26b6
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
<<<<<<< HEAD
              autoComplete="current-password"
=======
>>>>>>> 2a2271198968af94cdeea52707f1f61b30ee26b6
              className={inputClass}
            />
          </div>

<<<<<<< HEAD
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-md bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 disabled:opacity-60"
          >
            {submitting ? 'Logging in...' : 'Log in'}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3 text-xs text-slate-400">
          <span className="h-px flex-1 bg-slate-200" />
          or
          <span className="h-px flex-1 bg-slate-200" />
        </div>

        <button
          type="button"
          onClick={handleGoogle}
          disabled={submitting}
          className="w-full rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
        >
          Continue with Google
        </button>

=======
          <button type="submit" className="w-full rounded-md bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700">
            Log in
          </button>
        </form>

>>>>>>> 2a2271198968af94cdeea52707f1f61b30ee26b6
        <p className="mt-5 text-center text-sm text-slate-600">
          Do not have an account?{' '}
          <Link to="/register" className="font-medium text-primary-700 hover:underline">
            Register
          </Link>
        </p>
<<<<<<< HEAD
      </div>
    </div>
  );
}
=======

        <div className="mt-5 rounded-md bg-slate-50 p-3 text-xs text-slate-600">
          <p className="font-medium text-slate-700">Demo accounts (any password)</p>
          <p>buyer@ilovepets.bd</p>
          <p>seller@ilovepets.bd</p>
          <p>admin@ilovepets.bd</p>
        </div>
      </div>
    </div>
  );
}
>>>>>>> 2a2271198968af94cdeea52707f1f61b30ee26b6
