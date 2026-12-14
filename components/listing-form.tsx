"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createListing } from "@/app/actions";
import { uploadPhoto } from "@/components/photo-upload";

/** Nový inzerát: fotka se nejdřív nahraje do úložiště, pak se uloží inzerát s jejím klíčem. */
export function ListingForm({ sborName }: { sborName: string }) {
  const router = useRouter();
  const [status, setStatus] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      const file = form.get("photo") as File | null;
      if (file && file.size > 0) {
        setStatus("Nahrávám fotku…");
        form.set("photoKey", await uploadPhoto(file, "listing", ""));
      }
      form.delete("photo");
      setStatus("Ukládám…");
      const id = await createListing(form);
      router.push(`/bazar/${id}`);
    } catch (e) {
      setStatus(e instanceof Error ? e.message : "Nepovedlo se");
    }
  }

  return (
    <form onSubmit={submit} className="card">
      <div className="card-title">Nový inzerát</div>
      <label className="field">
        <span>Typ inzerátu</span>
        <select name="kind" className="input">
          <option value="prodej">Prodej</option>
          <option value="hledame">Hledáme / koupě</option>
        </select>
      </label>
      <label className="field">
        <span>Název položky</span>
        <input name="title" required placeholder="Např. Motorová stříkačka PS8" className="input" />
      </label>
      <div className="grid gap-x-3 sm:grid-cols-2">
        <label className="field">
          <span>Cena (Kč)</span>
          <input name="price" placeholder="Např. 15 000 nebo dohodou" className="input" />
        </label>
        <label className="field">
          <span>Kontaktní sbor</span>
          <input value={sborName} readOnly className="input bg-papir" />
        </label>
      </div>
      <label className="field">
        <span>Popis stavu a detailů</span>
        <textarea name="description" placeholder="Popište stav, stáří, důvod prodeje…" className="input" />
      </label>
      <label className="field">
        <span>Kontakt (telefon nebo e-mail)</span>
        <input name="contact" placeholder="777 000 000" className="input" />
      </label>
      <label className="field">
        <span>Fotografie</span>
        <input name="photo" type="file" accept="image/*" data-testid="listing-photo-input" className="input" />
      </label>
      {status && <p className="mb-3 text-sm text-text-sec">{status}</p>}
      <div className="flex gap-2.5">
        <button className="btn-primary">Odeslat inzerát</button>
        <Link href="/bazar" className="btn-ghost">
          Zrušit
        </Link>
      </div>
    </form>
  );
}
