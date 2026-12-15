import Link from "next/link";
import { desc, eq, sql } from "drizzle-orm";
import { addPost, toggleAttendance } from "@/app/actions";
import { AddForm } from "@/components/ui";
import { db } from "@/lib/db";
import { ensureDemoData } from "@/lib/demo-data";
import { pageMember } from "@/lib/membership";
import { posts, transactions } from "@/lib/schema";
import { formatKc, hasAttendance, POST_KINDS } from "@/lib/sdh";

const KIND_ICON = { aktualita: "📢", svolani: "🔴", brigada: "🧹", vysledky: "🏅" } as const;

// Nástěnka (výchozí stránka): příspěvky sboru, „Zúčastnit se“ u svolání a brigády, stav pokladny.
export default async function NastenkaPage({ searchParams }: { searchParams: Promise<{ pregenerovano?: string }> }) {
  const { pregenerovano } = await searchParams;
  const { user, sbor, member } = await pageMember();
  await ensureDemoData(user.id);

  const rows = await db()
    .select({
      post: posts,
      count: sql<number>`(SELECT count(*)::int FROM post_attendance a WHERE a.post_id = posts.id)`,
      mine: sql<boolean>`EXISTS (SELECT 1 FROM post_attendance a WHERE a.post_id = posts.id AND a.member_id = ${member.id})`,
    })
    .from(posts)
    .where(eq(posts.sborId, sbor.id))
    .orderBy(desc(posts.createdAt));
  const [{ balance }] = await db()
    .select({ balance: sql<number>`coalesce(sum(${transactions.amount}), 0)::int` })
    .from(transactions)
    .where(eq(transactions.sborId, sbor.id));

  return (
    <>
      {pregenerovano && <div className="flash">✓ Demo data jsou znovu ve výchozím stavu.</div>}
      <Link href="/pokladna" className="card flex items-center justify-between">
        <span className="card-title mb-0">💰 Stav pokladny</span>
        <span className="text-xl font-extrabold">{formatKc(balance)}</span>
      </Link>

      <div className="card">
        <div className="card-title">Aktuality sboru</div>
        {rows.length === 0 && <p className="text-[13px] text-text-hint">Zatím žádné příspěvky.</p>}
        {rows.map(({ post, count, mine }) => (
          <article key={post.id} className="border-b border-black/10 py-3.5 last:border-b-0">
            <h3 className="mb-0.5 text-[13px] font-semibold">
              {KIND_ICON[post.kind]} {POST_KINDS[post.kind]} — {post.title}
            </h3>
            <div className="mb-2 text-[11px] text-text-hint">
              🕐 {post.createdAt.toLocaleString("cs-CZ", { timeZone: "Europe/Prague", dateStyle: "short", timeStyle: "short" })} ·{" "}
              {post.author}
            </div>
            <p className="mb-2.5 text-xs leading-relaxed whitespace-pre-line text-text-sec">{post.text}</p>
            {hasAttendance(post.kind) && (
              <form action={toggleAttendance.bind(null, post.id)} className="flex items-center gap-3">
                <button
                  className={`rounded-full border px-3.5 py-1.5 text-xs ${
                    mine ? "border-[#C0DD97] bg-ok-light text-ok" : "border-black/20 bg-white text-text-sec"
                  }`}
                >
                  {mine ? "✓ Zúčastním se" : "Zúčastnit se"}
                </button>
                <span className="text-[11px] text-text-hint">Přihlášeno: {count}</span>
              </form>
            )}
          </article>
        ))}
      </div>

      <AddForm label="+ Nový příspěvek">
        <form action={addPost}>
          <label className="field">
            <span>Typ</span>
            <select name="kind" className="input">
              {Object.entries(POST_KINDS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Nadpis</span>
            <input name="title" required className="input" />
          </label>
          <label className="field">
            <span>Text</span>
            <textarea name="text" required className="input" />
          </label>
          <button className="btn-primary">Zveřejnit</button>
        </form>
      </AddForm>
    </>
  );
}
