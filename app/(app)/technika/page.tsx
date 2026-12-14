import Link from "next/link";
import { asc, eq, sql } from "drizzle-orm";
import { addEquipment } from "@/app/actions";
import { AddForm, Semafor, Tag } from "@/components/ui";
import { db } from "@/lib/db";
import { pageMember } from "@/lib/membership";
import { equipment } from "@/lib/schema";
import { equipmentStatus, formatDate, todayPrague } from "@/lib/sdh";

export default async function TechnikaPage() {
  const { sbor } = await pageMember();
  const today = todayPrague();
  const rows = await db()
    .select()
    .from(equipment)
    .where(eq(equipment.sborId, sbor.id))
    .orderBy(sql`${equipment.dueDate} ASC NULLS LAST`, asc(equipment.name));
  const items = rows.map((e) => ({ ...e, status: equipmentStatus(e.dueDate, today) }));

  return (
    <>
      <div className="card">
        <div className="card-title">Rychlý přehled — semafor</div>
        {items.map((e) => (
          <Link key={e.id} href={`/technika/${e.id}`} className="row">
            <Semafor light={e.status.light} />
            <span className="flex-1 text-[13px]">{e.name}</span>
            <Tag light={e.status.light}>{e.status.label}</Tag>
            <span className="text-text-hint">›</span>
          </Link>
        ))}
      </div>

      <div className="card-title">Karty techniky</div>
      <div className="mb-4 grid gap-3.5 sm:grid-cols-2">
        {items.map((e) => (
          <Link key={e.id} href={`/technika/${e.id}`} className="overflow-hidden rounded-xl border border-black/10 bg-white transition hover:-translate-y-0.5 hover:shadow-lg">
            <div className="flex h-24 items-center justify-center bg-[#f0ede8] text-4xl">🚒</div>
            <div className="p-3">
              <div className="mb-1 text-[13px] font-semibold">{e.name}</div>
              <div className="mb-2 text-[11px] text-text-hint">
                {e.plate || e.type} · STK/revize: {e.dueDate ? formatDate(e.dueDate) : "není povinná"}
              </div>
              <Tag light={e.status.light}>{e.status.label}</Tag>
            </div>
          </Link>
        ))}
      </div>

      <AddForm label="+ Přidat techniku">
        <form action={addEquipment}>
          <label className="field">
            <span>Název</span>
            <input name="name" required placeholder="Např. CAS 20 Tatra 815" className="input" />
          </label>
          <div className="grid gap-x-3 sm:grid-cols-2">
            <label className="field">
              <span>Typ</span>
              <input name="type" placeholder="Např. Cisterna, Čerpadlo" className="input" />
            </label>
            <label className="field">
              <span>SPZ / výrobce</span>
              <input name="plate" className="input" />
            </label>
          </div>
          <label className="field">
            <span>Termín STK / revize</span>
            <input name="dueDate" type="date" className="input" />
          </label>
          <label className="field">
            <span>Poznámka</span>
            <textarea name="note" className="input" />
          </label>
          <button className="btn-primary">Uložit kartu</button>
        </form>
      </AddForm>
    </>
  );
}
