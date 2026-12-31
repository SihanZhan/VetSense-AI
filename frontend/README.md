# VetSense frontend

Next.js (App Router, TypeScript) app for pet owners:

- **Check symptoms** (`/advice`): describe what your pet is doing, optionally add heart rate, temperature and breathing rate, and get a High / Medium / Low urgency badge, red flags and what to do next.
- **Find a vet** (`/find-vets`): search Google Maps for emergency or regular vets by place or by your current location, plus US pet poison hotlines.
- A "VetSense is not a vet" disclaimer is shown on every page.

## Run it

Needs Node.js 18.18 or newer.

```bash
cd frontend
npm install
npm run dev        # http://localhost:3000
```

Other scripts:

```bash
npm run lint       # ESLint
npm run build      # production build
npm start          # serve the production build
```

## Connecting the backend

The triage rules live in `backend/triage_logic.py`, but there is no HTTP API yet. Until there is, the app runs the same rules in the browser (`lib/triage.ts`) and says so under each result. Nothing is sent anywhere.

When an API exists, copy `.env.local.example` to `.env.local` and set:

```bash
NEXT_PUBLIC_API_URL=http://localhost:8000
```

The app will then `POST $NEXT_PUBLIC_API_URL/triage` with:

```json
{
  "species": "cat",
  "symptoms": "chewed a lily leaf, vomited twice",
  "heart_rate": 180,
  "temperature": 101.5,
  "respiratory_rate": 24
}
```

`heart_rate`, `temperature` (°F) and `respiratory_rate` are optional. It expects the same shape `triage_patient()` returns, plus an optional `red_flags` list:

```json
{
  "urgency": "HIGH",
  "action": "IMMEDIATE veterinary attention required",
  "vitals": { "heart_rate": "NORMAL", "temperature": "NORMAL", "respiratory_rate": "NORMAL" },
  "red_flags": ["Possible poisoning"]
}
```

The API must allow CORS from the frontend's origin.

## How the in-browser triage works

- Vitals use the thresholds from `backend/triage_logic.py` (temperature over 102.5°F is a fever, over 104°F critical; breathing over 30 is elevated, over 40 critical). Any critical vital means High, any elevated vital or fever means Medium.
- Heart rate uses the backend thresholds (over 100 elevated, over 140 critical) for dogs. Cats normally sit at 140 to 220 bpm, so for cats it is over 220 elevated and over 240 critical.
- For "Other" pets, vitals are skipped because normal ranges vary too much by species.
- The symptom text is checked for red flags (toxins such as lilies, chocolate, xylitol or human painkillers; swallowed string or objects; trouble breathing; seizures or collapse; straining to urinate; bloat; trauma). Any red flag means High. Common signs like vomiting, diarrhoea or not eating mean at least Medium.

## Layout

```
app/
  layout.tsx            header, disclaimer, footer
  page.tsx              home
  advice/               symptom form and result
  find-vets/            vet search and hotlines
components/
  DisclaimerBanner.tsx
  UrgencyBadge.tsx
  SiteHeader.tsx
lib/
  api.ts                API client and shared types
  triage.ts             in-browser triage rules
```
