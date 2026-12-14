import Link from "next/link";
import { notFound } from "next/navigation";
import { and, asc, eq } from "drizzle-orm";
import { AddPhotoButton } from "@/components/photo-upload";
import { PhotoGrid } from "@/components/ui";
import { db } from "@/lib/db";
import { pageMember } from "@/lib/membership";
import { chronicle, photos } from "@/lib/schema";
import { downloadUrl } from "@/lib/storage";

export default async function KronikaDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { sbor } = await pageMember();
  const { id } = await params;
  const [entry] = await db()
    .select()
    .from(chronicle)
    .where(and(eq(chronicle.id, id), eq(chronicle.sborId, sbor.id)));
  if (!entry) notFound();
  const keys = await db().select().from(photos).where(eq(photos.chronicleId, entry.id)).orderBy(asc(photos.createdAt));
  const urls = await Promise.all(keys.map((p) => downloadUrl(p.storageKey)));

  return (
    <>
      <Link href="/kronika" className="back-link">
        ← Zpět na kroniku
      </Link>
      <div className="card">
        <div className="mb-4 flex items-center gap-3">
          <span className="rounded-lg bg-hasic-light px-[18px] py-2.5 text-xl font-bold text-hasic-dark">{entry.year}</span>
          <span className="text-sm text-text-sec">Záznam roku {entry.year}</span>
        </div>
        <p className="mb-4 text-sm leading-relaxed whitespace-pre-line text-text-sec">{entry.text}</p>
        <div className="card-title">Fotografie</div>
        <PhotoGrid urls={urls}>
          <AddPhotoButton target="chronicle" id={entry.id} />
        </PhotoGrid>
      </div>
    </>
  );
}
