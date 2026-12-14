import type { Light } from "@/lib/sdh";

export function Semafor({ light }: { light: Light }) {
  return <span className={`semafor semafor-${light}`} />;
}

export function Tag({ light, children }: { light: Light | "info"; children: React.ReactNode }) {
  return <span className={`tag tag-${light}`}>{children}</span>;
}

/** Rozbalovací formulář „+ Přidat …“ (bez JavaScriptu). */
export function AddForm({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <details className="card group">
      <summary className="btn-primary cursor-pointer list-none group-open:mb-4">{label}</summary>
      {children}
    </details>
  );
}

/** Fotky z privátního úložiště (presigned URL, platí 10 minut). */
export function PhotoGrid({ urls, children }: { urls: string[]; children?: React.ReactNode }) {
  return (
    <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
      {urls.map((url, i) => (
        <a key={url} href={url} target="_blank" rel="noreferrer" className="photo-thumb">
          {/* eslint-disable-next-line @next/next/no-img-element -- privátní presigned URL, bez optimalizace */}
          <img src={url} alt={`Fotka ${i + 1}`} className="h-full w-full object-cover" />
        </a>
      ))}
      {children}
    </div>
  );
}
