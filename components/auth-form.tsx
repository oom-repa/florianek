"use client";

import Link from "next/link";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { DEMO_ACCOUNTS, DEMO_PASSWORD_INPUT, type DemoAccount } from "@/lib/demo-account";

export function AuthForm({ mode }: { mode: "sign-in" | "sign-up" }) {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  function errorText(e: unknown) {
    const message = (e as { message?: string } | null)?.message ?? "";
    return message === "Invalid email or password" ? "Špatný e-mail nebo heslo" : message || "Nepovedlo se";
  }

  // „Vyzkoušet jako …“: přihlásí demo účet role jedním klikem (heslo „demo“ přeloží server).
  async function tryAs(account: DemoAccount) {
    setPending(true);
    setError("");
    try {
      const { error } = await authClient.signIn.email({ email: account.login, password: DEMO_PASSWORD_INPUT });
      if (error) throw error;
      window.location.replace(account.home);
    } catch (e) {
      setError(errorText(e));
      setPending(false);
    }
  }

  // onSubmit místo `action`: React po akci formulář vyprázdní a po špatném hesle by zmizel i e-mail.
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError("");
    const email = String(form.get("email"));
    const password = String(form.get("password"));
    try {
      // @neon/auth při chybě (např. špatné heslo) výjimku vyhazuje, jindy ji vrací v `error`.
      const { error } =
        mode === "sign-up"
          ? await authClient.signUp.email({ email, password, name: String(form.get("name")) })
          : await authClient.signIn.email({ email, password });
      if (error) throw error;
      // Po registraci si uživatel založí sbor nebo se připojí kódem (/vitejte).
      window.location.replace(mode === "sign-up" ? "/vitejte" : "/");
    } catch (e) {
      setError(errorText(e));
      setPending(false);
    }
  }

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-hasic px-4 py-10">
      <div className="mb-6 text-center text-white">
        <div className="text-3xl font-extrabold">🔥 Floriánek</div>
        <div className="mt-1 text-sm font-semibold text-zluta">Aplikace pro sbory dobrovolných hasičů</div>
      </div>
      {mode === "sign-in" && (
        <section aria-labelledby="demo-title" className="card mb-4 w-full max-w-sm">
          <h2 id="demo-title" className="mb-1 text-lg font-bold">
            Vyzkoušet demo
          </h2>
          <p className="mb-3 text-[13px] text-text-sec">
            Jedním klikem, bez registrace. Co demo umí a jak ho předvést:{" "}
            <Link href="/o-demu" className="font-semibold text-hasic underline">
              O tomto demu
            </Link>
          </p>
          <div className="grid gap-2">
            {DEMO_ACCOUNTS.map((account) => (
              <button
                key={account.key}
                type="button"
                disabled={pending}
                onClick={() => tryAs(account)}
                className="rounded-lg border-2 border-hasic/20 px-3 py-2 text-left hover:border-hasic disabled:opacity-60"
              >
                <span className="block font-semibold text-hasic">Vyzkoušet jako {account.login}</span>
                <span className="block text-[13px] text-text-sec">{account.description}</span>
              </button>
            ))}
          </div>
        </section>
      )}
      <form onSubmit={submit} className="card w-full max-w-sm">
        <h1 className="mb-4 text-xl font-bold">{mode === "sign-up" ? "Registrace" : "Přihlášení"}</h1>
        {mode === "sign-up" && (
          <label className="field">
            <span>Jméno a příjmení</span>
            <input name="name" required autoComplete="name" className="input" />
          </label>
        )}
        <label className="field">
          <span>{mode === "sign-up" ? "E-mail" : "E-mail nebo demo jméno"}</span>
          {/* Při přihlášení type="text", aby prošlo i demo jméno (na demo účet ho přeloží server). */}
          <input
            name="email"
            type={mode === "sign-up" ? "email" : "text"}
            inputMode="email"
            autoCapitalize="none"
            autoComplete="email"
            required
            className="input"
          />
        </label>
        <label className="field">
          <span>{mode === "sign-up" ? "Heslo (aspoň 8 znaků)" : "Heslo"}</span>
          <input
            name="password"
            type="password"
            minLength={mode === "sign-up" ? 8 : undefined}
            required
            autoComplete={mode === "sign-up" ? "new-password" : "current-password"}
            className="input"
          />
        </label>
        {mode === "sign-in" && (
          <p className="mb-3 text-sm text-text-hint">Demo jméno, např. „{DEMO_ACCOUNTS[0].login}“, heslo „{DEMO_PASSWORD_INPUT}“.</p>
        )}
        {error && (
          <p className="mb-3 text-sm font-medium text-hasic-dark" role="alert">
            {error}
          </p>
        )}
        <button disabled={pending} className="btn-primary w-full">
          {pending ? "Moment…" : mode === "sign-up" ? "Zaregistrovat" : "Přihlásit"}
        </button>
        <Link href={mode === "sign-up" ? "/auth/sign-in" : "/auth/sign-up"} className="mt-3 block text-center text-sm text-text-sec">
          {mode === "sign-up" ? "Už mám účet – přihlásit" : "Nemám účet – registrace"}
        </Link>
      </form>
    </main>
  );
}
