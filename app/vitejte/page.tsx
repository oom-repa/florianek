import { redirect } from "next/navigation";
import { createSbor, joinSbor } from "@/app/actions";
import { currentMember } from "@/lib/membership";
import { ROLES } from "@/lib/sdh";

// Po registraci: založit nový sbor (uživatel = velitel) nebo se připojit k existujícímu kódem sboru.
export default async function WelcomePage({ searchParams }: { searchParams: Promise<{ chyba?: string }> }) {
  const ctx = await currentMember();
  if (!ctx) redirect("/auth/sign-in");
  if (ctx.member) redirect("/");
  const { chyba } = await searchParams;

  return (
    <main className="min-h-dvh bg-papir">
      <div className="border-t-4 border-hasic-dark bg-hasic px-4 py-4 text-center text-white">
        <div className="text-2xl font-extrabold">🔥 Floriánek</div>
        <div className="text-sm text-zluta">Vítejte, {ctx.user.name}. Do jakého sboru patříte?</div>
      </div>
      <div className="mx-auto grid max-w-3xl gap-4 p-4 md:grid-cols-2">
        <form action={createSbor} className="card">
          <h2 className="card-title">Založit nový sbor</h2>
          <p className="mb-4 text-[13px] text-text-sec">Stanete se velitelem. Sbor dostane ukázková data, ať je hned co zkoušet.</p>
          <label className="field">
            <span>Název sboru</span>
            <input name="sborName" required defaultValue="SDH Lhota pod Lesem" className="input" />
          </label>
          <label className="field">
            <span>Vaše jméno</span>
            <input name="name" required defaultValue={ctx.user.name} className="input" />
          </label>
          <button className="btn-primary">Založit sbor</button>
        </form>
        <form action={joinSbor} className="card">
          <h2 className="card-title">Připojit se ke sboru</h2>
          <p className="mb-4 text-[13px] text-text-sec">Kód sboru najde kterýkoli člen v sekci Členové.</p>
          {chyba && <p className="mb-3 text-sm font-medium text-hasic-dark">Sbor s tímto kódem neexistuje.</p>}
          <label className="field">
            <span>Kód sboru</span>
            <input name="code" required placeholder="Např. K7M2QX" className="input uppercase" />
          </label>
          <label className="field">
            <span>Vaše jméno</span>
            <input name="name" required defaultValue={ctx.user.name} className="input" />
          </label>
          <label className="field">
            <span>Funkce</span>
            <select name="role" defaultValue="Člen" className="input">
              {ROLES.map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
          </label>
          <button className="btn-ghost">Připojit se</button>
        </form>
      </div>
    </main>
  );
}
