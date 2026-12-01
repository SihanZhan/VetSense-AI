/**
 * Client for the VetSense triage backend.
 *
 * The backend's triage rules live in backend/triage_logic.py. That module is
 * plain Python and is not served over HTTP yet, so this client works in two
 * modes:
 *
 * - If NEXT_PUBLIC_API_URL is set, it POSTs to `${NEXT_PUBLIC_API_URL}/triage`
 *   and expects the same shape that `triage_patient()` returns.
 * - Otherwise it runs the same rules in the browser (see lib/triage.ts), so the
 *   app works on its own while the API is being built.
 */

import { localTriage } from "./triage";

export type Species = "cat" | "dog" | "other";
export type Urgency = "HIGH" | "MEDIUM" | "LOW";
export type VitalStatus = "NORMAL" | "ELEVATED" | "FEVER" | "CRITICAL";

export interface TriageRequest {
  species: Species;
  symptoms: string;
  /** Beats per minute */
  heart_rate?: number;
  /** Degrees Fahrenheit */
  temperature?: number;
  /** Breaths per minute */
  respiratory_rate?: number;
}

/** Mirrors the dict returned by triage_patient() in backend/triage_logic.py. */
export interface TriageResponse {
  urgency: Urgency;
  action: string;
  vitals: {
    heart_rate: VitalStatus | null;
    temperature: VitalStatus | null;
    respiratory_rate: VitalStatus | null;
  };
  /** Red flags found in the symptom description. Optional on the backend. */
  red_flags?: string[];
  /** Where the answer came from, so the UI can say so. */
  source: "api" | "local";
}

const API_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "");

export function isApiConfigured(): boolean {
  return Boolean(API_URL);
}

export async function getTriage(req: TriageRequest): Promise<TriageResponse> {
  if (!API_URL) {
    return localTriage(req);
  }

  const res = await fetch(`${API_URL}/triage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(req),
  });

  if (!res.ok) {
    throw new Error(`Triage request failed (${res.status})`);
  }

  const data = (await res.json()) as Omit<TriageResponse, "source">;
  return { ...data, source: "api" };
}
