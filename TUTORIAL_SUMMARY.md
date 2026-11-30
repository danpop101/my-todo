# Rezumat tutorial: Construirea unei aplicații web (my-todo)

## Stare proiect

**Repo:** [github.com/danpop101/my-todo](https://github.com/danpop101/my-todo) (public)
**Live URL:** [my-todo-lr1.pages.dev](https://my-todo-lr1.pages.dev)
**Stack:** Next.js 16 (App Router, TypeScript, Tailwind 4, pnpm) + Supabase (Auth + PostgreSQL) + Cloudflare Pages
**Branch:** `main`

## Ce am construit

### 1. Aplicația (Next.js + Supabase)
- **Auth:** Login/register cu email + parolă (Supabase Auth)
- **CRUD todo-uri:** adăugare, toggle complete, ștergere (per utilizator, RLS)
- **Filtrare:** tabs Toate/Active/Complete cu numărătoare și persistență în URL (`?filter=active`)
- **Stilizare:** Tailwind CSS, dark mode (prefers-color-scheme), carduri, bară de progres
- **Admin panel:** `/admin` — listă utilizatori cu rol și status (doar pentru admini)

### 2. Baza de date (Supabase)
- **Tabela `todos`:** id, user_id, title, is_complete, created_at, updated_at
- **Tabela `profiles`:** id, email, role (user/admin), is_active, created_at, updated_at
- **RLS:** utilizatorii văd doar propriile todo-uri; adminii văd/modifică toate
- **Trigger:** auto-creare profil la înregistrare (rol `user`)
- **Migrații:** `supabase/migrations/0001_create_todos.sql`, `0002_create_profiles_and_admin.sql`

### 3. Infrastructură & Automatizare
- **CI/CD:** GitHub Actions (`.github/workflows/ci.yml` + `deploy.yml`)
  - CI: tsc + lint + build pe fiecare PR/push
  - Deploy: pnpm pages:build + wrangler deploy pe push la `main`
- **Branch protection:** `main` necesită CI verde, no force push
- **Auto-merge:** squash merge automat când CI trece
- **GitHub Secrets:** Supabase URL/anon key, Cloudflare API token/account ID
- **Cloudflare Pages:** proiect `my-todo`, URL my-todo-lr1.pages.dev
- **Supabase CLI:** instalat ca devDep, migrații via `npx supabase db push --remote --yes`

### 4. Fișiere cheie
- `src/lib/supabase/client.ts` — browser client (@supabase/ssr)
- `src/lib/supabase/server.ts` — server client (@supabase/ssr)
- `src/lib/supabase/middleware.ts` — refresh sesiune
- `src/lib/supabase/profile.ts` — getCurrentProfile(), isAdmin()
- `src/lib/supabase/types.ts` — TypeScript types (Profile, Todo, Database)
- `src/app/page.tsx` — pagina principală (todo list + filtre)
- `src/app/login/page.tsx` — login/register
- `src/app/admin/page.tsx` — admin panel
- `src/app/actions.ts` — server actions (add/toggle/delete todo)
- `middleware.ts` — session refresh middleware
- `AGENTS.md` — ghid de colaborare + infrastructură

## Probleme cunoscute

### 1. Cloudflare auth cookie (NESOLVED)
- **Simptom:** Pe Cloudflare Pages, cookie-ul de sesiune Supabase are valoare goală → `isAdmin()` returnează `false` → fără link Admin, fără pagină /admin, fără todo-uri vizibile pentru admin.
- **Cauza:** `@supabase/ssr` stochează sesiunea în cookie-uri. Pe Cloudflare Pages (Edge Runtime), cookie-urile mari (JWT ~2KB) sunt golite.
- **Soluție propusă:** Migrare de la `@supabase/ssr` (cookie-based) la `@supabase/supabase-js` cu stocare în `localStorage` și transmiterea token-ului prin header `Authorization`.
- **Status:** Propus, neimplementat.

### 2. Turbopack panic pe Windows
- **Simptom:** Dev server-ul crash-ează cu panic Turbopack (task missing in memory).
- **Cauză:** Cache corupt în `.next`.
- **Soluție:** `Remove-Item -Recurse -Force .next; pnpm dev`

## Reguli de produs (din AGENTS.md)
- Roluri: `user` și `admin`
- Task-urile unui user sunt private. Adminii pot gestiona toți userii și task-urile, inclusiv reatribuire.
- Conturile sunt dezactivate, nu șterse permanent.
- Înregistrarea poate fi activată/dezactivată de admin.
- Interfața suportă română și engleză + teme light/dark.

## Următorii pași propuși
1. **Migrare auth de la @supabase/ssr la @supabase/supabase-js** (rezolvă problema Cloudflare)
2. **Acțiuni admin:** schimbare rol, dezactivare cont, vizualizare/reatribuire todo-uri
3. **Toggle înregistrare:** setare globală în DB
4. **Bilingv RO/EN**
5. **Teme light/dark manuale** (toggle în UI)
6. **Teste E2E** cu Playwright

## Cum să faci admin un cont
În Supabase SQL Editor:
```sql
update public.profiles set role = 'admin' where email = 'email-tau@exemplu.com';
```

## Pași de lucru (workflow)
1. Creează ramură: `git checkout -b feat/nume`
2. Lucrează + commit-uri mici
3. Push: `git push -u origin feat/nume`
4. PR pe GitHub → CI rulează automat
5. Dacă CI verde → auto-merge (squash) → deploy automat
6. `git checkout main && git pull`

## Note despre environment
- **Local:** `pnpm dev` (Next.js), `pnpm build` (verificare), `pnpm lint`
- **Cloudflare build:** doar în CI (Windows incompatibil cu @cloudflare/next-on-pages)
- **Supabase:** proiect `my-todo`, ref `prmwlkvnesbmmygryylb`
- **GitHub:** `danpop101/my-todo`, token cu scope `repo`
EOF
echo "Summary created"
## Workflow de dezvoltare (actualizat)

- `main` = producție. Nu se face commit direct pe `main`.
- O ramură per funcționalitate: `feat/nume`, `fix/nume`, `chore/nume`, pornită din `main` actualizat.
- Dezvoltare locală: cod pe ramură → `pnpm dev` → test pe `localhost:3000`.
- Commit-uri mici și atomice (conventional commits).
- Push + PR spre `main`. CI trebuie să fie verde.
- Cloudflare Pages este conectat la GitHub → creează automat Preview Deployment per PR (URL unic).
- Review + verificare preview → merge manual (auto-merge dezactivat).
- Merge (squash) → deploy automat pe Cloudflare Pages (production).
- Nu se publică pe Cloudflare din ramuri de feature.
- Rollback: revert PR → auto-deploy versiunea anterioară.

## Infrastructură Cloudflare (actualizat)

- **Cloudflare Pages** conectat la GitHub (Git provider: enabled).
- **Build command:** `pnpm install --frozen-lockfile && pnpm pages:build`
- **Build output:** `.vercel/output/static`
- **Preview deployments:** automate per PR/commit (URL `https://<hash>.my-todo-lr1.pages.dev`).
- **Auto-merge:** dezactivat (merge manual după verificare preview).
- **GitHub Secrets:** păstrate pentru CI (tsc + lint + build).
