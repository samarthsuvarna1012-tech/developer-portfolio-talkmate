# Developer Portfolio + TalkMate AI — Roadmap

> Product boundary: personal developer portfolio and portfolio-integrated conversational assistant.
> Keep this repository independent from CodeMaker AI. Preserve the current visual identity and existing CSS.

## Status rules

- [x] Existing — implementation is present in the default-branch source or covered by a passing check.
- [ ] Planned — approved backlog item, not yet implemented.
- [~] In progress — implementation exists but acceptance checks are incomplete.
- [?] Experimental — feasibility prototype required before commitment.

A feature is **verified** only after its actual workflow and relevant tests pass. Presence in source code alone is not proof.

## Phase 0 — Baseline and reliability

- [x] React/Vite application and Express/Vercel API structure.
- [x] TalkMate streaming chat endpoint and cancellation handling (source implementation).
- [x] Upload validation and attachment handling (source implementation and tests).
- [x] Contact endpoint validation and explicit delivery failure handling.
- [x] API request validation and in-process rate limiting.
- [x] CI typecheck, automated tests, and production build on the current main branch.
- [x] Node 24 CI alignment proposed in PR #16; its CI check passed. Merge remains a separate approval.
- [ ] Verify production chat, streaming cancellation, uploads, contact behaviour, and mobile layouts end-to-end.
- [ ] Review CSP, security headers, rate-limit behaviour across serverless instances, and accessibility.
- [ ] Configure contact delivery only after selecting a free, reliable provider; never report success if delivery fails.

## Existing capabilities — source-present baseline

- [x] React + Vite portfolio with project, about, contact, and navigation sections.
- [x] TalkMate page and server-side Gemini chat integration.
- [x] Global AI voice widget component.
- [x] Image/document attachment processing utilities and validation tests.
- [x] Project data and deployment links.
- [x] SEO metadata, robots.txt, and sitemap.
- [x] LocalStorage-backed conversation sessions with message validation and attachment-content exclusion from persisted history.
- [x] Conversation drawer with create, search, rename, delete, and current-session clear controls.
- [x] Current-conversation Markdown export; JSON export code is present and omits attachment contents.
- [~] Voice interaction: component exists; verify browser support, permissions, fallback, and complete user flow.
- [~] Multimodal chat: attachment handling exists; verify provider-side image/document understanding before advertising full support.

## Phase 1 — TalkMate foundations

- [~] PT-01: LocalStorage persistence, active-session restore, storage-failure notice, and delete/clear controls exist; improve recovery, storage limits, and optional cross-device persistence only if a free secure backend is available.
- [x] PT-02: Conversation library with create, search, rename, delete, and current-session clear is implemented.
- [ ] PT-03: Add user-controlled memory with inspect/edit/delete controls and clear retention rules.
- [ ] PT-04: Add reliable context-window management and conversation summarization.
- [~] PT-05: Current-chat Markdown/JSON export exists; full archive Markdown/JSON export, attachment-content exclusion, and storage-management controls are in PR #18 (CI passed; merge/manual browser validation pending). PDF export remains planned.
- [~] PT-06: Persona-based response modes exist; user-controlled custom instructions are implemented in PR #19 with CI pending.
- [ ] PT-07: Add clear provider/model status, quota errors, retry handling, and cancellation.

## Phase 2 — TalkMate intelligence

- [ ] PT-08: Research mode with source links, retrieval dates, and evidence-grounded summaries.
- [ ] PT-09: Document intelligence for supported text/PDF files with size/type limits.
- [ ] PT-10: Image understanding where the configured provider supports it.
- [ ] PT-11: Voice input with permission prompts and typed fallback.
- [ ] PT-12: Voice output with interrupt/stop controls and typed fallback.
- [ ] PT-13: Multilingual interaction with user-selectable language.
- [ ] PT-14: Learning tutor, interview preparation, and code explanation workflows.
- [ ] PT-15: Task extraction from conversations with explicit confirmation before creating tasks.
- [ ] PT-16: Optional provider routing based on capability, availability, and cost; no automatic paid fallback.

## Phase 3 — Portfolio experience

- [ ] PT-17: Project guide that answers only from verified project metadata and documentation.
- [ ] PT-18: GitHub activity and repository metadata with safe caching.
- [ ] PT-19: Deployment health indicators sourced from real checks, not hardcoded status.
- [ ] PT-20: Project changelog and technical case studies.
- [ ] PT-21: Interactive skills map linked to demonstrable project work.
- [ ] PT-22: AI-assisted resume content generation from verified portfolio facts.
- [ ] PT-23: Privacy-conscious analytics with clear consent and no unnecessary tracking.
- [ ] PT-24: Project discovery filters and comparison.
- [ ] PT-25: Accessibility improvements and reduced-motion support.
- [ ] PT-26: Additional languages and localized content.

## Phase 4 — Advanced workflows

- [ ] PT-27: Specialized research, learning, and coding agents with bounded permissions.
- [ ] PT-28: User-provided knowledge base with source attribution.
- [ ] PT-29: Multi-step workflows with visible plans and approval checkpoints.
- [ ] PT-30: Answer-quality evaluation and regression test set.
- [ ] PT-31: Meeting/transcript summarization for user-supplied content.

## Experimental — feasibility required

- [?] Local model support through an optional compatible runtime.
- [?] Offline mode for cached notes and selected local workflows.
- [?] Computer-use assistance limited to explicitly approved actions.
- [?] Personal knowledge graph across user-authorized sources.
- [?] Multi-agent research with source reconciliation.
- [?] Self-hosted deployment option.

## Engineering guardrails

1. Preserve current design tokens, CSS, and portfolio identity; visual changes require a clear usability reason.
2. Keep API keys server-side. Never place secrets in Vite-exposed variables or browser bundles.
3. Do not add mandatory paid providers, databases, analytics, or storage.
4. Enforce file-size/type limits, request limits, safe error messages, and retention controls.
5. Memory must be inspectable and user-controlled; do not silently retain sensitive content.
6. Require user confirmation before external side effects.
7. Every feature needs unit/integration coverage and a production-build check.
8. Keep this repository's Git history, deployment, and roadmap independent from CodeMaker AI.

## Completion protocol

For each item: inspect → plan → implement → test → review diff → fix failures → rerun tests → document evidence. Mark complete only when acceptance criteria pass. Do not merge or deploy changes without the configured approval gate.
