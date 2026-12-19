# Samarth Suvarna — Developer Portfolio

A React and TypeScript portfolio for presenting Samarth's projects, development experience, and an integrated AI chat assistant.

## What's included

- Responsive portfolio sections for Home, About, Projects, and Contact.
- TalkMate AI, an integrated chat assistant with multiple personas, streaming responses, voice input/output, and supported file attachments.
- Project cards for CodeMaker AI and other experiments. CodeMaker's redesigned workspace is in development; the public deployment may still show an earlier build.
- Serverless API routes for TalkMate chat, contact-form delivery, and a basic health check.

## Stack

- React 19, TypeScript, and Vite
- Tailwind CSS 4 and Motion
- Vercel Functions
- Google Gemini API via the server-side `@google/genai` SDK

## Local development

1. Install dependencies: `npm install`
2. Create `.env.local` using `.env.example`.
3. Set `GEMINI_API_KEY` to enable TalkMate.
4. Set `CONTACT_FORM_ENDPOINT` if contact-form delivery is configured. The page also provides a direct email link.
5. Use `npm run dev` for the Vite frontend only. Use `vercel dev` (with the Vercel CLI) when you also need the `/api/*` Functions locally.

## Deployment notes

- Vercel serves the Vite application and the `api/` serverless functions.
- `vercel.json` rewrites client-side routes to `index.html` while leaving `/api/*` routes available to Functions.
- Never put Gemini keys or other secrets in client-side `VITE_*` variables.
- The in-memory API rate limit is best-effort per serverless instance; it is not a globally shared quota or abuse-prevention service.

## Project status

- **Portfolio + TalkMate:** maintained together in this repository.
- **CodeMaker AI:** separate repository and active development project; its current portfolio card links to its repository and existing public deployment.
- **EVOLVEX:** experimental concept.
- Discontinued projects are intentionally excluded from the active portfolio and architecture plan.
