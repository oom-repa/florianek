"use client";

import { useFormStatus } from "react-dom";
import { regenerateDemo } from "@/app/actions";

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button disabled={pending} className="btn-ghost">
      {pending ? "Generuji…" : "Přegenerovat demo data"}
    </button>
  );
}

/** Tlačítko s potvrzením: smaže demo data a nahraje výchozí sadu (app/actions.ts → lib/demo-data.ts). */
export function RegenerateDemo() {
  return (
    <form
      action={regenerateDemo}
      onSubmit={(event) => {
        if (!window.confirm("Smazat všechny změny v demo datech a nahrát výchozí sadu znovu?")) event.preventDefault();
      }}
    >
      <Submit />
    </form>
  );
}
