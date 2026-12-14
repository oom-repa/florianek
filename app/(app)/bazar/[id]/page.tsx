import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { replyListing } from "@/app/actions";
import { db } from "@/lib/db";
import { pageMember } from "@/lib/membership";
import { listingReplies, listings, sbory } from "@/lib/schema";
import { downloadUrl } from "@/lib/storage";

export default async function InzeratPage({ params }: { params: Promise<{ id: string }> }) {
  await pageMember();
  const { id } = await params;
  const [row] = await db()
    .select({ listing: listings, sbor: sbory.name })
    .from(listings)
    .innerJoin(sbory, eq(sbory.id, listings.sborId))
    .where(eq(listings.id, id));
  if (!row) notFound();
  const l = row.listing;
  const photo = l.photoKey ? await downloadUrl(l.photoKey) : null;
  const replies = await db().select().from(listingReplies).where(eq(listingReplies.listingId, l.id)).orderBy(asc(listingReplies.createdAt));

  return (
    <>
      <Link href="/bazar" className="back-link">
        ← Zpět na bazar
      </Link>
      <div className="card">
        <div className="mb-4 flex h-40 items-center justify-center overflow-hidden rounded-lg bg-[#f0ede8] text-6xl">
          {/* eslint-disable-next-line @next/next/no-img-element -- privátní presigned URL */}
          {photo ? <img src={photo} alt={l.title} className="h-full w-full object-cover" data-testid="listing-photo" /> : "🧰"}
        </div>
        <div className="mb-2 flex items-start justify-between gap-2">
          <div>
            <span className={`tag ${l.kind === "prodej" ? "tag-danger" : "tag-info"}`}>{l.kind === "prodej" ? "Prodej" : "Hledáme"}</span>
            <h2 className="mt-1 text-[17px] font-semibold">{l.title}</h2>
            <div className="mt-0.5 text-xs text-text-hint">{row.sbor}</div>
          </div>
          <div className="text-xl font-bold whitespace-nowrap text-hasic">{l.price || "Dohodou"}</div>
        </div>
        <p className="my-3 text-[13px] leading-relaxed whitespace-pre-line text-text-sec">{l.description}</p>
        {l.contact && <p className="mb-4 text-xs text-text-sec">☎️ Kontakt: {l.contact}</p>}
        <div className="card-title">Odpovědi ({replies.length})</div>
        {replies.length === 0 && <p className="mb-3 text-[13px] text-text-hint">Zatím žádné odpovědi.</p>}
        {replies.map((r) => (
          <div key={r.id} className="mb-2 rounded-lg bg-papir px-3 py-2.5 text-[13px] text-text-sec">
            <strong className="mb-0.5 block text-xs font-medium text-[#1a1a18]">{r.author}</strong>
            {r.text}
          </div>
        ))}
        <form action={replyListing.bind(null, l.id)} className="mt-2.5 flex gap-2">
          <input name="text" required placeholder="Napište odpověď nebo dotaz…" className="input flex-1 rounded-full" />
          <button className="btn-primary">Odeslat</button>
        </form>
      </div>
    </>
  );
}
