// Čisté funkce Floriánku (bez DB): stavy semaforů, mentor, formátování. Testy v tests/sdh.test.ts.
// Data jsou řetězce YYYY-MM-DD (tak je vrací Postgres `date`).

export type Light = "ok" | "warn" | "danger";

/** Dnešní datum v Praze jako YYYY-MM-DD. */
export function todayPrague(now = new Date()): string {
  return now.toLocaleDateString("sv-SE", { timeZone: "Europe/Prague" });
}

/** Počet dní od `today` do `date` (záporné = v minulosti). */
export function daysUntil(date: string, today: string): number {
  return Math.round((Date.parse(date) - Date.parse(today)) / 86_400_000);
}

/** Semafor techniky: prošlý termín = Nutná akce!, do 60 dní = Pozor, jinak (i bez termínu) V pořádku. */
export function equipmentStatus(dueDate: string | null, today: string): { light: Light; label: string } {
  if (!dueDate) return { light: "ok", label: "V pořádku" };
  const days = daysUntil(dueDate, today);
  if (days < 0) return { light: "danger", label: "Nutná akce!" };
  if (days <= 60) return { light: "warn", label: "Pozor" };
  return { light: "ok", label: "V pořádku" };
}

/** Stav úkolu Mentoru: splněný, do 7 dní (i po termínu) Urgentní, do 30 dní Brzy, jinak V pořádku. */
export function taskStatus(dueDate: string, done: boolean, today: string): { light: Light; label: string } {
  if (done) return { light: "ok", label: "Splněno" };
  const days = daysUntil(dueDate, today);
  if (days <= 7) return { light: "danger", label: days < 0 ? "Po termínu" : "Urgentní" };
  if (days <= 30) return { light: "warn", label: "Brzy" };
  return { light: "ok", label: "V pořádku" };
}

/** Platnost školení / prohlídky na průkazce. */
export function validityStatus(until: string | null, today: string): { light: Light; label: string } {
  if (!until) return { light: "warn", label: "Nezadáno" };
  const days = daysUntil(until, today);
  if (days < 0) return { light: "danger", label: "Prošlé" };
  if (days <= 30) return { light: "warn", label: `Expiruje za ${days} dní` };
  const [y, m] = until.split("-");
  return { light: "ok", label: `Platné do ${Number(m)}/${y}` };
}

/** Členské příspěvky na aktuální rok. */
export function feesStatus(paidYear: number | null, today: string): { light: Light; label: string } {
  return paidYear !== null && paidYear >= Number(today.slice(0, 4))
    ? { light: "ok", label: "Zaplaceno" }
    : { light: "danger", label: "Nezaplaceno" };
}

/** Termín relativně: „za 5 dní (7. 4. 2026)“, „dnes“, „před 3 dny“. */
export function relativeDue(date: string, today: string): string {
  const days = daysUntil(date, today);
  const when =
    days === 0 ? "dnes" : days === -1 ? "včera" : days > 0 ? `za ${days} ${days === 1 ? "den" : days < 5 ? "dny" : "dní"}` : `před ${-days} dny`;
  return `${when} (${formatDate(date)})`;
}

export function formatDate(date: string): string {
  const [y, m, d] = date.split("-");
  return `${Number(d)}. ${Number(m)}. ${y}`;
}

export function formatKc(amount: number, sign = false): string {
  const text = `${Math.abs(amount).toLocaleString("cs-CZ")} Kč`.replace(/ /g, " ");
  if (!sign) return amount < 0 ? `- ${text}` : text;
  return `${amount < 0 ? "-" : "+"} ${text}`;
}

const MONTHS = ["Led", "Úno", "Bře", "Dub", "Kvě", "Čvn", "Čvc", "Srp", "Zář", "Říj", "Lis", "Pro"];
export function monthShort(date: string): string {
  return MONTHS[Number(date.slice(5, 7)) - 1];
}

/** Iniciály pro avatar člena. */
export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

/** Kód sboru pro připojení: 6 znaků bez snadno zaměnitelných (0/O, 1/I). */
export function newSborCode(random: () => number = Math.random): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from({ length: 6 }, () => alphabet[Math.floor(random() * alphabet.length)]).join("");
}

export function normalizeCode(code: string): string {
  return code.replace(/[\s-]/g, "").toUpperCase();
}

export const ROLES = ["Velitel", "Hospodář", "Tajemník", "Strojník", "Vedoucí mládeže", "Člen"] as const;

export const POST_KINDS = {
  aktualita: "Aktualita",
  svolani: "Svolání",
  brigada: "Brigáda",
  vysledky: "Výsledky",
} as const;

