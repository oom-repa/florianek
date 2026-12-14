import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { pageMember } from "@/lib/membership";
import { listings, sbory } from "@/lib/schema";
import { downloadUrl } from "@/lib/storage";

// Mezisborový bazar: inzeráty všech sborů v systému.
export default async function BazarPage() {
  await pageMember();
  const rows = await db()
    .select({ listing: listings, sbor: sbory.name })
    .from(listings)
    .innerJoin(sbory, eq(sbory.id, listings.sborId))
    .orderBy(desc(listings.createdAt));
  const items = await Promise.all(
    rows.map(async (r) => ({ ...r, photo: r.listing.photoKey ? await downloadUrl(r.listing.photoKey) : null })),
  );

  return (
    <>
      <div className="mb-3.5 flex items-center justify-between">
        <div className="card-title mb-0">Inzeráty</div>
        <Link href="/bazar/novy" className="btn-primary">
          + Vložit inzerát
        </Link>
      </div>
      <div className="grid gap-3.5 sm:grid-cols-2">
        {items.map(({ listing: l, sbor, photo }) => (
          <Link key={l.id} href={`/bazar/${l.id}`} className="overflow-hidden rounded-xl border border-black/10 bg-white transition hover:-translate-y-0.5 hover:shadow-lg">
            <div className="flex h-28 items-center justify-center overflow-hidden bg-[#f0ede8] text-4xl">
              {/* eslint-disable-next-line @next/next/no-img-element -- privátní presigned URL */}
              {photo ? <img src={photo} alt="" className="h-full w-full object-cover" /> : "🧰"}
            </div>
            <div className="p-3">
              <span className={`tag ${l.kind === "prodej" ? "tag-danger" : "tag-info"}`}>{l.kind === "prodej" ? "Prodej" : "Hledáme"}</span>
              <div className="mt-1.5 text-[13px] font-semibold">{l.title}</div>
              <div className="text-[11px] text-text-hint">{sbor}</div>
              <div className="mt-1.5 text-base font-bold text-hasic">{l.price || "Dohodou"}</div>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
