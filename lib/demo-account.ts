/**
 * Demo účty pro zájemce: jeden na každou funkci ve sboru, heslo vždy „demo“.
 * Neon Auth chce e-mail a heslo aspoň 8 znaků, proto server (app/api/auth/[...path]/route.ts)
 * přeloží demo jméno + „demo“ na skutečný účet s heslem z env `DEMO_PASSWORD` (v kódu není)
 * a účet při prvním přihlášení sám založí. Člen demo sboru se k účtu připojí v lib/demo-data.ts.
 * Čisté funkce bez DB (testy v tests/demo-account.test.ts).
 */
export const DEMO_PASSWORD_INPUT = "demo";

export type DemoAccount = {
  key: "velitel" | "hospodar" | "hasic";
  /** Jméno, které se píše do přihlášení (a je na tlačítku „Vyzkoušet jako …“). */
  login: string;
  email: string;
  /** Člen demo sboru, ke kterému se účet připojí (lib/demo-data.ts). */
  memberName: string;
  memberRole: string;
  cardNumber: string;
  /** Kam po přihlášení jedním klikem. */
  home: string;
  /** Jedna věta na přihlašovací stránce. */
  description: string;
};

export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    key: "velitel",
    login: "velitel Jaroslav",
    email: "demo-velitel@example.com",
    memberName: "Jaroslav Ukázka",
    memberRole: "Velitel",
    cardNumber: "SDH-1101",
    home: "/",
    description: "Vede sbor: nástěnka se svoláním, úkoly vedení v Mentoru a semafor techniky.",
  },
  {
    key: "hospodar",
    login: "hospodář Pavel",
    email: "demo-hospodar@example.com",
    memberName: "Pavel Vzorový",
    memberRole: "Hospodář",
    cardNumber: "SDH-1102",
    home: "/pokladna",
    description: "Hlídá peníze a vybavení: pokladna, technika s termíny STK a mezisborový bazar.",
  },
  {
    key: "hasic",
    login: "hasič Petr",
    email: "demo-hasic@example.com",
    memberName: "Petr Proudnice",
    memberRole: "Člen",
    cardNumber: "SDH-1106",
    home: "/prukazka",
    description: "Řadový člen: digitální průkazka s QR kódem, brigády na nástěnce a pozvánky od jiných sborů.",
  },
];

/** Starší sdílené jméno „demo“ vede na velitele. */
const ALIASES: Record<string, DemoAccount["key"]> = { demo: "velitel" };

/** Malá písmena, bez diakritiky a nadbytečných mezer („Hospodář  Pavel“ → „hospodar pavel“). */
export function normalizeLogin(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ");
}

/** Demo účet podle napsaného jména; jinak null. */
export function findDemoAccount(login: string): DemoAccount | null {
  const name = normalizeLogin(login);
  const key = ALIASES[name];
  return DEMO_ACCOUNTS.find((a) => a.key === key || normalizeLogin(a.login) === name) ?? null;
}

export function demoAccountByEmail(email: string): DemoAccount | null {
  const address = email.trim().toLowerCase();
  return DEMO_ACCOUNTS.find((a) => a.email === address) ?? null;
}

export function isDemoEmail(email: string) {
  return demoAccountByEmail(email) !== null;
}

/**
 * Demo jméno + „demo“ → e-mail demo účtu a `demoPassword`; bez `demoPassword` nebo jinak beze změny.
 * `account` je vyplněný jen u demo přihlášení.
 */
export function resolveDemoLogin(email: string, password: string, demoPassword: string | undefined) {
  const account = findDemoAccount(email);
  if (demoPassword && account && password === DEMO_PASSWORD_INPUT) {
    return { email: account.email, password: demoPassword, account };
  }
  return { email, password, account: null };
}
