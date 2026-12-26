'use client';

import { useEffect, useId, useRef, useState } from 'react';

export interface SelectedPlace {
  placeId: string;
  name: string;
  formattedAddress: string;
  rating?: number;
  reviewCount?: number;
}

interface PlaceResult {
  placeId: string;
  name: string;
  formattedAddress: string;
  rating?: number;
  reviewCount?: number;
}

interface Props {
  label: string;
  required?: boolean;
  optional?: boolean;
  value: string;
  city: string;
  selected: SelectedPlace | null;
  placeholder?: string;
  onValueChange: (value: string) => void;
  onSelect: (place: SelectedPlace) => void;
  onClear: () => void;
}

function looksLikeUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export default function PlaceAutocomplete({
  label,
  required,
  optional,
  value,
  city,
  selected,
  placeholder,
  onValueChange,
  onSelect,
  onClear,
}: Props) {
  const inputId = useId();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [results, setResults] = useState<PlaceResult[]>([]);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onDocClick(event: MouseEvent) {
      if (!wrapRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  useEffect(() => {
    if (selected || looksLikeUrl(value) || value.trim().length < 2) {
      setResults([]);
      setOpen(false);
      setSearched(false);
      return;
    }

    const handle = window.setTimeout(async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({ q: value.trim() });
        if (city.trim()) params.set('city', city.trim());
        const res = await fetch(`/api/places/search?${params.toString()}`);
        const data = await res.json();
        const next = Array.isArray(data.results) ? data.results : [];
        setResults(next);
        setOpen(next.length > 0);
        setSearched(true);
      } catch {
        setResults([]);
        setSearched(true);
      } finally {
        setLoading(false);
      }
    }, 280);

    return () => window.clearTimeout(handle);
  }, [value, city, selected]);

  return (
    <div ref={wrapRef} className="relative">
      <label htmlFor={inputId} className="block text-sm font-semibold text-cream mb-2">
        {label}{' '}
        {required ? <span className="text-red-accent">*</span> : null}
        {optional ? <span className="text-cream-muted font-normal">(optional)</span> : null}
      </label>

      {selected ? (
        <div className="w-full bg-cream-faint border border-cream-border rounded-lg px-4 py-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-cream text-sm font-semibold">{selected.name}</p>
              <p className="text-cream-muted text-xs mt-1">{selected.formattedAddress}</p>
              <p className="text-green-positive text-xs mt-2">Verified Google listing</p>
            </div>
            <button
              type="button"
              onClick={onClear}
              className="text-xs text-cream-muted hover:text-cream underline"
            >
              Change
            </button>
          </div>
        </div>
      ) : (
        <>
          <input
            id={inputId}
            type="text"
            autoComplete="off"
            placeholder={placeholder}
            value={value}
            onChange={(e) => onValueChange(e.target.value)}
            required={required}
            className="w-full bg-cream-faint border border-cream-border rounded-lg px-4 py-3 text-cream placeholder:text-cream-muted focus:outline-none focus:border-red-accent transition-colors text-sm"
          />
          {loading ? (
            <p className="text-cream-muted text-xs mt-1">Searching Google listings…</p>
          ) : null}
          {open && results.length > 0 ? (
            <ul className="absolute z-20 mt-1 w-full bg-bg border border-cream-border rounded-lg overflow-hidden shadow-lg">
              {results.map((place) => (
                <li key={place.placeId}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelect(place);
                      setOpen(false);
                    }}
                    className="w-full text-left px-4 py-3 hover:bg-cream-faint transition-colors"
                  >
                    <span className="block text-cream text-sm">{place.name}</span>
                    <span className="block text-cream-muted text-xs mt-0.5">
                      {place.formattedAddress}
                    </span>
                    {place.rating || place.reviewCount ? (
                      <span className="block text-cream-muted text-xs mt-0.5">
                        {place.rating ? `${place.rating.toFixed(1)} stars` : 'No rating yet'}
                        {typeof place.reviewCount === 'number'
                          ? ` · ${place.reviewCount} reviews`
                          : ''}
                      </span>
                    ) : null}
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
          {searched && !loading && value.trim().length >= 2 && results.length === 0 ? (
            <p className="text-cream-muted text-xs mt-1">
              {city.trim()
                ? 'No Google listing matched. You can keep this name and we will search with the city.'
                : 'No Google listing matched. You can keep this name, or add a city to narrow the search.'}
            </p>
          ) : null}
        </>
      )}
    </div>
  );
}
