import { useState } from 'react';
import { Link } from 'react-router-dom';
import { cities } from '../data/pets';

const inputClass =
  'w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-primary-600 focus:outline-none';

export default function ReportStray() {
  const [city, setCity] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [urgency, setUrgency] = useState('medium');
  const [phone, setPhone] = useState('');
  const [photoName, setPhotoName] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();

    if (!city || !location || !description || !phone) {
      setError('Please fill in all required fields.');
      return;
    }

    // TODO: send the report to the backend (POST /api/stray-reports)
    setError('');
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-lg border border-slate-200 bg-white p-8">
          <h1 className="text-xl font-semibold text-slate-900">Report submitted</h1>
          <p className="mt-2 text-sm text-slate-600">
            Thank you. The rescue team will review your report and update its status.
          </p>
          <Link to="/" className="mt-5 inline-block text-sm font-medium text-primary-700 hover:underline">
            Back to home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="text-2xl font-semibold text-slate-900">Report a stray animal</h1>
      <p className="mt-1 text-sm text-slate-600">
        Tell us where the animal is and what condition it is in.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-5 rounded-lg border border-slate-200 bg-white p-6">
        {error && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">City *</label>
            <select value={city} onChange={(e) => setCity(e.target.value)} className={inputClass}>
              <option value="">Select city</option>
              {cities.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Urgency</label>
            <select value={urgency} onChange={(e) => setUrgency(e.target.value)} className={inputClass}>
              <option value="low">Low - animal appears safe</option>
              <option value="medium">Medium - needs attention soon</option>
              <option value="high">High - injured or in danger</option>
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Exact location *</label>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Area, road, nearby landmark"
            className={inputClass}
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Description *</label>
          <textarea
            rows="4"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Type of animal, injuries, behaviour"
            className={inputClass}
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Photo (optional)</label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setPhotoName(e.target.files[0] ? e.target.files[0].name : '')}
            className="block w-full text-sm text-slate-600"
          />
          {photoName && <p className="mt-1 text-xs text-slate-500">Selected: {photoName}</p>}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Your contact number *</label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="01XXXXXXXXX"
            className={inputClass}
          />
        </div>

        <button type="submit" className="rounded-md bg-primary-600 px-5 py-2 text-sm font-medium text-white hover:bg-primary-700">
          Submit report
        </button>
      </form>
    </div>
  );
}
