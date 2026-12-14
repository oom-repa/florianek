import { and, asc, desc, eq, gte, lt } from "drizzle-orm";
import { addCompetition } from "@/app/actions";
import { AddForm, Tag } from "@/components/ui";
import { db } from "@/lib/db";
import { pageMember } from "@/lib/membership";
import { competitions } from "@/lib/schema";
import { monthShort, todayPrague } from "@/lib/sdh";

type Competition = typeof competitions.$inferSelect;

function Item({ c, right }: { c: Competition; right: React.ReactNode }) {
  return (
    <div className="flex items-start gap-4 border-b border-black/10 py-2.5 last:border-b-0">
      <div className="min-w-[42px] text-center">
        <div className="text-[22px] leading-none font-bold text-hasic">{Number(c.date.slice(8, 10))}</div>
        <div className="text-[10px] text-text-hint uppercase">{monthShort(c.date)}</div>
      </div>
      <div className="flex-1">
        <div className="text-[13px] font-semibold">{c.name}</div>
        <div className="mt-0.5 text-[11px] text-text-sec">{c.result || c.place}</div>
      </div>
      {right}
    </div>
  );
}

export default async function SoutezePage() {
  const { sbor } = await pageMember();
  const today = todayPrague();
  const upcoming = await db()
    .select()
    .from(competitions)
    .where(and(eq(competitions.sborId, sbor.id), gte(competitions.date, today)))
    .orderBy(asc(competitions.date));
  const past = await db()
    .select()
    .from(competitions)
    .where(and(eq(competitions.sborId, sbor.id), lt(competitions.date, today)))
    .orderBy(desc(competitions.date))
    .limit(5);

  return (
    <>
      <div className="card">
        <div className="card-title">Kalendář soutěží</div>
        {upcoming.length === 0 && <p className="text-[13px] text-text-hint">Žádné plánované soutěže.</p>}
        {upcoming.map((c) => (
          <Item
            key={c.id}
            c={c}
            right={c.status === "prihlaseni" ? <Tag light="ok">Přihlášeni</Tag> : <Tag light="warn">Zvažujeme</Tag>}
          />
        ))}
      </div>
      <div className="card">
        <div className="card-title">Poslední výsledky</div>
        {past.length === 0 && <p className="text-[13px] text-text-hint">Zatím žádné výsledky.</p>}
        {past.map((c) => (
          <Item key={c.id} c={c} right={<span className="text-xs font-semibold text-warn">🏅 {c.place}</span>} />
        ))}
      </div>

      <AddForm label="+ Přidat soutěž">
        <form action={addCompetition}>
          <label className="field">
            <span>Název</span>
            <input name="name" required placeholder="Např. Okrskové kolo — požární útok" className="input" />
          </label>
          <div className="grid gap-x-3 sm:grid-cols-2">
            <label className="field">
              <span>Datum</span>
              <input name="date" type="date" required className="input" />
            </label>
            <label className="field">
              <span>Místo</span>
              <input name="place" className="input" />
            </label>
          </div>
          <label className="field">
            <span>Stav</span>
            <select name="status" className="input">
              <option value="prihlaseni">Přihlášeni</option>
              <option value="zvazujeme">Zvažujeme</option>
            </select>
          </label>
          <label className="field">
            <span>Výsledek (u proběhlé soutěže)</span>
            <input name="result" placeholder="Např. Muži: 4. místo · Ženy: 2. místo" className="input" />
          </label>
          <button className="btn-primary">Uložit</button>
        </form>
      </AddForm>
    </>
  );
}
