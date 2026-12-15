import Link from "next/link";
import { RegenerateDemo } from "@/components/regenerate-demo";
import { currentUser } from "@/lib/auth";
import { DEMO_ACCOUNTS, DEMO_PASSWORD_INPUT } from "@/lib/demo-account";

export const metadata = { title: "O tomto demu – Floriánek" };

// „O tomto demu“: pro člověka, který demo předvádí a nestavěl ho. Veřejná stránka (proxy.ts),
// odkaz z přihlášení i z menu. Stejný text je v README, sekce „Demo“.

const WORKS = [
  "Přihlášení a oddělení sborů: každý vidí jen interní data svého sboru.",
  "Členové, technika se semaforem STK a revizí, pokladna se zůstatkem – přidávání se ukládá do databáze.",
  "Mentor: úkoly vedení s termíny a formuláři; vyplněný formulář se uloží a úkol je splněný.",
  "Nástěnka se svoláním a brigádami (tlačítko Zúčastnit se), soutěže a kronika s fotkami.",
  "Pozvánky a bazar sdílené mezi sbory, včetně odpovědí ostatních sborů.",
  "Digitální průkazka se skutečným QR kódem a platnostmi školení a prohlídek.",
  "Zpětná vazba z kteréhokoli místa aplikace.",
];

const SIMULATED = [
  "Všechna data jsou vymyšlená: sbor SDH Lhota pod Lesem, jeho členové, technika i ostatní sbory v bazaru a pozvánkách.",
  "Formuláře Mentoru se nikam neodesílají (kraj, OSH) – jen se uloží jako splněné.",
  "Svolání a brigády nikoho neupozorní SMS ani e-mailem, jsou jen na nástěnce.",
  "Pokladna není napojená na banku a QR kód průkazky nikdo neověřuje – obsahuje jen číslo průkazky.",
  "Funkce ve sboru je jen popisek: velitel, hospodář i hasič smí totéž, liší se tím, kam je demo po přihlášení zavede.",
  "Registrace nových sborů je jen pro pozvané; v demu se používají připravené účty.",
];

const STEPS = [
  "Na přihlašovací stránce klikněte na „Vyzkoušet jako velitel Jaroslav“. Nástěnka ukáže svolání, brigádu a zůstatek pokladny.",
  "V menu otevřete Technika: semafor ukazuje prošlou revizi (červeně), blížící se termín (oranžově) a vybavení v pořádku.",
  "Otevřete Mentor, vyberte urgentní úkol a vyplňte a odešlete jeho formulář – úkol se označí jako splněný.",
  "Přejděte do Pozvánky a Mezisborový bazar a ukažte akce a inzeráty ostatních sborů; na inzerát odpovězte.",
  "Odhlaste se a přihlaste jako „hasič Petr“: uvidí svou digitální průkazku s QR kódem a může se přihlásit na brigádu.",
];

export default async function AboutDemoPage() {
  const user = await currentUser().catch(() => null);

  return (
    <main className="min-h-dvh bg-papir">
      <div className="border-t-4 border-hasic-dark bg-hasic px-4 py-4 text-center text-white">
        <div className="text-2xl font-extrabold">🔥 Floriánek</div>
        <div className="text-sm text-zluta">O tomto demu</div>
      </div>
      <div className="mx-auto grid max-w-3xl gap-4 p-4">
        <section className="card">
          <h1 className="card-title">K čemu Floriánek slouží</h1>
          <p className="text-[14px]">
            Floriánek je webová aplikace pro sbory dobrovolných hasičů. Vedení sboru v ní má na jednom místě členy, techniku s
            termíny STK a revizí, pokladnu a povinné úkoly vůči kraji a OSH. Členové vidí nástěnku, soutěže, kroniku a svou
            digitální průkazku a sbory si mezi sebou posílají pozvánky a nabízejí vybavení v bazaru.
          </p>
        </section>

        <section className="card">
          <h2 className="card-title">Role v demu</h2>
          <p className="mb-3 text-[13px] text-text-sec">
            Přihlášení jedním klikem na přihlašovací stránce, nebo ručně: demo jméno a heslo „{DEMO_PASSWORD_INPUT}“.
          </p>
          <ul className="grid gap-2 text-[14px]">
            {DEMO_ACCOUNTS.map((a) => (
              <li key={a.key}>
                <strong>{a.login}</strong> ({a.memberRole.toLowerCase()}) – {a.description}
              </li>
            ))}
          </ul>
        </section>

        <section className="card">
          <h2 className="card-title">Co je plně funkční</h2>
          <ul className="list-disc space-y-1 pl-5 text-[14px]">
            {WORKS.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </section>

        <section className="card">
          <h2 className="card-title">Co je simulované nebo zatím chybí</h2>
          <ul className="list-disc space-y-1 pl-5 text-[14px]">
            {SIMULATED.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </section>

        <section className="card">
          <h2 className="card-title">Ukázka za pět minut</h2>
          <ol className="list-decimal space-y-1 pl-5 text-[14px]">
            {STEPS.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ol>
        </section>

        {user && (
          <section className="card">
            <h2 className="card-title">Vrátit demo do výchozího stavu</h2>
            <p className="mb-3 text-[13px] text-text-sec">
              Smaže všechno, co se v demo sboru SDH Lhota pod Lesem a u ostatních ukázkových sborů změnilo nebo přidalo, a nahraje
              výchozí sadu znovu – s termíny počítanými od dneška a demo účty pro všechny role. Vlastní sbory zůstanou beze změny.
            </p>
            <RegenerateDemo />
          </section>
        )}

        <Link href={user ? "/" : "/auth/sign-in"} className="btn-primary text-center">
          {user ? "Zpět do aplikace" : "Na přihlášení"}
        </Link>
      </div>
    </main>
  );
}
