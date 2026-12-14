"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { confirmPhoto, preparePhotoUpload } from "@/app/actions";

/** Zmenší fotku v prohlížeči (JPEG, max. 1600 px), ať jde rychle nahrát i z mobilu. */
export async function compressPhoto(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob!), "image/jpeg", 0.8));
}

/** Nahraje zmenšenou fotku přímo do úložiště přes presigned URL a vrátí její klíč. */
export async function uploadPhoto(file: File, target: "equipment" | "chronicle" | "listing", id: string) {
  const blob = await compressPhoto(file);
  const { key, url } = await preparePhotoUpload(target, id);
  const res = await fetch(url, { method: "PUT", body: blob, headers: { "Content-Type": "image/jpeg" } });
  if (!res.ok) throw new Error("Nahrání fotky se nepovedlo");
  return key;
}

/** Tlačítko „+ Přidat fotku“ u karty techniky nebo roku kroniky. */
export function AddPhotoButton({ target, id }: { target: "equipment" | "chronicle"; id: string }) {
  const router = useRouter();
  const [status, setStatus] = useState("");

  async function upload(file: File | undefined) {
    if (!file) return;
    try {
      setStatus("Nahrávám…");
      await confirmPhoto(target, id, await uploadPhoto(file, target, id));
      setStatus("");
      router.refresh();
    } catch (e) {
      setStatus(e instanceof Error ? e.message : "Chyba");
    }
  }

  return (
    <label className="flex h-20 cursor-pointer items-center justify-center rounded-lg border-[1.5px] border-dashed border-black/20 text-xs text-text-hint hover:border-hasic hover:text-hasic">
      {status || "+ Přidat fotku"}
      <input type="file" accept="image/*" className="hidden" data-testid="photo-input" onChange={(e) => upload(e.target.files?.[0])} />
    </label>
  );
}
