# Floriánek

Webová aplikace pro sbory dobrovolných hasičů (SDH): členové, technika se semaforem STK/revizí, pokladna, Mentor (úkoly vedení s formuláři), nástěnka se svoláním a brigádami, soutěže, kronika s fotkami, mezisborové pozvánky a bazar a digitální průkazka s QR kódem. Podle HTML prototypu V6 (hasičská červená, menu Interní / Externí / Osobní, na mobilu vysouvací).

**Stack:** Next.js 16 (App Router) + TypeScript + Tailwind, Neon Postgres + Drizzle (jen query builder), Neon Auth (Managed Better Auth, e-mail + heslo), Neon Object Storage (fotky). Hosting Vercel (`fra1`).

## Jak to funguje

- Každý uživatel patří do jednoho sboru. Po registraci sbor **založí** (stane se velitelem) nebo se **připojí kódem sboru** (kód je v sekci Členové). Upravovat data sboru smí každý jeho člen; funkce je jen popisek.
- Interní moduly (Členové, Technika, Pokladna, Mentor) a Nástěnka, Soutěže, Kronika vidí jen členové sboru. Pozvánky a bazar jsou sdílené mezi všemi sbory.
- Semafor techniky (prošlé = Nutná akce!, do 60 dní = Pozor) a stavy úkolů Mentoru (do 7 dní Urgentní, do 30 dní Brzy) se počítají z termínů (`lib/sdh.ts`).
- Ukázková data: nově založený sbor se při prvním otevření naplní fiktivními členy, technikou, pokladnou, úkoly, nástěnkou, soutěžemi a kronikou (`lib/demo-data.ts`); sdílené inzeráty a pozvánky tří fiktivních sborů jsou v `seed.sql`.
- Přihlášení `demo` / `demo` se na serveru mapuje na demo účet `demo@example.com`; jeho heslo je jen v env `DEMO_PASSWORD`.

## Struktura

- `app/(app)/…` – moduly (každý soubor `page.tsx` = jedna sekce menu), `components/shell.tsx` – menu a horní lišta
- `app/vitejte` – založení sboru / připojení kódem; `app/actions.ts` – všechny server actions (sbor se bere z přihlášeného člena, `lib/membership.ts`)
- `lib/sdh.ts` – čisté funkce (semafory, stavy, formuláře Mentoru), `lib/storage.ts` – presigned URL do Object Storage
- `app/api/auth/[...path]` + `lib/allowed-emails.ts` – registrace jen pro e-maily nebo domény z env `ALLOWED_EMAILS`; skutečnou kontrolu dělá webhook Neon Auth `user.before_create` (`app/api/neon-auth-webhook`, URL `https://<adresa appky>/api/neon-auth-webhook`)
- Zpětná vazba (společná část šablony): `components/feedback.tsx`, `lib/feedback.ts`, tabulka `feedback`
- `migrations/NNN_*.sql` + `scripts/migrate.mjs` – migrace (na Vercelu při produkčním buildu); `seed.sql` + `npm run db:seed`
- `tests/*.test.ts` – `node --test`

## Spuštění

```bash
cp .env.example .env.local   # hodnoty z Neon konzole
npm install
npm run db:migrate && npm run db:seed
npm run dev
npm test && npm run lint && npm run build
```

## Nasazení (Vercel)

Projekt napojený na repo, framework **Next.js**, region `fra1`, build command `npm run vercel-build`, proměnné z `.env.example` jako *sensitive* (`ALLOWED_EMAILS` jako *plain*). V Neonu přidat produkční adresu do *Auth → trusted domains* a webhook `user.before_create`. Postup: `PLAYBOOK.md` v `oom-repa/factory`.
