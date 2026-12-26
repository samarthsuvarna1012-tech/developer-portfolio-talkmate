# Project Commander — Agent Instructions

## Repository boundary
- This repository is the personal portfolio and its embedded TalkMate experience only. Do not modify the separate TalkMate, CodeMaker AI, or GenOS repositories.
- Preserve the owner's personal visual identity and existing design choices.
- Do not redesign or change portfolio/GenOS CSS unless the user explicitly requests a visual change.
- Keep changes focused on the stated task; avoid unrelated refactors and dependency upgrades.

## Before changing code
- Read this file, README.md, package.json, Vite/TypeScript configuration, and relevant source/tests.
- Confirm the current branch and working tree state.
- Explain the intended change and risks before editing.
- Use the scripts that actually exist in package.json; do not assume commands.

## Engineering rules
- Preserve the existing React + TypeScript + Vite + Vercel architecture.
- Keep project card links and deployment URLs consistent with the user's explicit project data.
- Never hard-code API keys, tokens, credentials, or private data.
- Do not weaken API validation, rate limits, CORS, or server-side secret handling.
- Do not add dependencies unless necessary.

## Verification and delivery
- Run available typecheck/lint and production build; add tests for behavior changes where practical.
- Report commands run, results, files changed, and checks not run.
- Work on a feature branch and open a pull request; never commit directly to main.
- Do not merge, alter production settings, or trigger production deployment without explicit user approval.
- Keep UI/CSS untouched for data-only tasks.