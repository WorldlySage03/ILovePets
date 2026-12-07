import { useEffect, useState } from 'react';
import { ExternalLink, LocateFixed, MapPin } from 'lucide-react';
import { Button, Select } from '@/components/ui';
import { CITIES, buildPresetLocation, getAreas } from '@/data/locations';
import { mapsLink } from '@/utils/contact';
import { detectPosition } from '@/utils/location';

// Controlled picker. `value` and `onChange` use the location object:
// { city, area, lat, lng, label, source }. Two ways to choose: GPS or city + area.
export default function LocationPicker({ value, onChange, error }) {
  const [city, setCity] = useState(value?.city ?? '');
  const [detecting, setDetecting] = useState(false);
  const [detectError, setDetectError] = useState('');

  useEffect(() => {
    if (value?.city) setCity(value.city);
    else if (!value) setCity('');
  }, [value]);

  async function handleDetect() {
    setDetecting(true);
    setDetectError('');
    try {
      onChange(await detectPosition());
    } catch (err) {
      setDetectError(err.message);
    } finally {
      setDetecting(false);
    }
  }

  function handleCityChange(event) {
    const nextCity = event.target.value;
    setCity(nextCity);
    if (nextCity !== value?.city) onChange(null);
  }

  function handleAreaChange(event) {
    onChange(buildPresetLocation(city, event.target.value));
  }

  const areaValue = value?.source === 'preset' ? value.area : '';

  return (
    <div className="space-y-4">
      <div>
        <Button variant="outline" onClick={handleDetect} disabled={detecting} className="w-full sm:w-auto">
          <LocateFixed className="h-4 w-4" aria-hidden="true" />
          {detecting ? 'Detecting...' : 'Use my current location'}
        </Button>
        {detectError && <p className="mt-2 text-sm text-red-600">{detectError}</p>}
      </div>

      <div className="flex items-center gap-3 text-xs font-medium uppercase tracking-wide text-slate-400">
        <span className="h-px flex-1 bg-slate-200" />
        or choose your area
        <span className="h-px flex-1 bg-slate-200" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Select label="City" value={city} onChange={handleCityChange} options={CITIES} placeholder="Select city" />
        <Select
          label="Area"
          value={areaValue}
          onChange={handleAreaChange}
          options={getAreas(city).map((area) => area.name)}
          placeholder={city ? 'Select area' : 'Choose a city first'}
          disabled={!city}
        />
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      {value && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-primary-50 px-3 py-2 text-sm text-primary-900">
          <p className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              {value.label}
              {value.source === 'gps' && <span className="text-primary-700"> (detected by GPS)</span>}
            </span>
          </p>
          {typeof value.lat === 'number' && typeof value.lng === 'number' && (
            <a
              href={mapsLink({ lat: value.lat, lng: value.lng })}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary-800 hover:underline"
            >
              Open in Google Maps
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          )}
        </div>
      )}
    </div>
  );
}