/** Na svolání a brigádu se dá přihlásit („Zúčastnit se“). */
export function hasAttendance(kind: string): boolean {
  return kind === "svolani" || kind === "brigada";
}

export const INVITATION_KINDS = ["Soutěž", "Společenská akce", "Cvičení", "Výjezd", "Jiné"] as const;

// ── Mentor: 5 typů úkolů z prototypu, každý s vlastním formulářem ──
export type MentorField = { key: string; label: string; placeholder: string; textarea?: boolean };
export type MentorKind = "hlaseni" | "valna" | "prispevky" | "zprava" | "pojisteni";

export const MENTOR_FORMS: Record<MentorKind, { title: string; responsible: string; description: string; fields: MentorField[] }> = {
  hlaseni: {
    title: "Hlášení o činnosti sboru — kraj",
    responsible: "Velitel",
    description: "Každoroční hlášení o činnosti SDH podávané na Krajský úřad prostřednictvím OSH.",
    fields: [
      { key: "clenu", label: "Počet členů k 31. 12.", placeholder: "Např. 34" },
      { key: "zen", label: "Z toho žen", placeholder: "Např. 8" },
      { key: "vyjezdu", label: "Počet výjezdů v roce", placeholder: "Např. 14" },
      { key: "cviceni", label: "Počet cvičení", placeholder: "Např. 6" },
      { key: "poznamka", label: "Poznámka / zvláštní události", placeholder: "Popište mimořádné události…", textarea: true },
    ],
  },
  valna: {
    title: "Valná hromada sboru — příprava",
    responsible: "Velitel + Tajemník",
    description: "Výroční valná hromada SDH musí být řádně připravena.",
    fields: [
      { key: "kdy", label: "Datum a místo konání", placeholder: "Např. 12. 2., Zbrojnice" },
      { key: "pozvanych", label: "Počet pozvaných členů", placeholder: "Např. 34" },
      { key: "hospodareni", label: "Zpráva o hospodaření připravena?", placeholder: "Ano / Ne / Částečně" },
      { key: "cinnost", label: "Zpráva o činnosti připravena?", placeholder: "Ano / Ne / Částečně" },
      { key: "program", label: "Poznámky k programu", placeholder: "Body programu, hosté…", textarea: true },
    ],
  },
  prispevky: {
    title: "Odvod členských příspěvků OSH",
    responsible: "Hospodář",
    description: "Každoroční odvod členských příspěvků na účet OSH.",
    fields: [
      { key: "platicich", label: "Počet členů platících příspěvky", placeholder: "Např. 32" },
      { key: "vyse", label: "Výše příspěvku na člena (Kč)", placeholder: "Např. 150" },
      { key: "celkem", label: "Celková vybraná částka (Kč)", placeholder: "Např. 4 800" },
      { key: "datum", label: "Datum platby", placeholder: "Např. 20. 3." },
      { key: "poznamka", label: "Poznámka", placeholder: "Členové, kteří nezaplatili…", textarea: true },
    ],
  },
  zprava: {
    title: "Výroční zpráva sboru",
    responsible: "Tajemník",
    description: "Výroční zpráva shrnuje veškerou činnost sboru za uplynulý rok.",
    fields: [
      { key: "rok", label: "Rok, za který se zpráva zpracovává", placeholder: "Např. 2026" },
      { key: "autor", label: "Autor zprávy", placeholder: "Jméno tajemníka" },
      { key: "rozsah", label: "Počet stran / rozsah", placeholder: "Odhadovaný rozsah" },
      { key: "stav", label: "Stav zpracování", placeholder: "Např. Hotovo / V přípravě" },
      { key: "obsah", label: "Obsah / poznámky", placeholder: "Klíčové části…", textarea: true },
    ],
  },
  pojisteni: {
    title: "Obnovení pojištění techniky",
    responsible: "Hospodář",
    description: "Každoroční obnovení pojistných smluv na veškerou techniku.",
    fields: [
      { key: "pojistovna", label: "Pojišťovna", placeholder: "Např. Ukázková pojišťovna" },
      { key: "smlouva", label: "Číslo smlouvy", placeholder: "" },
      { key: "pojistne", label: "Celkové roční pojistné (Kč)", placeholder: "" },
      { key: "datum", label: "Datum platby pojistného", placeholder: "" },
      { key: "zmeny", label: "Změny oproti minulému roku", placeholder: "Nová technika…", textarea: true },
    ],
  },
};

/** Odpovědi z formuláře úkolu: jen známá pole typu, oříznuté. */
export function mentorAnswers(kind: MentorKind, get: (key: string) => unknown): Record<string, string> {
  return Object.fromEntries(MENTOR_FORMS[kind].fields.map((f) => [f.key, String(get(f.key) ?? "").trim().slice(0, 2000)]));
}
