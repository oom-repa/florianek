import Link from "next/link";
import { asc, eq } from "drizzle-orm";
import { Semafor, Tag } from "@/components/ui";
import { db } from "@/lib/db";
import { pageMember } from "@/lib/membership";
import { tasks } from "@/lib/schema";
import { relativeDue, taskStatus, todayPrague } from "@/lib/sdh";

export default async function MentorPage() {
  const { sbor } = await pageMember();
  const today = todayPrague();
  const rows = await db().select().from(tasks).where(eq(tasks.sborId, sbor.id)).orderBy(asc(tasks.dueDate));
  // Nesplněné nahoře, splněné na konci.
  const items = rows
    .map((t) => ({ ...t, status: taskStatus(t.dueDate, Boolean(t.doneAt), today) }))
    .sort((a, b) => Number(Boolean(a.doneAt)) - Number(Boolean(b.doneAt)));

  return (
    <>
      <div className="card border-hasic/20 bg-hasic-light text-[13px] text-hasic-dark">
        👆 <strong>Klikněte na úkol</strong> — otevře se formulář pro jeho splnění a odeslání.
      </div>
      <div className="card-title">Úkoly a termíny</div>
      {items.length === 0 && <p className="text-[13px] text-text-hint">Žádné úkoly.</p>}
      {items.map((t) => (
        <Link
          key={t.id}
          href={`/mentor/${t.id}`}
          className="mb-2.5 flex items-center gap-3 rounded-xl border border-black/10 bg-white px-4 py-3.5 transition hover:-translate-y-px hover:shadow-md"
        >
          <Semafor light={t.status.light} />
          <div className="min-w-0 flex-1">
            <div className="text-[13px] font-semibold">{t.title}</div>
            <div className="text-xs text-text-sec">
              ⏰ Termín: {relativeDue(t.dueDate, today)} · Odpovídá: {t.responsible}
            </div>
          </div>
          <Tag light={t.status.light}>{t.status.label}</Tag>
          <span className="text-lg text-text-hint">›</span>
        </Link>
      ))}
    </>
  );
}
