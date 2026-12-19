# Portfolio Architecture

**Status:** Current implementation notes  
**Last reviewed:** 17 December 2026

This document describes the portfolio repository as it exists today. It is intentionally limited to the maintained portfolio, its integrated TalkMate assistant, the separately maintained CodeMaker AI project, and the EVOLVEX experiment. It does not describe discontinued projects or speculative infrastructure as if it were deployed.

## 1. Active project boundaries

| Project | Repository / location | Current role | Status |
|---|---|---|---|
| Developer Portfolio | `developer-portfolio-talkmate` | Personal website, project showcase, contact section | Maintained |
| TalkMate AI | Integrated in this repository at `/talkmate` | Portfolio chat assistant | Integrated |
| CodeMaker AI | `samarthsuvarna1012-tech/codemaker-ai` | AI software-engineering workspace | In development; separate repo |
| EVOLVEX | Concept / experiment | Research-style project idea | Experimental |

Each repository remains independent. The portfolio links to CodeMaker but does not import its source or share its deployment runtime.

## 2. Portfolio stack

- React 19 and TypeScript
- Vite 6
- Tailwind CSS 4
- Motion and React Three Fiber for interface animation
- Vercel static hosting and serverless functions
- Google Gemini API through the server-side `@google/genai` SDK

## 3. Application structure

```text
/
├── api/
│   ├── _shared.ts       # Shared request/response and best-effort rate-limit helpers
│   ├── _validation.mjs   # Strict upload validation
│   ├── _validation.test.mjs # Upload validation regression tests
│   ├── chat.ts           # TalkMate Gemini streaming endpoint
│   ├── contact.ts        # Optional contact-provider delivery
│   └── health.ts         # Basic API reachability check
├── public/
│   ├── robots.txt
│   └── sitemap.xml
└── src/
    ├── components/       # Portfolio sections and reusable visual components
    ├── data/             # Project, persona, and prompt-template data
    ├── pages/
    │   └── TalkMatePage.tsx
    ├── design/
    ├── App.tsx
    └── main.tsx
```

## 4. TalkMate request flow

1. The browser stores conversation history locally and sends the active conversation to `POST /api/chat`.
2. The API validates the persona, message count, message lengths, canonical base64, actual file signatures, text encoding, and attachment sizes.
3. The API reads `GEMINI_API_KEY` only on the server and requests a Gemini streaming response.
4. Response chunks are sent to the browser as Server-Sent Events (SSE).
5. The browser parses complete SSE frames, updates the assistant message, and keeps chat history in local storage.

Supported attachments: plain text, Markdown, PDF, JPEG, PNG, and WebP, subject to the 3 MB per-file and combined-request limits.

Only the newly attached file is forwarded with a new chat request; older attachment previews remain in local chat history. Browser storage is local to that browser and is not a cloud sync service.

## 5. API routes

### `POST /api/chat`

- Requires `GEMINI_API_KEY`.
- Accepts a known persona and 1–20 messages.
- Limits each message to 4,000 characters.
- Accepts supported attachments up to 3 MB each and 3 MB combined; validates file signatures and UTF-8 text content.
- Streams generated response chunks over SSE.
- Uses a best-effort in-memory request limiter per serverless instance. This is not a globally shared rate limiter.

### `POST /api/contact`

- Validates name, email, message, honeypot, and field lengths.
- Requires `CONTACT_FORM_ENDPOINT` for server-side delivery.
- Returns a clear configuration error if delivery has not been configured.
- The portfolio also exposes a direct email link as a fallback.

### `GET /api/health`

Returns a basic API reachability response. It does not verify Gemini credentials, contact-provider availability, or downstream service readiness.

## 6. Environment configuration

Set these in local `.env.local` or the Vercel project environment settings:

| Variable | Required | Purpose |
|---|---|---|
| `GEMINI_API_KEY` | For TalkMate | Server-side Gemini API authentication |
| `CONTACT_FORM_ENDPOINT` | Optional | Contact form delivery provider endpoint |

Do not expose secrets through `VITE_*` variables or commit real credentials.

## 7. Routing and deployment

- Vercel builds the Vite frontend into `dist/`.
- Files in `api/` are deployed as serverless functions.
- `vercel.json` rewrites browser routes such as `/talkmate`, `/about`, and `/projects` to `index.html`, while excluding API paths.
- The production project domain is `https://developer-portfolio-talkmate.vercel.app`.
- A Git push may trigger an automatic Vercel deployment; avoid unnecessary commits and batch related changes.

## 8. Known limitations to keep visible

- The in-memory rate limiter is per-instance and may reset or differ across serverless instances.
- The health endpoint confirms that the API function responds; it does not check external providers.
- Contact-form sending is unavailable until `CONTACT_FORM_ENDPOINT` is configured.
- Browser-local chat history is not synchronized across devices.
- The current resume file was a placeholder and has been removed. Add a real, reviewed PDF before restoring a resume-download link.
- CodeMaker's redesigned workspace is not represented as live until its deployment has been verified.

## 9. Safe maintenance rules

1. Keep the portfolio, TalkMate, and CodeMaker repositories separate.
2. Do not add discontinued projects back to the active project list.
3. Preserve the existing visual identity unless a deliberate design change is requested.
4. Batch related source changes and avoid unnecessary deployment-triggering commits.
5. Run typecheck/build and manually review changed flows before merging.
6. Never report a deployment as live until the deployed URL and current build have been checked.
