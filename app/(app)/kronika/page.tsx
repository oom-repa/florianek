import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { addChronicle } from "@/app/actions";
import { AddForm } from "@/components/ui";
import { db } from "@/lib/db";
import { pageMember } from "@/lib/membership";
import { chronicle } from "@/lib/schema";
import { todayPrague } from "@/lib/sdh";

export default async function KronikaPage() {
  const { sbor } = await pageMember();
  const rows = await db().select().from(chronicle).where(eq(chronicle.sborId, sbor.id)).orderBy(desc(chronicle.year));

  return (
    <>
      <div className="card-title">Záznamy kroniky</div>
      {rows.map((c) => (
        <Link
          key={c.id}
          href={`/kronika/${c.id}`}
          className="mb-3 flex items-center gap-3.5 rounded-xl border border-black/10 bg-white px-4 py-3.5 transition hover:-translate-y-px hover:shadow-md"
        >
          <span className="min-w-[60px] rounded-lg bg-hasic-light px-3.5 py-2 text-center text-[15px] font-bold text-hasic-dark">{c.year}</span>
          <span className="line-clamp-2 flex-1 text-[13px] leading-normal text-text-sec">{c.text}</span>
          <span className="text-lg text-text-hint">›</span>
        </Link>
      ))}

      <AddForm label="+ Přidat rok">
        <form action={addChronicle}>
          <label className="field">
            <span>Rok</span>
            <input name="year" type="number" required defaultValue={todayPrague().slice(0, 4)} className="input" />
          </label>
          <label className="field">
            <span>Záznam</span>
            <textarea name="text" required placeholder="Co se v tomto roce ve sboru událo…" className="input" />
          </label>
          <button className="btn-primary">Uložit záznam</button>
        </form>
      </AddForm>
    </>
  );
}
