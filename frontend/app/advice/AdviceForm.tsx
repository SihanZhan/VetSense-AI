"use client";

import Link from "next/link";
import { useState } from "react";
import UrgencyBadge from "@/components/UrgencyBadge";
import {
  getTriage,
  isApiConfigured,
  type Species,
  type TriageResponse,
  type VitalStatus,
} from "@/lib/api";

function toNumber(value: string): number | undefined {
  if (value.trim() === "") return undefined;
  const n = Number(value);
  return Number.isFinite(n) ? n : undefined;
}

const VITAL_LABELS = {
  heart_rate: "Heart rate",
  temperature: "Temperature",
  respiratory_rate: "Breathing rate",
} as const;

function VitalRow({
  label,
  status,
}: {
  label: string;
  status: VitalStatus | null;
}) {
  if (!status) return null;
  return (
    <li>
      {label}: <span className={`vital vital-${status.toLowerCase()}`}>{status.toLowerCase()}</span>
    </li>
  );
}

export default function AdviceForm() {
  const [species, setSpecies] = useState<Species>("cat");
  const [symptoms, setSymptoms] = useState("");
  const [heartRate, setHeartRate] = useState("");
  const [temperature, setTemperature] = useState("");
  const [respiratoryRate, setRespiratoryRate] = useState("");
  const [result, setResult] = useState<TriageResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (symptoms.trim() === "") {
      setError("Please describe what you are seeing.");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const response = await getTriage({
        species,
        symptoms,
        heart_rate: toNumber(heartRate),
        temperature: toNumber(temperature),
        respiratory_rate: toNumber(respiratoryRate),
      });
      setResult(response);
    } catch (err) {
      setResult(null);
      setError(
        err instanceof Error
          ? `${err.message}. If you are worried, call your vet now.`
          : "Something went wrong. If you are worried, call your vet now.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="advice">
      <form className="card form" onSubmit={handleSubmit} noValidate>
        <fieldset>
          <legend>Pet</legend>
          <div className="segmented">
            {(["cat", "dog", "other"] as const).map((s) => (
              <label key={s} className={species === s ? "selected" : undefined}>
                <input
                  type="radio"
                  name="species"
                  value={s}
                  checked={species === s}
                  onChange={() => setSpecies(s)}
                />
                {s === "other" ? "Other" : s === "cat" ? "Cat" : "Dog"}
              </label>
            ))}
          </div>
        </fieldset>

        <label className="field">
          <span>What are you seeing?</span>
          <textarea
            rows={5}
            value={symptoms}
            onChange={(e) => setSymptoms(e.target.value)}
            placeholder="e.g. She chewed on a lily leaf an hour ago and has vomited twice."
            required
          />
        </label>

        <fieldset>
          <legend>Vitals (optional)</legend>
          <div className="vitals-grid">
            <label className="field">
              <span>Heart rate (bpm)</span>
              <input
                type="number"
                inputMode="numeric"
                min={0}
                value={heartRate}
                onChange={(e) => setHeartRate(e.target.value)}
              />
            </label>
            <label className="field">
              <span>Temperature (°F)</span>
              <input
                type="number"
                inputMode="decimal"
                step="0.1"
                min={0}
                value={temperature}
                onChange={(e) => setTemperature(e.target.value)}
              />
            </label>
            <label className="field">
              <span>Breaths per minute</span>
              <input
                type="number"
                inputMode="numeric"
                min={0}
                value={respiratoryRate}
                onChange={(e) => setRespiratoryRate(e.target.value)}
              />
            </label>
          </div>
          {species === "other" && (
            <p className="hint">
              Vital ranges differ a lot between species, so for other pets we
              go by the symptoms only.
            </p>
          )}
        </fieldset>

        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className="button" disabled={loading}>
          {loading ? "Checking..." : "Get guidance"}
        </button>
      </form>

      {result && (
        <section
          className={`card result result-${result.urgency.toLowerCase()}`}
          aria-live="polite"
        >
          <UrgencyBadge urgency={result.urgency} />
          <p className="result-action">{result.action}</p>

          {result.red_flags && result.red_flags.length > 0 && (
            <>
              <h2>Red flags</h2>
              <ul>
                {result.red_flags.map((flag) => (
                  <li key={flag}>{flag}</li>
                ))}
              </ul>
            </>
          )}

          {Object.values(result.vitals).some(Boolean) && (
            <>
              <h2>Vitals</h2>
              <ul>
                {(Object.keys(VITAL_LABELS) as (keyof typeof VITAL_LABELS)[]).map(
                  (key) => (
                    <VitalRow
                      key={key}
                      label={VITAL_LABELS[key]}
                      status={result.vitals[key]}
                    />
                  ),
                )}
              </ul>
            </>
          )}

          <p className="result-footer">
            {result.urgency === "HIGH" ? (
              <Link href="/find-vets" className="button">
                Find an emergency vet
              </Link>
            ) : (
              <Link href="/find-vets">Find a vet near you</Link>
            )}
          </p>
          <p className="hint">
            {isApiConfigured()
              ? "Assessed by the VetSense triage service."
              : "Assessed in your browser with VetSense's rule-based triage."}{" "}
            This is guidance, not a diagnosis.
          </p>
        </section>
      )}
    </div>
  );
}
