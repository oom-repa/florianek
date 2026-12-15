import { sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { DEMO_ACCOUNTS, demoAccountByEmail } from "@/lib/demo-account";
import { SHARED_SEED_SBOR_IDS, SHARED_SEED_SQL } from "@/lib/demo-shared-seed";

// Ukázková data. Data jsou relativní k dnešku, ať semafory a stavy úkolů dávají smysl kdykoli.
// 1) Kdo založí vlastní sbor, dostane ho po prvním otevření naplněný (ensureDemoData).
//    Idempotentní: zámek na sbor + příznak sbory.demo_seeded. Připojení kódem nic nezakládá.
// 2) Demo sbor pro demo účty (lib/demo-account.ts) se založí sám při prvním demo přihlášení
//    (ensureDemoMembership) a jde kdykoli přegenerovat (regenerateDemoData).

type Tx = Parameters<Parameters<ReturnType<typeof db>["transaction"]>[0]>[0];

/** Pevné id demo sboru (mimo rozsah sborů ze seed SQL). */
export const DEMO_SBOR_ID = "00000000-0000-4000-8000-0000000000d0";
const DEMO_SBOR_NAME = "SDH Lhota pod Lesem";
const DEMO_SBOR_CODE = "LHOTA1";

export async function ensureDemoData(userId: string) {
  await db().transaction(async (tx) => {
    const found = await tx.execute<{ sbor_id: string; member_id: string }>(sql`
      SELECT s.id AS sbor_id, m.id AS member_id FROM sbory s JOIN members m ON m.sbor_id = s.id AND m.user_id = ${userId}
      WHERE s.founder_user_id = ${userId} AND NOT s.demo_seeded`);
    if (found.rows.length === 0) return;
    const { sbor_id: sid, member_id: me } = found.rows[0];
    await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtext(${"demo:" + sid}))`);
    const flag = await tx.execute(sql`UPDATE sbory SET demo_seeded = true WHERE id = ${sid} AND NOT demo_seeded RETURNING id`);
    if (flag.rows.length === 0) return;

    // Průkazka zakladatele: doplnit jen to, co chybí.
    await tx.execute(sql`
      UPDATE members SET
        member_since = LEAST(member_since, extract(year FROM current_date)::int - 9),
        interventions = GREATEST(interventions, 12),
        fees_paid_year = COALESCE(fees_paid_year, extract(year FROM current_date)::int),
        bozp_until = COALESCE(bozp_until, current_date + 120),
        fitness_until = COALESCE(fitness_until, current_date + 25),
        medical_until = COALESCE(medical_until, current_date + 280)
      WHERE id = ${me}`);

    await seedSborContent(tx, sid);
  });
}

/** Fiktivní členové, technika, pokladna, úkoly, nástěnka, soutěže a kronika jednoho sboru. */
async function seedSborContent(tx: Tx, sid: string) {
  await tx.execute(sql`
    INSERT INTO members (sbor_id, name, role, phone, status, card_number, member_since, interventions, fees_paid_year, bozp_until, fitness_until, medical_until)
    VALUES
      (${sid}, 'Jaroslav Ukázka', 'Velitel', '777 000 101', 'aktivni', 'SDH-1101', 2004, 18, extract(year FROM current_date)::int, current_date + 200, current_date + 90, current_date + 300),
      (${sid}, 'Pavel Vzorový', 'Hospodář', '777 000 102', 'aktivni', 'SDH-1102', 2010, 9, extract(year FROM current_date)::int, current_date + 150, current_date + 150, current_date + 150),
      (${sid}, 'Alena Příkladová', 'Vedoucí mládeže', '777 000 103', 'aktivni', 'SDH-1103', 2015, 4, extract(year FROM current_date)::int, current_date + 60, current_date + 60, current_date + 60),
      (${sid}, 'Martin Zkušební', 'Strojník', '777 000 104', 'neschopen', 'SDH-1104', 2012, 11, extract(year FROM current_date)::int - 1, current_date - 10, current_date - 10, current_date + 40),
      (${sid}, 'Eva Modelová', 'Tajemník', '777 000 105', 'aktivni', 'SDH-1105', 2018, 6, extract(year FROM current_date)::int, current_date + 220, current_date + 220, current_date + 220)`);

  await tx.execute(sql`
    INSERT INTO equipment (sbor_id, name, type, plate, due_date, note) VALUES
      (${sid}, 'CAS 20 Tatra 815', 'Cisternová automobilová stříkačka', 'SPZ 1AB 0000', current_date + 250, 'Pravidelná údržba provedena minulý měsíc.'),
      (${sid}, 'Přívěs PS12 — čerpadlo', 'Přívěsná motorová stříkačka', 'Výrobce TOMOS', current_date + 40, 'Blíží se termín revize — zajistit servis.'),
      (${sid}, 'Dýchací přístroje (4 ks)', 'Ochranné prostředky', 'Výrobce MSA', current_date - 14, 'Revize prošlá! Přístroje nelze používat do provedení revize.'),
      (${sid}, 'Motorová pila Husqvarna', 'Nářadí', 'Model 555 XP', NULL, 'Revize není povinná. Nabroušení řetězu provedeno.'),
      (${sid}, 'Vyprošťovací nůžky Holmatro', 'Vyprošťovací technika', 'Model SPC 5040', current_date + 330, 'Hydraulický olej vyměněn při poslední revizi.'),
      (${sid}, 'Čerpadlo HONDA WT30', 'Přenosné čerpadlo', 'Model WT30XK4', current_date + 55, 'STK vyprší za necelé 2 měsíce — naplánovat kontrolu.')`);

  await tx.execute(sql`
    INSERT INTO transactions (sbor_id, description, amount, date) VALUES
      (${sid}, 'Počáteční stav pokladny', 396750, date_trunc('year', current_date)::date),
      (${sid}, 'Pojištění techniky', -12400, date_trunc('month', current_date)::date - 40),
      (${sid}, 'Výtěžek hasičského plesu', 18600, date_trunc('month', current_date)::date - 20),
      (${sid}, 'Dotace od obce — vybavení', 15000, date_trunc('month', current_date)::date),
      (${sid}, 'Členské příspěvky', 4500, date_trunc('month', current_date)::date + 1),
      (${sid}, 'Nafta — CAS 20 Tatra', -2100, date_trunc('month', current_date)::date + 2),
      (${sid}, 'Občerstvení na brigádu', -1050, date_trunc('month', current_date)::date + 3)`);

  await tx.execute(sql`
    INSERT INTO tasks (sbor_id, kind, title, due_date, responsible, description) VALUES
      (${sid}, 'hlaseni', 'Hlášení o činnosti sboru — kraj', current_date + 5, 'Velitel', 'Každoroční hlášení o činnosti SDH podávané na Krajský úřad prostřednictvím OSH.'),
      (${sid}, 'valna', 'Valná hromada sboru — příprava', current_date + 21, 'Velitel + Tajemník', 'Výroční valná hromada SDH musí být řádně připravena.'),
      (${sid}, 'prispevky', 'Odvod členských příspěvků OSH', current_date + 45, 'Hospodář', 'Každoroční odvod členských příspěvků na účet OSH.'),
      (${sid}, 'zprava', 'Výroční zpráva sboru', current_date + 75, 'Tajemník', 'Výroční zpráva shrnuje veškerou činnost sboru za uplynulý rok.'),
      (${sid}, 'pojisteni', 'Obnovení pojištění techniky', current_date + 110, 'Hospodář', 'Každoroční obnovení pojistných smluv na veškerou techniku.')`);

  await tx.execute(sql`
    INSERT INTO posts (sbor_id, kind, title, text, author, created_at) VALUES
      (${sid}, 'aktualita', 'Nová zásahová obuv', 'Dorazilo 6 párů nové zásahové obuvi, vyzvedněte si ji u hospodáře.', 'Hospodář Pavel Vzorový', now() - interval '6 days'),
      (${sid}, 'vysledky', 'Výsledky — Závod požární všestrannosti', 'Naše výsledky: Muži — 4. místo, Ženy — 2. místo. Gratulujeme!', 'Velitel Jaroslav Ukázka', now() - interval '3 days'),
      (${sid}, 'brigada', 'Brigáda — úklid zbrojnice', 'Prosíme o pomoc s úklidem zbrojnice v sobotu od 9:00. Potřebujeme aspoň 10 lidí.', 'Hospodář Pavel Vzorový', now() - interval '1 day'),
      (${sid}, 'svolani', 'Svolání — pomoc při povodních', 'Prosíme o okamžitou dostupnost — sraz v 18:00 u zbrojnice. Čekáme na pokyn.', 'Velitel Jaroslav Ukázka', now() - interval '2 hours')`);
  await tx.execute(sql`
    INSERT INTO post_attendance (post_id, member_id)
    SELECT p.id, m.id FROM posts p JOIN members m ON m.sbor_id = p.sbor_id
    WHERE p.sbor_id = ${sid} AND p.kind = 'brigada' AND m.user_id IS NULL AND m.status = 'aktivni'`);

  await tx.execute(sql`
    INSERT INTO competitions (sbor_id, date, name, place, status, result) VALUES
      (${sid}, current_date - 40, 'Zimní pohár okrsku', 'Lhota pod Lesem, tělocvična', 'prihlaseni', 'Muži: 4. místo · Ženy: 2. místo'),
      (${sid}, current_date + 20, 'Okrskové kolo — požární útok', 'Lhota pod Lesem, fotbalový areál', 'prihlaseni', ''),
      (${sid}, current_date + 60, 'Závod požární všestrannosti', 'Horní Ukázkov', 'zvazujeme', ''),
      (${sid}, current_date + 120, 'Okresní kolo — muži', 'Dolní Příkladov', 'prihlaseni', '')`);

  await tx.execute(sql`
    INSERT INTO chronicle (sbor_id, year, text) VALUES
      (${sid}, extract(year FROM current_date)::int - 1, 'Sbor zasahoval při 14 událostech, včetně rozsáhlého lesního požáru v červenci. Mládež poprvé vyhrála okrskové kolo.'),
      (${sid}, extract(year FROM current_date)::int - 2, 'Zakoupena nová motorová pila a sada vyprošťovacího nářadí. Rekonstrukce garáže zbrojnice.'),
      (${sid}, extract(year FROM current_date)::int - 3, 'Sbor slavil 110. výročí založení. Slavnostní valná hromada proběhla za přítomnosti starosty obce.'),
      (${sid}, extract(year FROM current_date)::int - 4, 'Rok poznamenán omezeným provozem a zrušenými soutěžemi. Přesto provedeno 9 zásahů.')`);
}

/**
 * Demo účet → člen demo sboru. Volá se, když přihlášený demo účet ještě nemá sbor
 * (první přihlášení, nebo po přegenerování dat). Demo sbor a sdílená data případně založí.
 */
export async function ensureDemoMembership(user: { id: string; email: string }) {
  const account = demoAccountByEmail(user.email);
  if (!account) return false;
  await db().transaction(async (tx) => {
    await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtext('demo-sbor'))`);
    await ensureDemoSbor(tx);
    await tx.execute(sql`
      UPDATE members SET user_id = ${user.id}
      WHERE sbor_id = ${DEMO_SBOR_ID} AND card_number = ${account.cardNumber} AND user_id IS NULL
        AND NOT EXISTS (SELECT 1 FROM members WHERE user_id = ${user.id})`);
  });
  return true;
}

