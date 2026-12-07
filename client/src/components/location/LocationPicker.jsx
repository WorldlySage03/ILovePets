import { useEffect, useRef, useState } from 'react';
import { ExternalLink, LocateFixed, MapPin, Search } from 'lucide-react';
import GeoapifyMap from '@/components/maps/GeoapifyMap';
import { Button, Input, Select } from '@/components/ui';
import useClickOutside from '@/hooks/useClickOutside';
import { CITIES, buildPresetLocation, getAreas } from '@/data/locations';
import {
  isGeoapifyConfigured,
  reverseGeocodeMapPin,
  searchGeoapifyPlaces,
} from '@/services/geoapify';
import { mapsLink } from '@/utils/contact';
import { detectPosition } from '@/utils/location';

// Controlled picker. `value` and `onChange` use:
// { city, area, lat, lng, label, placeId?, source }.
// Supports: interactive Geoapify map pin click/drag, Geoapify place search, GPS, and City/Area presets.
export default function LocationPicker({ value, onChange, error }) {
  const [city, setCity] = useState(value?.city ?? '');
  const [detecting, setDetecting] = useState(false);
  const [resolvingPin, setResolvingPin] = useState(false);
  const [detectError, setDetectError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [searching, setSearching] = useState(false);
  const searchBoxRef = useRef(null);
  const skipNextSearchRef = useRef(false);

  const geoapifyEnabled = isGeoapifyConfigured();

  useClickOutside(searchBoxRef, () => setSuggestions([]));

  useEffect(() => {
    if (value?.city) setCity(value.city);
    else if (!value) setCity('');
  }, [value]);

  // Debounced Geoapify autocomplete search (Bangladesh only)
  useEffect(() => {
    if (!geoapifyEnabled) return;
    if (skipNextSearchRef.current) {
      skipNextSearchRef.current = false;
      return;
    }
    const term = searchQuery.trim();
    if (term.length < 2) {
      setSuggestions([]);
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const results = await searchGeoapifyPlaces(term);
        if (!cancelled) setSuggestions(results);
      } catch {
        if (!cancelled) setSuggestions([]);
      } finally {
        if (!cancelled) setSearching(false);
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [geoapifyEnabled, searchQuery]);

  async function handleMapPin(coords) {
    setDetectError('');
    setResolvingPin(true);
    try {
      const resolved = await reverseGeocodeMapPin(coords);
      if (resolved.city) setCity(resolved.city);
      setSearchQuery('');
      setSuggestions([]);
      onChange(resolved);
    } finally {
      setResolvingPin(false);
    }
  }

  function handleSelectSuggestion(item) {
    skipNextSearchRef.current = true;
    if (item.city) setCity(item.city);
    setSearchQuery(item.label);
    setSuggestions([]);
    onChange(item);
  }

  async function handleDetect() {
    setDetecting(true);
    setDetectError('');
    try {
      const pos = await detectPosition();
      if (geoapifyEnabled) {
        const resolved = await reverseGeocodeMapPin({ lat: pos.lat, lng: pos.lng });
        if (resolved.city) setCity(resolved.city);
        onChange({ ...resolved, source: 'gps' });
      } else {
        onChange(pos);
      }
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
  const selectedPosition =
    value && typeof value.lat === 'number' && typeof value.lng === 'number'
      ? { lat: value.lat, lng: value.lng }
      : null;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Button
          variant="outline"
          onClick={handleDetect}
          disabled={detecting}
          className="w-full sm:w-auto"
        >
          <LocateFixed className="h-4 w-4" aria-hidden="true" />
          {detecting ? 'Detecting...' : 'Use my current location'}
        </Button>
        {resolvingPin && (
          <span className="text-xs text-slate-500">Finding address for pin…</span>
        )}
      </div>
      {detectError && <p className="text-sm text-red-600">{detectError}</p>}

      {geoapifyEnabled && (
        <div ref={searchBoxRef} className="relative">
          <Input
            label="Search place on map"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') e.preventDefault();
            }}
            placeholder="Search street, area, or landmark in Bangladesh"
            inputClassName="pl-9"
          />
          <Search
            className="pointer-events-none absolute left-3 top-[2.2rem] h-4 w-4 text-slate-400"
            aria-hidden="true"
          />
          {(suggestions.length > 0 || searching) && (
            <ul
              role="listbox"
              className="absolute left-0 right-0 z-30 mt-1 max-h-56 overflow-y-auto rounded-lg border border-slate-200 bg-white py-1 shadow-lg"
            >
              {searching && suggestions.length === 0 && (
                <li className="px-3 py-2 text-xs text-slate-500">Searching…</li>
              )}
              {suggestions.map((item, idx) => (
                <li key={`${item.lat}-${item.lng}-${idx}`}>
                  <button
                    type="button"
                    onClick={() => handleSelectSuggestion(item)}
                    className="flex w-full items-start gap-2 px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
                  >
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary-600" aria-hidden="true" />
                    <span className="line-clamp-2">{item.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="space-y-1.5">
        <p className="text-sm font-medium text-slate-700">
          Pick pin on map
        </p>
        <p className="text-xs text-slate-500">
          Click anywhere on the map or drag the pin to mark the exact spot.
        </p>
        <GeoapifyMap
          selectable
          selectedPosition={selectedPosition}
          onSelectPosition={handleMapPin}
          className="h-64 w-full rounded-xl border border-slate-200 sm:h-72"
        />
        {!geoapifyEnabled && (
          <p className="text-xs text-slate-500">
            Tip: Add <code className="font-mono">VITE_GEOAPIFY_API_KEY</code> in{' '}
            <code className="font-mono">client/.env</code> for Geoapify map tiles and place search.
          </p>
        )}
      </div>

      <div className="flex items-center gap-3 text-xs font-medium uppercase tracking-wide text-slate-400">
        <span className="h-px flex-1 bg-slate-200" />
        or choose your area
        <span className="h-px flex-1 bg-slate-200" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          label="City"
          value={city}
          onChange={handleCityChange}
          options={CITIES}
          placeholder="Select city"
        />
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
              {value.source === 'map' && <span className="text-primary-700"> (pinned on map)</span>}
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
