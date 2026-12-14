import { asc, eq } from "drizzle-orm";
import { addMember } from "@/app/actions";
import { AddForm, Tag } from "@/components/ui";
import { db } from "@/lib/db";
import { pageMember } from "@/lib/membership";
import { members } from "@/lib/schema";
import { initials, ROLES } from "@/lib/sdh";

export default async function ClenovePage() {
  const { sbor } = await pageMember();
  const rows = await db().select().from(members).where(eq(members.sborId, sbor.id)).orderBy(asc(members.createdAt));

  return (
    <>
      <div className="card flex flex-wrap items-center justify-between gap-2 border-hasic/20 bg-hasic-light">
        <span className="text-[13px] text-hasic-dark">Kód sboru pro připojení nových členů:</span>
        <strong className="font-mono text-xl tracking-widest text-hasic-dark" data-testid="sbor-code">
          {sbor.code}
        </strong>
      </div>

      <div className="card">
        <div className="card-title">Seznam členů ({rows.length})</div>
        {rows.map((m) => (
          <div key={m.id} className="row">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-black/10 bg-[#e0ddd7] text-sm font-semibold text-text-sec">
              {initials(m.name)}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-semibold">
                {m.name} {m.userId && <span className="text-[11px] font-normal text-text-hint">· má účet</span>}
              </div>
              <div className="text-[11px] text-text-hint">
                {m.role}
                {m.phone && ` · ☎️ ${m.phone}`}
              </div>
            </div>
            {m.status === "aktivni" ? <Tag light="ok">Aktivní</Tag> : <Tag light="warn">Neschopen</Tag>}
          </div>
        ))}
      </div>

      <AddForm label="➕ Nový člen">
        <form action={addMember}>
          <label className="field">
            <span>Jméno a příjmení</span>
            <input name="name" required className="input" />
          </label>
          <div className="grid gap-x-3 sm:grid-cols-2">
            <label className="field">
              <span>Funkce</span>
              <select name="role" defaultValue="Člen" className="input">
                {ROLES.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Telefon</span>
              <input name="phone" placeholder="777 000 000" className="input" />
            </label>
          </div>
          <label className="field">
            <span>Stav</span>
            <select name="status" className="input">
              <option value="aktivni">Aktivní</option>
              <option value="neschopen">Neschopen</option>
            </select>
          </label>
          <button className="btn-primary">Přidat člena</button>
        </form>
      </AddForm>
    </>
  );
}
