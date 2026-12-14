import Link from "next/link";
import { notFound } from "next/navigation";
import { and, asc, eq } from "drizzle-orm";
import { AddPhotoButton } from "@/components/photo-upload";
import { PhotoGrid, Tag } from "@/components/ui";
import { db } from "@/lib/db";
import { pageMember } from "@/lib/membership";
import { equipment, photos } from "@/lib/schema";
import { equipmentStatus, formatDate, relativeDue, todayPrague } from "@/lib/sdh";
import { downloadUrl } from "@/lib/storage";

const NOTE_STYLE = { ok: "bg-ok-light text-ok", warn: "bg-warn-light text-warn", danger: "bg-hasic-light text-hasic-dark" };

export default async function TechnikaDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { sbor } = await pageMember();
  const { id } = await params;
  const [item] = await db()
    .select()
    .from(equipment)
    .where(and(eq(equipment.id, id), eq(equipment.sborId, sbor.id)));
  if (!item) notFound();
  const today = todayPrague();
  const status = equipmentStatus(item.dueDate, today);
  const keys = await db().select().from(photos).where(eq(photos.equipmentId, item.id)).orderBy(asc(photos.createdAt));
  const urls = await Promise.all(keys.map((p) => downloadUrl(p.storageKey)));

  return (
    <>
      <Link href="/technika" className="back-link">
        ← Zpět na přehled
      </Link>
      <div className="card">
        <div className="mb-3.5 flex items-center justify-between gap-2">
          <h2 className="text-base font-semibold">{item.name}</h2>
          <Tag light={status.light}>{status.label}</Tag>
        </div>
        <div className="mb-3.5 grid gap-2.5 sm:grid-cols-2">
          {[
            ["Typ", item.type || "—"],
            ["SPZ / výrobce", item.plate || "—"],
            ["Termín STK / revize", item.dueDate ? relativeDue(item.dueDate, today) : "není povinná"],
            ["Evidováno od", formatDate(item.createdAt.toISOString().slice(0, 10))],
          ].map(([label, value]) => (
            <div key={label} className="rounded-lg bg-papir px-3 py-2.5">
              <div className="mb-0.5 text-[10px] text-text-hint">{label}</div>
              <div className="text-sm font-medium">{value}</div>
            </div>
          ))}
        </div>
        {item.note && <div className={`mb-4 rounded-lg p-3 text-[13px] ${NOTE_STYLE[status.light]}`}>{item.note}</div>}
        <div className="card-title">Fotodokumentace</div>
        <PhotoGrid urls={urls}>
          <AddPhotoButton target="equipment" id={item.id} />
        </PhotoGrid>
      </div>
    </>
  );
}
