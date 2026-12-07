import { useEffect, useRef, useState } from 'react';
import {
  DEFAULT_MAP_CENTER,
  getFallbackTileLayer,
  getMapTileLayer,
  loadLeaflet,
} from '@/services/geoapify';
import { cn } from '@/utils/cn';

function createPinIcon(L, color = '#17695f') {
  return L.divIcon({
    className: 'ilovepets-map-pin',
    html: `<svg width="28" height="36" viewBox="0 0 28 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M14 0C6.268 0 0 6.268 0 14c0 9.625 14 22 14 22s14-12.375 14-22C28 6.268 21.732 0 14 0z" fill="${color}"/>
      <circle cx="14" cy="13.5" r="5.5" fill="#ffffff"/>
    </svg>`,
    iconSize: [28, 36],
    iconAnchor: [14, 36],
    popupAnchor: [0, -34],
  });
}

/**
 * Reusable interactive map powered by Geoapify tiles + Leaflet.
 * - Marker display: pass `markers=[{ id, lat, lng, title, subtitle, color, actionLabel, onOpen }]`
 * - Interactive pin picker: pass `selectable`, `selectedPosition={{ lat, lng }}`, `onSelectPosition(coords)`
 */
export default function GeoapifyMap({
  center,
  zoom = 14,
  markers = [],
  selectable = false,
  selectedPosition = null,
  onSelectPosition,
  pinColor = '#d92d20',
  className = 'h-64 w-full rounded-xl border border-slate-200',
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const leafletRef = useRef(null);
  const pickerMarkerRef = useRef(null);
  const listLayerRef = useRef(null);
  const onSelectRef = useRef(onSelectPosition);
  onSelectRef.current = onSelectPosition;

  const [status, setStatus] = useState('loading');
  const [errorMessage, setErrorMessage] = useState('');

  // Initialize Leaflet map once on a visible (non-hidden) container
  useEffect(() => {
    let cancelled = false;
    let resizeObserver = null;
    let resizeTimer = null;

    loadLeaflet()
      .then((L) => {
        if (cancelled || !containerRef.current) return;
        leafletRef.current = L;

        const initialCenter =
          selectedPosition ||
          center ||
          (markers[0] ? { lat: markers[0].lat, lng: markers[0].lng } : DEFAULT_MAP_CENTER);

        const map = L.map(containerRef.current, {
          center: [initialCenter.lat, initialCenter.lng],
          zoom,
          zoomControl: true,
        });

        const tile = getMapTileLayer();
        let activeLayer = L.tileLayer(tile.url, {
          attribution: tile.attribution,
          maxZoom: tile.maxZoom,
        }).addTo(map);

        if (tile.isGeoapify) {
          let switched = false;
          activeLayer.on('tileerror', () => {
            if (switched || cancelled) return;
            switched = true;
            const fallback = getFallbackTileLayer();
            map.removeLayer(activeLayer);
            activeLayer = L.tileLayer(fallback.url, {
              attribution: fallback.attribution,
              maxZoom: fallback.maxZoom,
            }).addTo(map);
          });
        }

        listLayerRef.current = L.layerGroup().addTo(map);
        mapRef.current = map;

        if (selectable) {
          map.on('click', (event) => {
            onSelectRef.current?.({
              lat: event.latlng.lat,
              lng: event.latlng.lng,
            });
          });
        }

        if (typeof ResizeObserver !== 'undefined') {
          resizeObserver = new ResizeObserver(() => {
            map.invalidateSize();
          });
          resizeObserver.observe(containerRef.current);
        }

        resizeTimer = setTimeout(() => {
          map.invalidateSize();
        }, 150);

        setStatus('ready');
      })
      .catch((err) => {
        if (!cancelled) {
          setStatus('error');
          setErrorMessage(err.message);
        }
      });

    return () => {
      cancelled = true;
      if (resizeTimer) clearTimeout(resizeTimer);
      if (resizeObserver) resizeObserver.disconnect();
      if (pickerMarkerRef.current) {
        pickerMarkerRef.current.remove();
        pickerMarkerRef.current = null;
      }
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [selectable]);

  // Sync interactive picker marker
  useEffect(() => {
    const map = mapRef.current;
    const L = leafletRef.current;
    if (status !== 'ready' || !map || !L || !selectable) return;

    if (!selectedPosition) {
      if (pickerMarkerRef.current) {
        pickerMarkerRef.current.remove();
        pickerMarkerRef.current = null;
      }
      return;
    }

    const latLng = [selectedPosition.lat, selectedPosition.lng];
    if (!pickerMarkerRef.current) {
      const marker = L.marker(latLng, {
        draggable: true,
        icon: createPinIcon(L, pinColor),
      }).addTo(map);
      marker.on('dragend', () => {
        const pos = marker.getLatLng();
        onSelectRef.current?.({ lat: pos.lat, lng: pos.lng });
      });
      pickerMarkerRef.current = marker;
    } else {
      pickerMarkerRef.current.setLatLng(latLng);
    }

    map.setView(latLng, Math.max(map.getZoom(), 15), { animate: false });
  }, [status, selectable, pinColor, selectedPosition?.lat, selectedPosition?.lng]);

  // Sync read-only markers
  useEffect(() => {
    const map = mapRef.current;
    const L = leafletRef.current;
    const layer = listLayerRef.current;
    if (status !== 'ready' || !map || !L || !layer) return;

    layer.clearLayers();

    const validMarkers = markers.filter(
      (m) => typeof m.lat === 'number' && typeof m.lng === 'number'
    );
    if (validMarkers.length === 0) return;

    const bounds = [];

    validMarkers.forEach((item) => {
      const latLng = [item.lat, item.lng];
      bounds.push(latLng);

      const marker = L.marker(latLng, {
        icon: createPinIcon(L, item.color || '#17695f'),
      });

      if (item.title || item.subtitle || item.onOpen) {
        const wrapper = document.createElement('div');
        wrapper.style.minWidth = '150px';

        if (item.title) {
          const titleEl = document.createElement('p');
          titleEl.textContent = item.title;
          titleEl.style.fontWeight = '600';
          titleEl.style.fontSize = '14px';
          titleEl.style.margin = '0 0 4px 0';
          titleEl.style.color = '#0f172a';
          wrapper.appendChild(titleEl);
        }

        if (item.subtitle) {
          const subEl = document.createElement('p');
          subEl.textContent = item.subtitle;
          subEl.style.fontSize = '12px';
          subEl.style.margin = '0';
          subEl.style.color = '#475569';
          wrapper.appendChild(subEl);
        }

        if (item.onOpen) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.textContent = item.actionLabel || 'View details';
          btn.style.marginTop = '8px';
          btn.style.fontSize = '12px';
          btn.style.fontWeight = '600';
          btn.style.color = '#17695f';
          btn.style.background = 'none';
          btn.style.border = 'none';
          btn.style.padding = '0';
          btn.style.cursor = 'pointer';
          btn.onclick = () => item.onOpen(item);
          wrapper.appendChild(btn);
        }

        marker.bindPopup(wrapper);
      }

      marker.addTo(layer);
    });

    if (validMarkers.length === 1) {
      map.setView(bounds[0], zoom, { animate: false });
    } else if (!selectable && bounds.length > 1) {
      map.fitBounds(bounds, { padding: [36, 36] });
    }
  }, [status, markers, zoom, selectable]);

  if (status === 'error') {
    return (
      <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
        {errorMessage || 'Map could not be loaded.'}
      </p>
    );
  }

  return (
    <div className="relative z-0">
      <div
        ref={containerRef}
        className={cn(className, 'overflow-hidden bg-slate-100')}
        aria-label="Interactive location map"
      />
      {status === 'loading' && (
        <div
          className={cn(
            'pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-slate-100 text-sm text-slate-500',
            className
          )}
        >
          Loading map…
        </div>
      )}
    </div>
  );
}
