import QRCode from "qrcode";
import { updateCard } from "@/app/actions";
import { AddForm, Semafor, Tag } from "@/components/ui";
import { pageMember } from "@/lib/membership";
import { feesStatus, todayPrague, validityStatus } from "@/lib/sdh";

// Digitální průkazka přihlášeného člena se skutečným QR kódem (obsah: ID průkazky).
export default async function PrukazkaPage() {
  const { member, sbor } = await pageMember();
  const today = todayPrague();
  const qr = await QRCode.toDataURL(member.cardNumber, { width: 160, margin: 1, color: { dark: "#CC2222" } });
  const rows = [
    { label: `Členské příspěvky ${today.slice(0, 4)}`, status: feesStatus(member.feesPaidYear, today) },
    { label: "Školení BOZP", status: validityStatus(member.bozpUntil, today) },
    { label: "Fyzická způsobilost", status: validityStatus(member.fitnessUntil, today) },
    { label: "Lékařská prohlídka", status: validityStatus(member.medicalUntil, today) },
  ];
  const active = member.status === "aktivni";

  return (
    <>
      <div className="relative mb-4 overflow-hidden rounded-[14px] bg-gradient-to-br from-hasic to-hasic-dark p-[22px] text-white shadow-[0_4px_15px_rgba(204,34,34,0.3)]">
        <div className="absolute -top-8 -right-8 h-36 w-36 rounded-full bg-white/10" />
        <div className="mb-1 text-[22px] font-bold">{member.name}</div>
        <div className="mb-[18px] text-xs text-white/70">Člen sboru · {sbor.name}</div>
        <div className="grid grid-cols-2 gap-2.5">
          {[
            ["Číslo průkazky", member.cardNumber],
            ["Členem od", member.memberSince],
            ["Funkce", member.role],
            ["Zásahů", member.interventions],
          ].map(([label, value]) => (
            <div key={label}>
              <div className="text-[10px] text-white/55">{label}</div>
              <div className="text-sm font-semibold text-zluta">{value}</div>
            </div>
          ))}
        </div>
        <div className="mt-4 inline-block rounded-full border border-white/40 bg-white/20 px-3 py-1 text-[10px] text-zluta sm:absolute sm:right-5 sm:bottom-5 sm:mt-0">
          {active ? "✓ Aktivní člen" : "Dočasně neschopen"}
        </div>
      </div>

      <div className="card">
        <div className="card-title">QR kód průkazky</div>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          {/* eslint-disable-next-line @next/next/no-img-element -- QR je data URL */}
          <img src={qr} alt={`QR kód průkazky ${member.cardNumber}`} width={160} height={160} className="rounded-lg border border-black/10 bg-white p-2" data-testid="qr" />
          <div className="flex-1 text-[13px] leading-relaxed text-text-sec">
            <p className="mb-2.5">QR kód slouží k rychlé identifikaci člena při soutěžích, kontrolách nebo akcích.</p>
            <div className="text-xs text-text-hint">
              ID: <strong className="text-[#1a1a18]">{member.cardNumber}</strong>
            </div>
            <div className="text-xs text-text-hint">
              Sbor: <strong className="text-[#1a1a18]">{sbor.name}</strong>
            </div>
            <div className="text-xs text-text-hint">
              Platnost: <strong className={active ? "text-ok" : "text-warn"}>{active ? "Platná" : "Pozastavená"}</strong>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-title">Přehled členství</div>
        {rows.map((r) => (
          <div key={r.label} className="row">
            <Semafor light={r.status.light} />
            <span className="flex-1 text-[13px]">{r.label}</span>
            <Tag light={r.status.light}>{r.status.label}</Tag>
          </div>
        ))}
      </div>

      <AddForm label="Upravit údaje">
        <form action={updateCard}>
          <div className="grid gap-x-3 sm:grid-cols-2">
            <label className="field">
              <span>Telefon</span>
              <input name="phone" defaultValue={member.phone} className="input" />
            </label>
            <label className="field">
              <span>Počet zásahů</span>
              <input name="interventions" type="number" min={0} defaultValue={member.interventions} className="input" />
            </label>
            <label className="field">
              <span>Příspěvky zaplaceny za rok</span>
              <input name="feesPaidYear" type="number" defaultValue={member.feesPaidYear ?? ""} className="input" />
            </label>
            <label className="field">
              <span>Školení BOZP platné do</span>
              <input name="bozpUntil" type="date" defaultValue={member.bozpUntil ?? ""} className="input" />
            </label>
            <label className="field">
              <span>Fyzická způsobilost do</span>
              <input name="fitnessUntil" type="date" defaultValue={member.fitnessUntil ?? ""} className="input" />
            </label>
            <label className="field">
              <span>Lékařská prohlídka do</span>
              <input name="medicalUntil" type="date" defaultValue={member.medicalUntil ?? ""} className="input" />
            </label>
          </div>
          <button className="btn-primary">Uložit</button>
        </form>
      </AddForm>
    </>
  );
}
