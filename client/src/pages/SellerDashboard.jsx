<<<<<<< HEAD
import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../api';
import { cities, speciesList, medicalOptions } from '../data/pets';
=======
import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { pets, cities, speciesList, medicalOptions, formatPrice } from '../data/pets';
>>>>>>> 2a2271198968af94cdeea52707f1f61b30ee26b6

const inputClass =
  'w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-primary-600 focus:outline-none';

const emptyForm = {
  name: '',
  species: '',
  breed: '',
  age: '',
  city: '',
  type: 'adoption',
  price: '',
  description: '',
  medical: [],
};

<<<<<<< HEAD
const statusStyle = {
  pending: 'bg-amber-100 text-amber-800',
  approved: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
};

export default function SellerDashboard() {
  const { user } = useAuth();

  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Load this seller's listings (all statuses)
  useEffect(() => {
    if (!user || user.role !== 'seller') return;
    let cancelled = false;

    api('/pets/mine')
      .then((data) => {
        if (!cancelled) setListings(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Could not load your listings.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [user]);
=======
export default function SellerDashboard() {
  const { user } = useAuth();

  const [listings, setListings] = useState(() =>
    pets.filter((pet) => pet.seller.id === user?.id)
  );
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
>>>>>>> 2a2271198968af94cdeea52707f1f61b30ee26b6

  if (!user) return <Navigate to="/login" />;
  if (user.role !== 'seller') return <Navigate to="/" />;

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function toggleMedical(tag) {
    if (form.medical.includes(tag)) {
      setForm({ ...form, medical: form.medical.filter((t) => t !== tag) });
    } else {
      setForm({ ...form, medical: [...form.medical, tag] });
    }
  }

<<<<<<< HEAD
  async function handleSubmit(e) {
    e.preventDefault();
    setMessage('');
    setError('');
=======
  function handleSubmit(e) {
    e.preventDefault();
    setMessage('');
>>>>>>> 2a2271198968af94cdeea52707f1f61b30ee26b6

    if (!form.name || !form.species || !form.breed || !form.age || !form.city || !form.description) {
      setError('Please fill in all fields.');
      return;
    }
    if (form.type === 'sale' && !form.price) {
      setError('Please enter a price for a sale listing.');
      return;
    }

<<<<<<< HEAD
    setSubmitting(true);
    try {
      const created = await api('/pets', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          price: form.type === 'sale' ? Number(form.price) : 0,
        }),
      });
      setListings([created, ...listings]);
      setForm(emptyForm);
      setMessage('Listing submitted. It will appear publicly after admin approval.');
    } catch (err) {
      setError(err.message || 'Could not submit the listing.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this listing?')) return;
    setError('');
    try {
      await api(`/pets/${id}`, { method: 'DELETE' });
      setListings(listings.filter((pet) => pet._id !== id));
    } catch (err) {
      setError(err.message || 'Could not delete the listing.');
    }
=======
    // TODO: send to the backend (POST /api/pets). New listings wait for admin approval.
    const newPet = {
      ...form,
      id: Date.now(),
      price: form.type === 'sale' ? Number(form.price) : null,
      seller: { id: user.id, name: user.name, phone: '' },
      status: 'pending',
    };
    setListings([newPet, ...listings]);
    setForm(emptyForm);
    setError('');
    setMessage('Listing submitted. It will appear publicly after admin approval.');
  }

  function handleDelete(id) {
    setListings(listings.filter((pet) => pet.id !== id));
>>>>>>> 2a2271198968af94cdeea52707f1f61b30ee26b6
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-2xl font-semibold text-slate-900">Seller dashboard</h1>
      <p className="mt-1 text-sm text-slate-600">Create and manage your adoption and sale listings.</p>

      {/* listings table */}
      <section className="mt-8">
        <h2 className="mb-3 text-lg font-semibold text-slate-900">Your listings</h2>
        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Pet</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
<<<<<<< HEAD
              {loading && (
                <tr>
                  <td colSpan="5" className="px-4 py-8 text-center text-slate-500">
                    Loading your listings...
                  </td>
                </tr>
              )}
              {!loading && listings.length === 0 && (
=======
              {listings.length === 0 && (
>>>>>>> 2a2271198968af94cdeea52707f1f61b30ee26b6
                <tr>
                  <td colSpan="5" className="px-4 py-8 text-center text-slate-500">
                    You have no listings yet.
                  </td>
                </tr>
              )}
              {listings.map((pet) => (
<<<<<<< HEAD
                <tr key={pet._id}>
                  <td className="px-4 py-3">
                    {/* The public page only shows approved pets, so link only those */}
                    {pet.status === 'approved' ? (
                      <Link to={`/pets/${pet._id}`} className="font-medium text-slate-900 hover:text-primary-700">
                        {pet.name}
                      </Link>
                    ) : (
                      <span className="font-medium text-slate-900">{pet.name}</span>
                    )}
                    <p className="text-xs text-slate-500">{pet.species} &middot; {pet.city}</p>
                  </td>
                  <td className="px-4 py-3 capitalize">{pet.type}</td>
                  <td className="px-4 py-3">
                    {pet.type === 'adoption' ? 'Free' : `BDT ${pet.price.toLocaleString()}`}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={
                        'rounded px-2 py-0.5 text-xs font-medium capitalize ' +
                        (statusStyle[pet.status] || 'bg-slate-100 text-slate-700')
                      }
                    >
                      {pet.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => handleDelete(pet._id)}
=======
                <tr key={pet.id}>
                  <td className="px-4 py-3">
                    <Link to={`/pets/${pet.id}`} className="font-medium text-slate-900 hover:text-primary-700">
                      {pet.name}
                    </Link>
                    <p className="text-xs text-slate-500">{pet.species} &middot; {pet.city}</p>
                  </td>
                  <td className="px-4 py-3 capitalize">{pet.type}</td>
                  <td className="px-4 py-3">{formatPrice(pet)}</td>
                  <td className="px-4 py-3 capitalize">{pet.status}</td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => handleDelete(pet.id)}
>>>>>>> 2a2271198968af94cdeea52707f1f61b30ee26b6
                      className="rounded-md border border-red-300 px-3 py-1 text-xs text-red-700 hover:bg-red-50"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* create listing form */}
      <section className="mt-10">
        <h2 className="mb-3 text-lg font-semibold text-slate-900">Create a new listing</h2>
        <form onSubmit={handleSubmit} className="space-y-5 rounded-lg border border-slate-200 bg-white p-6">
          {error && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
          {message && <p className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-700">{message}</p>}

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Listing type</label>
              <select name="type" value={form.type} onChange={handleChange} className={inputClass}>
                <option value="adoption">Adoption (free)</option>
                <option value="sale">For sale</option>
              </select>
            </div>

            {form.type === 'sale' && (
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Price (BDT)</label>
                <input type="number" min="0" name="price" value={form.price} onChange={handleChange} className={inputClass} />
              </div>
            )}

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Pet name</label>
              <input type="text" name="name" value={form.name} onChange={handleChange} className={inputClass} />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Species</label>
              <select name="species" value={form.species} onChange={handleChange} className={inputClass}>
                <option value="">Select species</option>
                {speciesList.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Breed</label>
              <input type="text" name="breed" value={form.breed} onChange={handleChange} className={inputClass} />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Age</label>
              <input type="text" name="age" value={form.age} onChange={handleChange} placeholder="e.g. 8 months" className={inputClass} />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">City</label>
              <select name="city" value={form.city} onChange={handleChange} className={inputClass}>
                <option value="">Select city</option>
                {cities.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Photos</label>
              <input type="file" accept="image/*" multiple className="block w-full text-sm text-slate-600" />
<<<<<<< HEAD
              <p className="mt-1 text-xs text-slate-500">Photo upload is coming soon.</p>
=======
>>>>>>> 2a2271198968af94cdeea52707f1f61b30ee26b6
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Description</label>
            <textarea rows="3" name="description" value={form.description} onChange={handleChange} className={inputClass} />
          </div>

          <div>
            <p className="mb-2 text-sm font-medium text-slate-700">Medical records</p>
            <div className="flex flex-wrap gap-4">
              {medicalOptions.map((tag) => (
                <label key={tag} className="flex items-center gap-2 text-sm text-slate-700">
                  <input type="checkbox" checked={form.medical.includes(tag)} onChange={() => toggleMedical(tag)} />
                  {tag}
                </label>
              ))}
            </div>
          </div>

<<<<<<< HEAD
          <button
            type="submit"
            disabled={submitting}
            className="rounded-md bg-primary-600 px-5 py-2 text-sm font-medium text-white hover:bg-primary-700 disabled:opacity-60"
          >
            {submitting ? 'Submitting...' : 'Submit for approval'}
=======
          <button type="submit" className="rounded-md bg-primary-600 px-5 py-2 text-sm font-medium text-white hover:bg-primary-700">
            Submit for approval
>>>>>>> 2a2271198968af94cdeea52707f1f61b30ee26b6
          </button>
        </form>
      </section>
    </div>
  );
<<<<<<< HEAD
}
=======
}
>>>>>>> 2a2271198968af94cdeea52707f1f61b30ee26b6
