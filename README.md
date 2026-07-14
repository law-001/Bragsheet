# Bragi — the honest brag that becomes your first resume

Answer casual questions in a chat ("what orgs did you join? any school projects?") and Bragi — named after the Norse god of poetry — translates your student life into a professional, ATS-friendly resume — single column, text only, printable to PDF. It never invents a thing: every claim traces back to something you actually said.

## Setup

1. Get a free Mistral API key at https://console.mistral.ai (Experiment tier, no card needed)
2. Paste it into `.env.local`:
   ```
   MISTRAL_API_KEY=your-key-here
   ```
3. Run the app:
   ```
   npm install
   npm run dev
   ```

Open the printed localhost URL. Add `?sample=1` to the URL to preview the resume template with sample data (no API key needed).

## How it works

- **Guided interview** — a chat walks you through Basics → Education → Orgs → Projects → Skills → Work → Review. Mistral (`mistral-medium-latest`, structured JSON output) rewrites your answers into professional bullet points.
- **Honesty rules** — the AI never invents numbers or achievements; if a detail would help, it asks you for it.
- **Live preview** — the resume builds itself as you chat. Click any text on it to edit directly.
- **Download PDF** — generates a real text-layer PDF in your browser and downloads it directly (no print dialog, no browser headers). ATS systems can parse it; layout is single-column with standard section headings on purpose.
- **Autosave** — progress is kept in your browser (localStorage). "Start over" clears it.
- **Dark mode** — follows your system theme by default; toggle it from the header. The resume sheet always stays white because it previews the printed page.

## Deploy (Vercel)

Push to GitHub, import the repo at vercel.com, and add `MISTRAL_API_KEY` as an environment variable. No database needed.

## Stack

Next.js (App Router) · TypeScript · Tailwind CSS · Mistral API (plain `fetch`, no SDK) — the API key stays server-side in `app/api/chat/route.ts`.
