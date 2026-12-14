import Link from "next/link";
import { asc, ne } from "drizzle-orm";
import { createInvitation } from "@/app/actions";
import { db } from "@/lib/db";
import { pageMember } from "@/lib/membership";
import { sbory } from "@/lib/schema";
import { INVITATION_KINDS } from "@/lib/sdh";

export default async function NovaPozvankaPage() {
  const { sbor } = await pageMember();
  const others = await db().select({ id: sbory.id, name: sbory.name }).from(sbory).where(ne(sbory.id, sbor.id)).orderBy(asc(sbory.name));

  return (
    <>
      <Link href="/pozvanky" className="back-link">
        ← Zpět na pozvánky
      </Link>
      <form action={createInvitation} className="card">
        <div className="card-title">Nová pozvánka</div>
        <label className="field">
          <span>Název akce</span>
          <input name="title" required placeholder="Např. Hasičský ples 2027" className="input" />
        </label>
        <label className="field">
          <span>Typ akce</span>
          <select name="kind" className="input">
            {INVITATION_KINDS.map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        </label>
        <div className="grid gap-x-3 sm:grid-cols-2">
          <label className="field">
            <span>Datum konání</span>
            <input name="date" type="date" required className="input" />
          </label>
          <label className="field">
            <span>Čas zahájení</span>
            <input name="time" type="time" className="input" />
          </label>
        </div>
        <label className="field">
          <span>Místo konání</span>
          <input name="place" required placeholder="Adresa nebo název místa" className="input" />
        </label>
        <label className="field">
          <span>Komu je pozvánka určena</span>
          <select name="target" className="input">
            <option value="vsem">Všem sborům v systému</option>
            {others.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Popis akce</span>
          <textarea name="description" placeholder="Podrobnosti, program, vstupné…" className="input" />
        </label>
        <label className="field">
          <span>Kontaktní osoba a telefon</span>
          <input name="contact" placeholder="Jméno, 777 000 000" className="input" />
        </label>
        <div className="flex gap-2.5">
          <button className="btn-primary">Odeslat pozvánku</button>
          <Link href="/pozvanky" className="btn-ghost">
            Zrušit
          </Link>
        </div>
      </form>
    </>
  );
}
