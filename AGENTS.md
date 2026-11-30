<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# My Todo — Agent Guide

## Stack

- Next.js App Router, TypeScript, Tailwind CSS 4, pnpm.
- Supabase provides authentication and PostgreSQL (RLS enabled).
- Deployment target: Cloudflare Pages. Source control: GitHub.

## Infrastructure
- **CI/CD**: GitHub Actions (`.github/workflows/ci.yml` + `deploy.yml`).
  - CI runs `tsc --noEmit`, `pnpm lint`, `pnpm build` on every PR/push.
  - Deploy runs `pnpm pages:build` + wrangler deploy on push to `main`.
- **Branch protection**: `main` requires CI green. No force push, no deletion.
- **Auto-merge**: squash merge, auto-enabled when CI passes.
- **GitHub Secrets**: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`.
- **Cloudflare Pages project**: `my-todo` (URL: my-todo-lr1.pages.dev). Conectat la GitHub → preview deployments automate per PR.
- **Auto-merge**: dezactivat (merge manual după verificare preview).
- **Local dev**: `pnpm dev` (Next.js). Cloudflare build only in CI (Windows incompatible).
- **Supabase CLI**: installed as devDep. Migrations in `supabase/migrations/`.
- **Skills**: Supabase + Postgres best practices in `.agents/skills/`.

## Working agreement

- For non-trivial work, inspect the relevant code and propose a short plan before editing.
- Keep changes focused. Do not add a dependency, alter deployment configuration, or change the database schema without explaining why.
- Run the relevant verification after a change. At minimum, run `pnpm lint` for application changes.
- Never commit secrets or write real credentials into source files. Use `.env.local` for local secrets.

## Workflow (ramuri & publicare)

- `main` = producție. Nu se face commit direct pe `main`.
- O ramură per funcționalitate: `feat/nume`, `fix/nume`, `chore/nume`, pornită din `main` actualizat.
- Dezvoltare locală: cod pe ramură → `pnpm dev` → test pe `localhost:3000`.
- Commit-uri mici și atomice (conventional commits: `feat:`, `fix:`, `chore:`).
- Push + PR spre `main`. CI trebuie să fie verde.
- Review + aprobare înainte de merge.
- Merge (squash) → deploy automat pe Cloudflare Pages (doar după merge în `main`).
- Nu se publică pe Cloudflare din ramuri de feature.
- Preview deployments pe Cloudflare per PR pentru review live.
- Rollback: revert PR → auto-deploy versiunea anterioară.

## Product rules

- Roles are `user` and `admin`.
- A user's tasks are private. Admins may manage all users and tasks, including reassigning a task.
- Accounts are deactivated rather than permanently deleted.
- Registration can be enabled or disabled by an admin.
- The interface supports Romanian and English plus light and dark themes.

## Communication

- Explain decisions in Romanian.
- Prefer small, reviewable implementation steps over large unverified changes.
