<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# My Todo — Agent Guide

## Stack

- Next.js App Router, TypeScript, Tailwind CSS 4, pnpm.
- Supabase will provide authentication and PostgreSQL.
- Deployment target: Cloudflare Workers. Source control: GitHub.

## Working agreement

- For non-trivial work, inspect the relevant code and propose a short plan before editing.
- Keep changes focused. Do not add a dependency, alter deployment configuration, or change the database schema without explaining why.
- Run the relevant verification after a change. At minimum, run `pnpm lint` for application changes.
- Never commit secrets or write real credentials into source files. Use `.env.local` for local secrets.

## Product rules

- Roles are `user` and `admin`.
- A user's tasks are private. Admins may manage all users and tasks, including reassigning a task.
- Accounts are deactivated rather than permanently deleted.
- Registration can be enabled or disabled by an admin.
- The interface supports Romanian and English plus light and dark themes.

## Communication

- Explain decisions in Romanian.
- Prefer small, reviewable implementation steps over large unverified changes.
