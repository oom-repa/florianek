// Fiktivní sdílená data: 3 další sbory s inzeráty v bazaru a pozvánkami (idempotentně).
// Nahrává je `npm run db:seed` (scripts/seed.mjs) i demo sbor při založení a přegenerování (lib/demo-data.ts).
// Bez importů, ať jde načíst i přímo z Node skriptu.

export const SHARED_SEED_SBOR_IDS = [
  "00000000-0000-4000-8000-000000000001",
  "00000000-0000-4000-8000-000000000002",
  "00000000-0000-4000-8000-000000000003",
];

export const SHARED_SEED_SQL = `INSERT INTO sbory (id, name, code, demo_seeded) VALUES
  ('00000000-0000-4000-8000-000000000001', 'SDH Horní Ukázkov', 'HUKAZ1', true),
  ('00000000-0000-4000-8000-000000000002', 'SDH Dolní Příkladov', 'DPRIK2', true),
  ('00000000-0000-4000-8000-000000000003', 'SDH Vzorová Lhota', 'VLHOT3', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO listings (id, sbor_id, kind, title, price, description, contact, created_at) VALUES
  ('00000000-0000-4000-8100-000000000001', '00000000-0000-4000-8000-000000000001', 'prodej', 'Přetlaková hadice B75, 20 m', '1 200 Kč',
   'Hadice v dobrém stavu, používána cca 3 roky. Máme 4 kusy.', '777 000 201', now() - interval '5 days'),
  ('00000000-0000-4000-8100-000000000002', '00000000-0000-4000-8000-000000000002', 'hledame', 'Dýchací přístroj', 'Nabídněte cenu',
   'Hledáme 1–2 kusy dýchacích přístrojů s platnou revizí.', '777 000 202', now() - interval '3 days'),
  ('00000000-0000-4000-8100-000000000003', '00000000-0000-4000-8000-000000000003', 'prodej', 'Motorová stříkačka PS8', '18 500 Kč',
   'Přenosná motorová stříkačka PS8, výkon 800 l/min, po servisu.', '777 000 203', now() - interval '2 days'),
  ('00000000-0000-4000-8100-000000000004', '00000000-0000-4000-8000-000000000001', 'prodej', 'Zásahový oděv vel. L (2 ks)', '3 000 Kč / ks',
   'Zásahové oděvy velikost L, málo nošené.', '777 000 201', now() - interval '1 day')
ON CONFLICT (id) DO NOTHING;

INSERT INTO listing_replies (id, listing_id, sbor_id, author, text, created_at) VALUES
  ('00000000-0000-4000-8200-000000000001', '00000000-0000-4000-8100-000000000001', '00000000-0000-4000-8000-000000000003',
   'SDH Vzorová Lhota', 'Máte k dispozici více kusů? Vzali bychom dva.', now() - interval '4 days')
ON CONFLICT (id) DO NOTHING;

INSERT INTO invitations (id, sbor_id, title, kind, date, time, place, target_sbor_id, description, contact) VALUES
  ('00000000-0000-4000-8300-000000000001', '00000000-0000-4000-8000-000000000002', 'Hasičský ples SDH Dolní Příkladov', 'Společenská akce',
   current_date + 45, '20:00', 'Kulturní dům Dolní Příkladov', NULL, 'Zveme všechny okolní sbory na tradiční hasičský ples. Živá hudba, tombola.', 'Jana Plesová, 777 000 202'),
  ('00000000-0000-4000-8300-000000000002', '00000000-0000-4000-8000-000000000001', 'Okrsková soutěž v požárním útoku', 'Soutěž',
   current_date + 80, '09:00', 'Cvičiště Horní Ukázkov', NULL, 'Soutěž sborů okrsku v požárním útoku, kategorie muži, ženy, mládež.', 'Karel Startér, 777 000 201')
ON CONFLICT (id) DO NOTHING;
`;