async function ensureDemoSbor(tx: Tx) {
  const exists = await tx.execute(sql`SELECT 1 FROM sbory WHERE id = ${DEMO_SBOR_ID}`);
  if (exists.rows.length > 0) return;
  await tx.execute(sql`
    INSERT INTO sbory (id, name, code, demo_seeded) VALUES (${DEMO_SBOR_ID}, ${DEMO_SBOR_NAME}, ${DEMO_SBOR_CODE}, true)`);
  await seedSborContent(tx, DEMO_SBOR_ID);
  // Členové demo sboru, kteří v základní sadě nejsou (např. řadový hasič).
  for (const a of DEMO_ACCOUNTS) {
    await tx.execute(sql`
      INSERT INTO members (sbor_id, name, role, phone, status, card_number, member_since, interventions, fees_paid_year, bozp_until, fitness_until, medical_until)
      SELECT ${DEMO_SBOR_ID}, ${a.memberName}, ${a.memberRole}, '777 000 106', 'aktivni', ${a.cardNumber},
        extract(year FROM current_date)::int - 3, 5, extract(year FROM current_date)::int, current_date + 180, current_date + 20, current_date + 240
      WHERE NOT EXISTS (SELECT 1 FROM members WHERE sbor_id = ${DEMO_SBOR_ID} AND card_number = ${a.cardNumber})`);
  }
  for (const statement of SHARED_SEED_SQL.split(/;\s*\n/).filter((x) => x.trim())) {
    await tx.execute(sql.raw(statement));
  }
}

