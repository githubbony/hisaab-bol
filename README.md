# Hisaab Bol – आपका काम, आपका हिसाब

**Tagline:** आपकी भाषा में, आपके काम का पूरा हिसाब।

Hisaab Bol is a multilingual, voice-first personal work and earnings diary built for India's informal and home-based women workers (starting with home-based tailors).

## Core Workflow

`Speak → Transcribe → Understand → Confirm → Save → Track Payment → Update Balance`

- **Voice Recording & Transcription:** Records real microphone audio (`MediaRecorder`) and transcribes via Google Gemini (`gemini-3.5-transcribe` with automatic fallback to `gemini-4-hydrogen` / `gemini-3.1-flash-lite`) on the backend.
- **AI Understanding (Without Guessing):** Uses `gemini-4-hydrogen` (with `gemini-3.1-flash-lite` fallback) and structured JSON schemas to extract customer name, work description, quantity, total agreed amount, and advance/additional payment across all 11 supported languages and regional mixed speech.
- **Application-Logic Financial Math:** All pending balances (`pending = totalAgreed - received`), status transitions (`PENDING`, `PARTIALLY_PAID`, `PAID`), and payment validations are computed strictly by TypeScript application logic—never delegated to the LLM.
- **Confirmation Before Save:** Reads extracted details back via browser `SpeechSynthesis` (when a matching voice is available for the selected language, with an honest text readout fallback) and saves only after explicit confirmation.
- **Idempotent Additional Payments:** Supports recording subsequent partial payments against existing pending records without duplicate submissions.

## Multilingual Support Status

All 11 supported languages are selectable, saved in user preferences across page refreshes, and fully translated across UI, confirmations, errors, and summaries:

- Hindi (`hi-IN` — हिंदी)
- Bengali (`bn-IN` — বাংলা)
- Gujarati (`gu-IN` — ગુજરાતી)
- Marathi (`mr-IN` — मराठी)
- Tamil (`ta-IN` — தமிழ்)
- Telugu (`te-IN` — తెలుగు)
- Kannada (`kn-IN` — ಕನ್ನಡ)
- Malayalam (`ml-IN` — മലയാളം)
- Odia (`or-IN` — ଓଡ଼ିଆ)
- Punjabi (`pa-IN` — ਪੰਜਾਬੀ)
- English (`en-IN` — English)

- **Speech-to-Text & AI Understanding:** Configured for all 11 languages using Gemini multimodal transcription and `gemini-4-hydrogen` / `gemini-3.1-flash-lite` (with editable manual text fallback always available).
- **Text-to-Speech:** Uses the browser's `window.speechSynthesis` matched to the selected locale (`hi-IN`, `bn-IN`, `gu-IN`, `en-IN`, etc.). If a voice for that language is not installed on the current device/browser, the app displays the spoken text on screen and clearly indicates that spoken audio is unavailable.

## Tech Stack

- **Frontend:** React 19, TypeScript, Tailwind CSS v4, Lucide Icons
- **Backend:** Express + Vite middleware (`server.ts`), atomic JSON file persistence (`data/hisaab-diary.json`)
- **AI & Speech:** `@google/genai` (`gemini-4-hydrogen`, `gemini-3.1-flash-lite`) + Browser `MediaRecorder` & `window.speechSynthesis`

## Environment Variables

Configure in `.env` (see `.env.example`):

- `GEMINI_API_KEY` — Required on the server for speech transcription and work understanding.
- `PORT` — Optional server port (defaults to `3000`).

## Running Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.
