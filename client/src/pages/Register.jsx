import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const inputClass =
  'w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-primary-600 focus:outline-none';

<<<<<<< HEAD
// Accepts 01XXXXXXXXX or +8801XXXXXXXXX
const bdPhone = /^(?:\+?88)?01[3-9]\d{8}$/;

function friendlyError(err) {
  switch (err.code) {
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Try logging in.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters.';
    case 'auth/network-request-failed':
      return 'Network error. Check your internet connection.';
    case 'auth/popup-closed-by-user':
      return '';
    default:
      return err.message;
  }
}

=======
>>>>>>> 2a2271198968af94cdeea52707f1f61b30ee26b6
export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState('buyer');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
<<<<<<< HEAD
  const [submitting, setSubmitting] = useState(false);
  const { register, loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
=======
  const { register } = useAuth();
  const navigate = useNavigate();

  function handleSubmit(e) {
    e.preventDefault();
>>>>>>> 2a2271198968af94cdeea52707f1f61b30ee26b6

    if (!name || !email || !phone || !password) {
      setError('Please fill in all fields.');
      return;
    }
<<<<<<< HEAD
    if (!bdPhone.test(phone.replace(/[\s-]/g, ''))) {
      setError('Please enter a valid Bangladeshi mobile number (01XXXXXXXXX).');
      return;
    }
=======
>>>>>>> 2a2271198968af94cdeea52707f1f61b30ee26b6
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

<<<<<<< HEAD
    setSubmitting(true);
    try {
      const user = await register(
        name.trim(),
        email,
        password,
        role,
        phone.replace(/[\s-]/g, '')
      );
      navigate(user.role === 'seller' ? '/seller' : '/favorites', { replace: true });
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
      navigate('/favorites', { replace: true });
    } catch (err) {
      setError(friendlyError(err));
      setSubmitting(false);
    }
=======
    const user = register(name, email, role);
    navigate(user.role === 'seller' ? '/seller' : '/favorites');
>>>>>>> 2a2271198968af94cdeea52707f1f61b30ee26b6
  }

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <div className="rounded-lg border border-slate-200 bg-white p-6 sm:p-8">
        <h1 className="text-xl font-semibold text-slate-900">Create an account</h1>
        <p className="mt-1 text-sm text-slate-600">
          Join ILovePets to adopt, buy, sell or report animals in need.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Full name</label>
<<<<<<< HEAD
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" className={inputClass} />
=======
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
>>>>>>> 2a2271198968af94cdeea52707f1f61b30ee26b6
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Email</label>
<<<<<<< HEAD
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" className={inputClass} />
=======
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
>>>>>>> 2a2271198968af94cdeea52707f1f61b30ee26b6
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">WhatsApp / mobile number</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="01XXXXXXXXX"
<<<<<<< HEAD
              autoComplete="tel"
=======
>>>>>>> 2a2271198968af94cdeea52707f1f61b30ee26b6
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">I want to join as</label>
            <select value={role} onChange={(e) => setRole(e.target.value)} className={inputClass}>
              <option value="buyer">Adopter / Buyer</option>
              <option value="seller">Seller / Shelter</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Password</label>
<<<<<<< HEAD
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" className={inputClass} />
=======
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} />
>>>>>>> 2a2271198968af94cdeea52707f1f61b30ee26b6
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Confirm password</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
<<<<<<< HEAD
              autoComplete="new-password"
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
            {submitting ? 'Creating account...' : 'Create account'}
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
          Sign up with Google
        </button>

=======
          <button type="submit" className="w-full rounded-md bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700">
            Create account
          </button>
        </form>

>>>>>>> 2a2271198968af94cdeea52707f1f61b30ee26b6
        <p className="mt-5 text-center text-sm text-slate-600">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-primary-700 hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
<<<<<<< HEAD
}
=======
}
>>>>>>> 2a2271198968af94cdeea52707f1f61b30ee26b6