/**
 * „Přegenerovat demo data“: smaže demo sbor i tři fiktivní sbory se sdílenými inzeráty
 * a pozvánkami (včetně všeho, co k nim kdo přidal) a založí výchozí sadu znovu.
 * Demo účty se ke svým členům připojí znovu při dalším načtení stránky.
 * Vlastní sbory registrovaných uživatelů zůstanou beze změny.
 */
export async function regenerateDemoData() {
  const ids = [DEMO_SBOR_ID, ...SHARED_SEED_SBOR_IDS];
  const list = sql.join(
    ids.map((id) => sql`${id}::uuid`),
    sql`, `,
  );
  await db().transaction(async (tx) => {
    await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtext('demo-sbor'))`);
    const inv = sql`SELECT id FROM invitations WHERE sbor_id IN (${list}) OR target_sbor_id IN (${list})`;
    const lst = sql`SELECT id FROM listings WHERE sbor_id IN (${list})`;
    await tx.execute(sql`DELETE FROM invitation_responses WHERE sbor_id IN (${list}) OR invitation_id IN (${inv})`);
    await tx.execute(sql`DELETE FROM invitations WHERE sbor_id IN (${list}) OR target_sbor_id IN (${list})`);
    await tx.execute(sql`DELETE FROM listing_replies WHERE sbor_id IN (${list}) OR listing_id IN (${lst})`);
    await tx.execute(sql`DELETE FROM listings WHERE sbor_id IN (${list})`);
    await tx.execute(sql`
      DELETE FROM post_attendance WHERE post_id IN (SELECT id FROM posts WHERE sbor_id IN (${list}))
        OR member_id IN (SELECT id FROM members WHERE sbor_id IN (${list}))`);
    for (const table of ["photos", "posts", "tasks", "transactions", "equipment", "competitions", "chronicle", "members"]) {
      await tx.execute(sql`DELETE FROM ${sql.identifier(table)} WHERE sbor_id IN (${list})`);
    }
    await tx.execute(sql`DELETE FROM sbory WHERE id IN (${list})`);
    await ensureDemoSbor(tx);
  });
}
