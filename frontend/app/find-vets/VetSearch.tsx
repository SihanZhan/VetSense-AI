"use client";

import { useState } from "react";

type Kind = "emergency" | "any";

const QUERIES: Record<Kind, string> = {
  emergency: "24 hour emergency vet",
  any: "veterinarian",
};

function mapsUrl(kind: Kind, place: string): string {
  const query = `${QUERIES[kind]} near ${place}`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

function mapsUrlAt(kind: Kind, lat: number, lng: number): string {
  const query = encodeURIComponent(QUERIES[kind]);
  return `https://www.google.com/maps/search/${query}/@${lat.toFixed(5)},${lng.toFixed(5)},13z`;
}

export default function VetSearch() {
  const [kind, setKind] = useState<Kind>("emergency");
  const [place, setPlace] = useState("");
  const [status, setStatus] = useState<string | null>(null);

  function open(url: string) {
    window.open(url, "_blank", "noopener,noreferrer");
  }

  function handleSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (place.trim() === "") {
      setStatus("Enter a city, address or ZIP code, or use your location.");
      return;
    }
    setStatus(null);
    open(mapsUrl(kind, place.trim()));
  }

  function handleUseLocation() {
    if (!("geolocation" in navigator)) {
      setStatus("Your browser can't share your location. Enter a place instead.");
      return;
    }
    setStatus("Finding your location...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setStatus(null);
        open(mapsUrlAt(kind, pos.coords.latitude, pos.coords.longitude));
      },
      () => {
        setStatus("We couldn't get your location. Enter a place instead.");
      },
      { timeout: 10000 },
    );
  }

  return (
    <form className="card form" onSubmit={handleSearch}>
      <fieldset>
        <legend>Looking for</legend>
        <div className="segmented">
          <label className={kind === "emergency" ? "selected" : undefined}>
            <input
              type="radio"
              name="kind"
              checked={kind === "emergency"}
              onChange={() => setKind("emergency")}
            />
            Emergency vet (24h)
          </label>
          <label className={kind === "any" ? "selected" : undefined}>
            <input
              type="radio"
              name="kind"
              checked={kind === "any"}
              onChange={() => setKind("any")}
            />
            Any vet
          </label>
        </div>
      </fieldset>

      <label className="field">
        <span>Where are you?</span>
        <input
          type="text"
          value={place}
          onChange={(e) => setPlace(e.target.value)}
          placeholder="City, address or ZIP code"
          autoComplete="postal-code"
        />
      </label>

      {status && (
        <p className="hint" role="status">
          {status}
        </p>
      )}

      <div className="actions">
        <button type="submit" className="button">
          Search on Google Maps
        </button>
        <button
          type="button"
          className="button button-secondary"
          onClick={handleUseLocation}
        >
          Use my location
        </button>
      </div>
    </form>
  );
}
