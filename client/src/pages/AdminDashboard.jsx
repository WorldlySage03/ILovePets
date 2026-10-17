import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../api';

const statusColor = {
  approved: 'bg-green-100 text-green-800',
  pending: 'bg-amber-100 text-amber-800',
  hidden: 'bg-slate-100 text-slate-700',
  rejected: 'bg-red-100 text-red-800',
};

export default function AdminDashboard() {
  const { user } = useAuth();

  const [listings, setListings] = useState([]);
  const [users, setUsers] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    if (!isAdmin) return;
    let cancelled = false;

    Promise.all([api('/pets/all'), api('/users'), api('/reports')])
      .then(([petData, userData, reportData]) => {
        if (cancelled) return;
        setListings(petData);
        setUsers(userData);
        setReports(reportData);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Could not load admin data.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isAdmin]);

  if (!user) return <Navigate to="/login" />;
  if (!isAdmin) return <Navigate to="/" />;

  async function setListingStatus(id, status) {
    setError('');
    try {
      const updated = await api(`/pets/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      setListings(listings.map((pet) => (pet._id === id ? { ...pet, status: updated.status } : pet)));
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteListing(id) {
    if (!window.confirm('Delete this listing permanently?')) return;
    setError('');
    try {
      await api(`/pets/${id}`, { method: 'DELETE' });
      setListings(listings.filter((pet) => pet._id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  async function changeRole(id, role) {
    setError('');
    try {
      const updated = await api(`/users/${id}/role`, {
        method: 'PATCH',
        body: JSON.stringify({ role }),
      });
      setUsers(users.map((u) => (u._id === id ? { ...u, role: updated.role } : u)));
    } catch (err) {
      setError(err.message);
    }
  }

  async function changeReportStatus(id, status) {
    setError('');
    try {
      const updated = await api(`/reports/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      setReports(reports.map((r) => (r._id === id ? { ...r, status: updated.status } : r)));
    } catch (err) {
      setError(err.message);
    }
  }

  const pendingCount = listings.filter((p) => p.status === 'pending').length;
  const openReports = reports.filter((r) => r.status !== 'rescued').length;

  const selectClass = 'rounded-md border border-slate-300 bg-white px-2 py-1 text-sm disabled:opacity-60';
  const thClass = 'px-4 py-3';

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-2xl font-semibold text-slate-900">Admin dashboard</h1>
      <p className="mt-1 text-sm text-slate-600">
        Moderate listings, manage users and follow stray animal reports.
      </p>

      {error && <p className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      {loading && <p className="mt-4 text-sm text-slate-600">Loading...</p>}

      {/* summary numbers */}
      <div className="mt-6 grid gap-4 sm:grid-cols-4">
        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Listings</p>
          <p className="mt-1 text-2xl font-semibold text-slate-900">{listings.length}</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Awaiting approval</p>
          <p className="mt-1 text-2xl font-semibold text-slate-900">{pendingCount}</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Users</p>
          <p className="mt-1 text-2xl font-semibold text-slate-900">{users.length}</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Open stray reports</p>
          <p className="mt-1 text-2xl font-semibold text-slate-900">{openReports}</p>
        </div>
      </div>

      {/* listings */}
      <section className="mt-10">
        <h2 className="mb-3 text-lg font-semibold text-slate-900">Listings</h2>
        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
              <tr>
                <th className={thClass}>Pet</th>
                <th className={thClass}>Seller</th>
                <th className={thClass}>Type</th>
                <th className={thClass}>Price</th>
                <th className={thClass}>Status</th>
                <th className={thClass}>Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {!loading && listings.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-4 py-8 text-center text-slate-500">
                    No listings yet.
                  </td>
                </tr>
              )}
              {listings.map((pet) => (
                <tr key={pet._id}>
                  <td className="px-4 py-3">
                    {pet.status === 'approved' ? (
                      <Link to={`/pets/${pet._id}`} className="font-medium text-slate-900 hover:text-primary-700">
                        {pet.name}
                      </Link>
                    ) : (
                      <span className="font-medium text-slate-900">{pet.name}</span>
                    )}
                    <p className="text-xs text-slate-500">{pet.species} &middot; {pet.city}</p>
                  </td>
                  <td className="px-4 py-3">{pet.seller?.name || 'Deleted user'}</td>
                  <td className="px-4 py-3 capitalize">{pet.type}</td>
                  <td className="px-4 py-3">
                    {pet.type === 'adoption' ? 'Free' : `BDT ${pet.price.toLocaleString()}`}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={
                        'rounded px-2 py-0.5 text-xs font-medium capitalize ' +
                        (statusColor[pet.status] || 'bg-slate-100 text-slate-700')
                      }
                    >
                      {pet.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      {pet.status !== 'approved' && (
                        <button
                          onClick={() => setListingStatus(pet._id, 'approved')}
                          className="rounded-md bg-primary-600 px-3 py-1 text-xs text-white hover:bg-primary-700"
                        >
                          Approve
                        </button>
                      )}
                      {pet.status !== 'hidden' && (
                        <button
                          onClick={() => setListingStatus(pet._id, 'hidden')}
                          className="rounded-md border border-slate-300 px-3 py-1 text-xs text-slate-700 hover:bg-slate-50"
                        >
                          Hide
                        </button>
                      )}
                      <button
                        onClick={() => deleteListing(pet._id)}
                        className="rounded-md border border-red-300 px-3 py-1 text-xs text-red-700 hover:bg-red-50"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* users */}
      <section className="mt-10">
        <h2 className="mb-3 text-lg font-semibold text-slate-900">Users</h2>
        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
              <tr>
                <th className={thClass}>Name</th>
                <th className={thClass}>Email</th>
                <th className={thClass}>Phone</th>
                <th className={thClass}>Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {users.map((u) => (
                <tr key={u._id}>
                  <td className="px-4 py-3 font-medium text-slate-900">{u.name}</td>
                  <td className="px-4 py-3">{u.email}</td>
                  <td className="px-4 py-3">{u.phone || '-'}</td>
                  <td className="px-4 py-3">
                    <select
                      value={u.role}
                      onChange={(e) => changeRole(u._id, e.target.value)}
                      disabled={u.uid === user.id}
                      title={u.uid === user.id ? 'You cannot change your own role' : ''}
                      className={selectClass}
                    >
                      <option value="buyer">Adopter / Buyer</option>
                      <option value="seller">Seller / Shelter</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* stray reports */}
      <section className="mt-10">
        <h2 className="mb-3 text-lg font-semibold text-slate-900">Stray reports</h2>
        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
              <tr>
                <th className={thClass}>Location</th>
                <th className={thClass}>Description</th>
                <th className={thClass}>Urgency</th>
                <th className={thClass}>Reporter</th>
                <th className={thClass}>Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {!loading && reports.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-4 py-8 text-center text-slate-500">
                    No stray reports yet.
                  </td>
                </tr>
              )}
              {reports.map((report) => (
                <tr key={report._id}>
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-900">{report.city}</p>
                    <p className="text-xs text-slate-500">{report.location}</p>
                  </td>
                  <td className="px-4 py-3">{report.description}</td>
                  <td className="px-4 py-3 capitalize">{report.urgency}</td>
                  <td className="px-4 py-3">{report.phone}</td>
                  <td className="px-4 py-3">
                    <select
                      value={report.status}
                      onChange={(e) => changeReportStatus(report._id, e.target.value)}
                      className={selectClass}
                    >
                      <option value="pending">Pending</option>
                      <option value="in-progress">In progress</option>
                      <option value="rescued">Rescued</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}