# LifeOS — agent rules

Project: single-user personal planner (goals, tasks, habits, exams).
Spec: docs/SRS.md is the source of truth. Do not add features outside it.

## Stack
Next.js (App Router) + TypeScript, Tailwind + shadcn/ui, Supabase, Zod,
Recharts. Mobile-first (360 px), installable PWA.

## Working style
- Plan first. Write the plan, then wait for my approval before large changes.
- Work one SRS phase at a time. Stop at the end of each phase.
- Keep the planner in its own pure module (src/lib/planner) with unit tests.
- Small commits with clear messages. Do not push or deploy without asking.

## Safety
- Never print, log or commit secrets. Never use the Supabase service-role
  key in client code. Use .env.local and document variables in .env.example.
- Every table has row-level security scoped to auth.uid().
- Ask before running destructive commands or touching any production data.

## Honesty about results
- Do not say a test, build or check passed unless you ran it this session.
- Report command output, failing tests and unsupported behaviour plainly.
- If a requirement is ambiguous, list the options and ask.

## Definition of done for a phase
- Lint, type-check and tests run clean (show the output).
- Mobile layout checked at 360 px with a screenshot.
- Short summary of what changed and what is not done yet.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
