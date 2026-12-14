import { desc, eq, sql } from "drizzle-orm";
import { addTransaction } from "@/app/actions";
import { AddForm } from "@/components/ui";
import { db } from "@/lib/db";
import { pageMember } from "@/lib/membership";
import { transactions } from "@/lib/schema";
import { formatDate, formatKc, todayPrague } from "@/lib/sdh";

export default async function PokladnaPage() {
  const { sbor } = await pageMember();
  const today = todayPrague();
  const month = today.slice(0, 7);
  const [sums] = await db()
    .select({
      balance: sql<number>`coalesce(sum(${transactions.amount}), 0)::int`,
      income: sql<number>`coalesce(sum(${transactions.amount}) FILTER (WHERE ${transactions.amount} > 0 AND to_char(${transactions.date}, 'YYYY-MM') = ${month}), 0)::int`,
      expense: sql<number>`coalesce(sum(${transactions.amount}) FILTER (WHERE ${transactions.amount} < 0 AND to_char(${transactions.date}, 'YYYY-MM') = ${month}), 0)::int`,
    })
    .from(transactions)
    .where(eq(transactions.sborId, sbor.id));
  const rows = await db()
    .select()
    .from(transactions)
    .where(eq(transactions.sborId, sbor.id))
    .orderBy(desc(transactions.date), desc(transactions.createdAt))
    .limit(15);

  return (
    <>
      <div className="card bg-gradient-to-br from-[#fdfdfd] to-[#f1f1f1] p-6 text-center">
        <div className="card-title">Aktuální stav pokladny</div>
        <div className="my-2 text-3xl font-extrabold" data-testid="balance">
          {formatKc(sums.balance)}
        </div>
        <div className="mt-4 flex justify-around border-t border-black/10 pt-4">
          <div>
            <div className="text-[10px] text-text-hint uppercase">Příjmy (měsíc)</div>
            <div className="text-sm font-semibold text-[#639922]">{formatKc(sums.income, true)}</div>
          </div>
          <div>
            <div className="text-[10px] text-text-hint uppercase">Výdaje (měsíc)</div>
            <div className="text-sm font-semibold text-hasic">{formatKc(sums.expense, true)}</div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-title">Poslední pohyby</div>
        {rows.map((t) => (
          <div key={t.id} className="row">
            <div className="flex-1 text-[13px]">
              {t.description}
              <div className="text-[11px] text-text-hint">{formatDate(t.date)}</div>
            </div>
            <div className={`font-semibold whitespace-nowrap ${t.amount < 0 ? "text-hasic" : "text-[#639922]"}`}>
              {formatKc(t.amount, true)}
            </div>
          </div>
        ))}
      </div>

      <AddForm label="➕ Přidat záznam">
        <form action={addTransaction}>
          <label className="field">
            <span>Popis</span>
            <input name="description" required placeholder="Např. Členské příspěvky — duben" className="input" />
          </label>
          <div className="grid gap-x-3 sm:grid-cols-3">
            <label className="field">
              <span>Typ</span>
              <select name="type" className="input">
                <option value="prijem">Příjem (+)</option>
                <option value="vydaj">Výdaj (−)</option>
              </select>
            </label>
            <label className="field">
              <span>Částka (Kč)</span>
              <input name="amount" required inputMode="numeric" className="input" />
            </label>
            <label className="field">
              <span>Datum</span>
              <input name="date" type="date" required defaultValue={today} className="input" />
            </label>
          </div>
          <button className="btn-primary">Uložit</button>
        </form>
      </AddForm>
    </>
  );
}
