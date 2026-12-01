/**
 * In-browser triage used when no backend URL is configured.
 *
 * Vital-sign rules follow backend/triage_logic.py: any CRITICAL vital means
 * HIGH urgency, any ELEVATED/FEVER vital means MEDIUM, otherwise LOW. The heart
 * rate thresholds in the backend fit dogs; a healthy cat's resting heart rate is
 * 140-220 bpm, so cats get their own heart rate range here.
 *
 * On top of the vitals, the symptom text is scanned for red flags (toxins,
 * breathing trouble, seizures, a blocked bladder...) that need a vet right away
 * whatever the vitals say.
 */

import type {
  Species,
  TriageRequest,
  TriageResponse,
  Urgency,
  VitalStatus,
} from "./api";

export function assessHeartRate(
  heartRate: number,
  species: Species,
): VitalStatus {
  const [elevated, critical] = species === "cat" ? [220, 240] : [100, 140];
  if (heartRate > critical) return "CRITICAL";
  if (heartRate > elevated) return "ELEVATED";
  return "NORMAL";
}

export function assessTemperature(temperature: number): VitalStatus {
  if (temperature > 104) return "CRITICAL";
  if (temperature > 102.5) return "FEVER";
  return "NORMAL";
}

export function assessRespiratoryRate(respiratoryRate: number): VitalStatus {
  if (respiratoryRate > 40) return "CRITICAL";
  if (respiratoryRate > 30) return "ELEVATED";
  return "NORMAL";
}

interface Flag {
  label: string;
  patterns: RegExp[];
}

/** Any of these means the pet should be seen now. */
const RED_FLAGS: Flag[] = [
  {
    label: "Possible poisoning (lilies, chocolate, xylitol, grapes, medication, antifreeze or rodent bait)",
    patterns: [
      /\blil(y|ies)\b/,
      /chocolate/,
      /xylitol/,
      /\bgrapes?\b|raisins?/,
      /antifreeze|ethylene glycol/,
      /rat poison|rodenticide|mouse bait|rat bait/,
      /ibuprofen|advil|tylenol|acetaminophen|paracetamol|aspirin|naproxen/,
      /\bonions?\b|\bgarlic\b/,
      /poison|toxic|ate (my |some |a )?(pill|medication|meds)/,
    ],
  },
  {
    label: "Swallowed string, thread, a toy or another object",
    patterns: [/string|thread|yarn|ribbon|tinsel|hair tie|swallowed|ate (a|the) (toy|sock|bone)/],
  },
  {
    label: "Trouble breathing",
    patterns: [
      /can'?t breathe|cannot breathe|not breathing|trouble breathing|difficulty breathing|struggling to breathe/,
      /open[- ]mouth(ed)? breathing|gasping|choking/,
      /blue gums|pale gums|white gums|grey gums|gray gums/,
    ],
  },
  {
    label: "Seizure, collapse or unresponsive",
    patterns: [/seizure|convuls|fitting|collaps|unconscious|unresponsive|can'?t stand|cannot stand|paralys/],
  },
  {
    label: "Straining to urinate or no urine (can be a blocked bladder)",
    patterns: [/straining to (pee|urinate)|can'?t (pee|urinate)|cannot (pee|urinate)|no urine|not peeing|blocked (bladder|cat|urethra)/],
  },
  {
    label: "Swollen belly with retching (can be bloat)",
    patterns: [/bloat|swollen (belly|stomach|abdomen)|distended|unproductive retching|retching.*nothing|dry heav/],
  },
  {
    label: "Trauma or heavy bleeding",
    patterns: [/hit by (a )?car|fell from|fall from|heavy bleeding|bleeding (a lot|heavily|won'?t stop)|broken bone|attacked/],
  },
];

/** These are worth a vet visit soon but are not emergencies on their own. */
const WATCH_SIGNS: RegExp[] = [
  /vomit|throw(ing)? up|threw up/,
  /diarrh|loose stool|blood in (stool|poop)/,
  /not eating|won'?t eat|off (his|her|their) food|no appetite/,
  /letharg|tired|weak|hiding/,
  /limp|lame/,
  /cough|sneez/,
  /drinking (a lot|more)|peeing (a lot|more)/,
];

export function findRedFlags(symptoms: string): string[] {
  const text = symptoms.toLowerCase();
  return RED_FLAGS.filter((flag) => flag.patterns.some((p) => p.test(text))).map(
    (flag) => flag.label,
  );
}

function hasWatchSigns(symptoms: string): boolean {
  const text = symptoms.toLowerCase();
  return WATCH_SIGNS.some((p) => p.test(text));
}

const ACTIONS: Record<Urgency, string> = {
  HIGH: "Get veterinary care now. Call your vet or the nearest emergency clinic on the way.",
  MEDIUM: "Book a vet visit within the next day and monitor closely. Go sooner if anything gets worse.",
  LOW: "Routine monitoring is likely enough. Call your vet if signs last more than a day or two, or get worse.",
};

export function localTriage(req: TriageRequest): TriageResponse {
  const assessVitals = req.species !== "other";

  const vitals = {
    heart_rate:
      assessVitals && req.heart_rate !== undefined
        ? assessHeartRate(req.heart_rate, req.species)
        : null,
    temperature:
      assessVitals && req.temperature !== undefined
        ? assessTemperature(req.temperature)
        : null,
    respiratory_rate:
      assessVitals && req.respiratory_rate !== undefined
        ? assessRespiratoryRate(req.respiratory_rate)
        : null,
  };

  const statuses = Object.values(vitals);
  const redFlags = findRedFlags(req.symptoms);

  let urgency: Urgency;
  if (redFlags.length > 0 || statuses.includes("CRITICAL")) {
    urgency = "HIGH";
  } else if (
    statuses.includes("ELEVATED") ||
    statuses.includes("FEVER") ||
    hasWatchSigns(req.symptoms)
  ) {
    urgency = "MEDIUM";
  } else {
    urgency = "LOW";
  }

  return {
    urgency,
    action: ACTIONS[urgency],
    vitals,
    red_flags: redFlags,
    source: "local",
  };
}
