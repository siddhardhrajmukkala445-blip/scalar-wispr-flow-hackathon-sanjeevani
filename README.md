# Sanjeevani

Sanjeevani is a voice-first healthcare intake prototype built with React 18, Vite 6, Express 5, and Gemini. It helps a person organize patient-reported symptoms for a conversation with a qualified healthcare professional.

> Sanjeevani does not diagnose conditions, prescribe medicine, or provide verified clinical triage. Emergency symptoms require immediate help from local emergency services.

## Features

- English, Telugu, Hindi, Tamil, Kannada, and Malayalam Gemini responses
- English (`en-IN`), Telugu (`te-IN`), Hindi (`hi-IN`), Tamil (`ta-IN`), Kannada (`kn-IN`), and Malayalam (`ml-IN`) browser voice recognition where supported
- Optional browser text-to-speech for AI guidance, using the selected response locale where a matching voice is available
- Text and desktop-dictation input, including compatibility with text fields controlled by Wispr Flow
- Separate patient symptom summary and Gemini-generated health guidance
- Follow-up duration, severity, and additional-information fields
- Emergency keyword warnings with an India 112 / local emergency-services notice
- Copy and print/save-as-PDF consultation summary
- Localized Demo Mode when Gemini is not configured or temporarily unavailable; no demo response claims a diagnosis
- Shared English and Indian-language emergency phrase detection in the browser and API

## Run locally

Requires Node.js 20 or later.

```powers
npm install
npm run server
```

In a second terminal:

```powers
npm run dev
```

Open `http://localhost:5173`. The Vite server proxies `/api` requests to `http://localhost:5000`.

## Gemini configuration

Copy `.env.example` to `.env`, then set a real key locally:

```text
GEMINI_API_KEY=your_gemini_api_key_here
PORT=5000
```

Never commit `.env`. It is ignored by Git and excluded from Docker build context. If the key is missing or is a placeholder, the app runs in Demo Mode.
Gemini uses the stable `gemini-3.5-flash-lite` model with one fallback to the stable `gemini-3.1-flash-lite` model. A rate limit, invalid key, timeout, empty response, or temporary provider failure returns a clearly labeled Demo Mode response; the server does not expose provider details or secrets to the browser. The backend accepts browser origins on localhost for development. Configure `SANJEEVANI_ALLOWED_ORIGINS` as a comma-separated allowlist when hosting the frontend separately.

## Docker Compose

Docker Compose works without a `.env` file or Gemini API key. In that case, symptom analysis uses the existing Demo Mode. To enable Gemini, optionally set `GEMINI_API_KEY` in your local environment or `.env`; keep real keys local and do not commit them.

```powers
docker compose up --build
```

Open `http://localhost:5173`. The frontend and Express API run as separate services, and the frontend waits until the backend health check succeeds. Source changes are included by rebuilding the image. Stop with:

```powers
docker compose down
```

## Testing

```powers
npm run build
npm run test:backend
```

The backend tests start an isolated in-process server, verify JSON error responses and safe Gemini fallback behavior, and test emergency phrase detection in all six languages. With a configured key, language tests attempt live Gemini and accept the explicit localized Demo Mode fallback if the provider is unavailable. Use `npm run test:backend:demo` to test without an API key, or `npm run test:backend:invalid-key` to verify invalid-key fallback.

## Voice and dictation

Browser speech recognition and speech synthesis depend on browser, OS, and installed voice support. The application requests the selected locale for each of the six languages. Wispr Flow and other desktop dictation tools can insert text directly into the symptoms field because it is an accessible HTML text area. Dictation availability and accuracy are not guaranteed offline.
Some secondary interface labels remain in English; a notice is shown for non-English interface selections. The selected language is still sent to Gemini and retained in Demo Mode responses and the consultation summary.

## Submission checklist

- Keep real API keys only in the local `.env`
- Confirm the UI, copy, print/PDF, all six language options, and emergency warning flows
- Demonstrate Gemini and Demo Mode honestly
- Do not describe Sanjeevani as diagnosis or medical triage
- Run `npm run build` and `npm run test:backend` before submission
