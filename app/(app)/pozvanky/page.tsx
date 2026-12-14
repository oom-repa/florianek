import Link from "next/link";
import { and, asc, eq, isNull, ne, or, sql } from "drizzle-orm";
import { respondInvitation } from "@/app/actions";
import { Tag } from "@/components/ui";
import { db } from "@/lib/db";
import { pageMember } from "@/lib/membership";
import { invitationResponses, invitations, sbory } from "@/lib/schema";
import { formatDate } from "@/lib/sdh";

type Invitation = typeof invitations.$inferSelect;

function Detail({ inv }: { inv: Invitation }) {
  return (
    <p className="mb-3 text-xs leading-relaxed text-text-sec">
      📅 {formatDate(inv.date)}
      {inv.time && `, ${inv.time}`} · 📍 {inv.place}
      {inv.description && <span className="mt-1 block">{inv.description}</span>}
      {inv.contact && <span className="mt-1 block">☎️ {inv.contact}</span>}
    </p>
  );
}

export default async function PozvankyPage({ searchParams }: { searchParams: Promise<{ odeslano?: string }> }) {
  const { sbor } = await pageMember();
  const { odeslano } = await searchParams;

  // Přijaté: od ostatních sborů, určené všem nebo přímo nám, s naší odpovědí.
  const received = await db()
    .select({ inv: invitations, from: sbory.name, response: invitationResponses.response })
    .from(invitations)
    .innerJoin(sbory, eq(sbory.id, invitations.sborId))
    .leftJoin(
      invitationResponses,
      and(eq(invitationResponses.invitationId, invitations.id), eq(invitationResponses.sborId, sbor.id)),
    )
    .where(and(ne(invitations.sborId, sbor.id), or(isNull(invitations.targetSborId), eq(invitations.targetSborId, sbor.id))))
    .orderBy(asc(invitations.date));

  // Naše: kdo potvrdil nebo se omluvil. Vnější sloupce v poddotazech píšeme s tabulkou výslovně
  // (Drizzle by u dotazu nad jednou tabulkou vypsal jen "id" a to by patřilo tabulce z poddotazu).
  const ours = await db()
    .select({
      inv: invitations,
      target: sql<string | null>`(SELECT name FROM sbory t WHERE t.id = invitations.target_sbor_id)`,
      answers: sql<string | null>`(SELECT string_agg(s.name || CASE r.response WHEN 'ucast' THEN ' ✓' ELSE ' ✗' END, ', ')
        FROM invitation_responses r JOIN sbory s ON s.id = r.sbor_id WHERE r.invitation_id = invitations.id)`,
    })
    .from(invitations)
    .where(eq(invitations.sborId, sbor.id))
    .orderBy(asc(invitations.date));

  return (
    <>
      {odeslano && <div className="flash">✓ Pozvánka byla úspěšně odeslána!</div>}
      <div className="mb-3.5 flex items-center justify-between">
        <div className="card-title mb-0">Přijaté pozvánky</div>
        <Link href="/pozvanky/nova" className="btn-primary">
          + Vložit pozvánku
        </Link>
      </div>
      {received.length === 0 && <p className="mb-4 text-[13px] text-text-hint">Žádné pozvánky od jiných sborů.</p>}
      {received.map(({ inv, from, response }) => (
        <div key={inv.id} className="card" data-testid="received-invitation">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-sm font-semibold">{inv.title}</span>
            <Tag light="warn">{inv.kind}</Tag>
          </div>
          <div className="mb-1 text-[11px] text-text-hint">Zve: {from}</div>
          <Detail inv={inv} />
          <div className="flex flex-wrap gap-2">
            <form action={respondInvitation.bind(null, inv.id, "ucast")}>
              <button className={`rounded-full border px-4 py-1.5 text-xs ${response === "ucast" ? "border-hasic bg-hasic text-white" : "border-black/20 text-text-sec"}`}>
                {response === "ucast" ? "✓ Účast potvrzena" : "Potvrdíme účast"}
              </button>
            </form>
            <form action={respondInvitation.bind(null, inv.id, "omluva")}>
              <button className={`rounded-full border px-4 py-1.5 text-xs ${response === "omluva" ? "border-text-sec bg-text-sec text-white" : "border-black/20 text-text-sec"}`}>
                {response === "omluva" ? "✓ Omluveno" : "Omluvíme se"}
              </button>
            </form>
          </div>
        </div>
      ))}

      <div className="card-title mt-6">Pozvánky našeho sboru</div>
      {ours.length === 0 && <p className="text-[13px] text-text-hint">Zatím jste nikoho nepozvali.</p>}
      {ours.map(({ inv, target, answers }) => (
        <div key={inv.id} className="card">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-sm font-semibold">{inv.title}</span>
            <Tag light="info">{target ? `Pro ${target}` : "Všem sborům"}</Tag>
          </div>
          <Detail inv={inv} />
          <div className="text-xs text-text-sec">Odpovědi: {answers ?? "zatím žádné"}</div>
        </div>
      ))}
    </>
  );
}
