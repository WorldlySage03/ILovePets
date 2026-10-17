import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { pets, formatPrice } from '../data/pets';

// Mock data for the admin tables. Replace with API calls later.
const initialUsers = [
  { id: 'b1', name: 'Rafi Ahmed', email: 'buyer@ilovepets.bd', role: 'buyer' },
  { id: 's1', name: 'Paws Care Shelter', email: 'seller@ilovepets.bd', role: 'seller' },
  { id: 's2', name: 'Nusrat Jahan', email: 'nusrat@example.com', role: 'seller' },
  { id: 'b2', name: 'Imran Hossain', email: 'imran@example.com', role: 'buyer' },
];

const initialReports = [
  {
    id: 1,
    city: 'Chattogram',
    location: 'Near Muradpur bus stop',
    description: 'Injured dog with a wounded hind leg.',
    urgency: 'high',
    phone: '01811000001',
    status: 'in-progress',
  },
  {
    id: 2,
    city: 'Dhaka',
    location: 'Dhanmondi Lake, Road 8',
    description: 'Three kittens abandoned in a box.',
    urgency: 'medium',
    phone: '01811000002',
    status: 'pending',
  },
  {
    id: 3,
    city: 'Khulna',
    location: 'Sonadanga bus terminal',
    description: 'Puppy trapped in a drain, now safe.',
    urgency: 'low',
    phone: '01811000004',
    status: 'rescued',
  },
];

const statusColor = {
  approved: 'bg-green-100 text-green-800',
  pending: 'bg-amber-100 text-amber-800',
  hidden: 'bg-slate-100 text-slate-700',
};

export default function AdminDashboard() {
  const { user } = useAuth();

  const [listings, setListings] = useState(pets);
  const [users, setUsers] = useState(initialUsers);
  const [reports, setReports] = useState(initialReports);

  if (!user) return <Navigate to="/login" />;
  if (user.role !== 'admin') return <Navigate to="/" />;

  function setListingStatus(id, status) {
    setListings(listings.map((pet) => (pet.id === id ? { ...pet, status } : pet)));
  }

  function deleteListing(id) {
    setListings(listings.filter((pet) => pet.id !== id));
  }

  function changeRole(id, role) {
    setUsers(users.map((u) => (u.id === id ? { ...u, role } : u)));
  }

  function changeReportStatus(id, status) {
    setReports(reports.map((r) => (r.id === id ? { ...r, status } : r)));
  }

  const pendingCount = listings.filter((p) => p.status === 'pending').length;
  const openReports = reports.filter((r) => r.status !== 'rescued').length;

  const selectClass = 'rounded-md border border-slate-300 bg-white px-2 py-1 text-sm';
  const thClass = 'px-4 py-3';

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-2xl font-semibold text-slate-900">Admin dashboard</h1>
      <p className="mt-1 text-sm text-slate-600">
        Moderate listings, manage users and follow stray animal reports.
      </p>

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
              {listings.map((pet) => (
                <tr key={pet.id}>
                  <td className="px-4 py-3">
                    <Link to={`/pets/${pet.id}`} className="font-medium text-slate-900 hover:text-primary-700">
                      {pet.name}
                    </Link>
                    <p className="text-xs text-slate-500">{pet.species} &middot; {pet.city}</p>
                  </td>
                  <td className="px-4 py-3">{pet.seller.name}</td>
                  <td className="px-4 py-3 capitalize">{pet.type}</td>
                  <td className="px-4 py-3">{formatPrice(pet)}</td>
                  <td className="px-4 py-3">
                    <span className={'rounded px-2 py-0.5 text-xs font-medium capitalize ' + statusColor[pet.status]}>
                      {pet.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      {pet.status !== 'approved' && (
                        <button
                          onClick={() => setListingStatus(pet.id, 'approved')}
                          className="rounded-md bg-primary-600 px-3 py-1 text-xs text-white hover:bg-primary-700"
                        >
                          Approve
                        </button>
                      )}
                      {pet.status !== 'hidden' && (
                        <button
                          onClick={() => setListingStatus(pet.id, 'hidden')}
                          className="rounded-md border border-slate-300 px-3 py-1 text-xs text-slate-700 hover:bg-slate-50"
                        >
                          Hide
                        </button>
                      )}
                      <button
                        onClick={() => deleteListing(pet.id)}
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
                <th className={thClass}>Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-3 font-medium text-slate-900">{u.name}</td>
                  <td className="px-4 py-3">{u.email}</td>
                  <td className="px-4 py-3">
                    <select value={u.role} onChange={(e) => changeRole(u.id, e.target.value)} className={selectClass}>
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
              {reports.map((report) => (
                <tr key={report.id}>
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
                      onChange={(e) => changeReportStatus(report.id, e.target.value)}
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
