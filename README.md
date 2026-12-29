# Floriánek

**Běží na:** https://florianek.vercel.app

Webová aplikace pro sbory dobrovolných hasičů (SDH): členové, technika se semaforem STK/revizí, pokladna, Mentor (úkoly vedení s formuláři), nástěnka se svoláním a brigádami, soutěže, kronika s fotkami, mezisborové pozvánky a bazar a digitální průkazka s QR kódem. Podle HTML prototypu V6 (hasičská červená, menu Interní / Externí / Osobní, na mobilu vysouvací).

**Stack:** Next.js 16 (App Router) + TypeScript + Tailwind, Neon Postgres + Drizzle (jen query builder), Neon Auth (Managed Better Auth, e-mail + heslo), Neon Object Storage (fotky). Hosting Vercel (`fra1`).

## Jak to funguje

- Každý uživatel patří do jednoho sboru. Po registraci sbor **založí** (stane se velitelem) nebo se **připojí kódem sboru** (kód je v sekci Členové). Upravovat data sboru smí každý jeho člen; funkce je jen popisek.
- Interní moduly (Členové, Technika, Pokladna, Mentor) a Nástěnka, Soutěže, Kronika vidí jen členové sboru. Pozvánky a bazar jsou sdílené mezi všemi sbory.
- Semafor techniky (prošlé = Nutná akce!, do 60 dní = Pozor) a stavy úkolů Mentoru (do 7 dní Urgentní, do 30 dní Brzy) se počítají z termínů (`lib/sdh.ts`).
- Ukázková data: nově založený sbor se při prvním otevření naplní fiktivními členy, technikou, pokladnou, úkoly, nástěnkou, soutěžemi a kronikou (`lib/demo-data.ts`); sdílené inzeráty a pozvánky tří fiktivních sborů jsou v `lib/demo-shared-seed.ts`.
- Demo účty: na přihlašovací stránce tlačítka „Vyzkoušet jako …“ pro velitele, hospodáře a řadového hasiče (jména `velitel Jaroslav`, `hospodář Pavel`, `hasič Petr`, heslo `demo`; staré `demo` vede na velitele). Server je přeloží na účty `demo-*@example.com` s heslem z env `DEMO_PASSWORD`, chybějící účet sám založí a připojí ho k členovi demo sboru „SDH Lhota pod Lesem“, který se založí s ukázkovými daty (`lib/demo-account.ts`, `lib/demo-data.ts`). Funguje i na preview, pokud tam je `DEMO_PASSWORD` a adresa je v Neon Auth mezi trusted domains.

## Demo

Stejný text je v aplikaci na stránce **O tomto demu** (`/o-demu`, odkaz z přihlášení i z menu).

**K čemu slouží:** Floriánek je webová aplikace pro sbory dobrovolných hasičů. Vedení sboru v ní má na jednom místě členy, techniku s termíny STK a revizí, pokladnu a povinné úkoly vůči kraji a OSH. Členové vidí nástěnku, soutěže, kroniku a svou digitální průkazku a sbory si mezi sebou posílají pozvánky a nabízejí vybavení v bazaru.

**Role** (přihlášení jedním klikem „Vyzkoušet jako …“, nebo demo jméno a heslo `demo`):

- `velitel Jaroslav` – vede sbor: nástěnka se svoláním, úkoly vedení v Mentoru a semafor techniky.
- `hospodář Pavel` – hlídá peníze a vybavení: pokladna, technika s termíny STK a mezisborový bazar.
- `hasič Petr` – řadový člen: digitální průkazka s QR kódem, brigády na nástěnce a pozvánky od jiných sborů.

**Plně funkční:** přihlášení a oddělení sborů; členové, technika se semaforem, pokladna; Mentor s formuláři (uloží se a úkol je splněný); nástěnka se svoláním a brigádami, soutěže, kronika s fotkami; pozvánky a bazar mezi sbory včetně odpovědí; digitální průkazka se skutečným QR kódem; zpětná vazba.

**Simulované nebo chybí:** všechna data jsou vymyšlená (SDH Lhota pod Lesem i ostatní sbory); formuláře Mentoru se nikam neodesílají; svolání nikoho neupozorní SMS ani e-mailem; pokladna není napojená na banku a QR kód průkazky nikdo neověřuje; funkce ve sboru je jen popisek (všechny role smí totéž, liší se úvodní stránkou); registrace je jen pro pozvané.

**Ukázka za pět minut:**

1. Klikněte na „Vyzkoušet jako velitel Jaroslav“ – nástěnka ukáže svolání, brigádu a zůstatek pokladny.
2. Technika: semafor ukazuje prošlou revizi, blížící se termín a vybavení v pořádku.
3. Mentor: otevřete urgentní úkol, vyplňte a odešlete formulář – úkol je splněný.
4. Pozvánky a Mezisborový bazar: akce a inzeráty ostatních sborů, odpověď na inzerát.
5. Odhlaste se a přihlaste jako „hasič Petr“ – digitální průkazka s QR kódem a přihlášení na brigádu.

**Přegenerovat demo data:** na stránce O tomto demu (po přihlášení) tlačítko „Přegenerovat demo data“ smaže demo sbor i tři fiktivní sbory se vším, co k nim kdo přidal (i odpovědi a pozvánky jiných sborů, které se jich týkají), a nahraje výchozí sadu znovu s termíny od dneška (`lib/demo-data.ts`, `regenerateDemoData`). Demo účty se ke svým členům připojí znovu samy. Vlastní sbory registrovaných uživatelů zůstanou. Automatické testy (`tests/`) jsou jen čisté funkce bez databáze, demo data nemění.

## Struktura

- `app/(app)/…` – moduly (každý soubor `page.tsx` = jedna sekce menu), `components/shell.tsx` – menu a horní lišta
- `app/vitejte` – založení sboru / připojení kódem; `app/actions.ts` – všechny server actions (sbor se bere z přihlášeného člena, `lib/membership.ts`)
- `lib/sdh.ts` – čisté funkce (semafory, stavy, formuláře Mentoru), `lib/storage.ts` – presigned URL do Object Storage
- `app/api/auth/[...path]` + `lib/allowed-emails.ts` – registrace jen pro e-maily nebo domény z env `ALLOWED_EMAILS`; skutečnou kontrolu dělá webhook Neon Auth `user.before_create` (`app/api/neon-auth-webhook`, URL `https://<adresa appky>/api/neon-auth-webhook`)
- Zpětná vazba (společná část šablony): `components/feedback.tsx`, `lib/feedback.ts`, tabulka `feedback`
- `migrations/NNN_*.sql` + `scripts/migrate.mjs` – migrace (na Vercelu při produkčním buildu); `lib/demo-shared-seed.ts` + `npm run db:seed`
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
