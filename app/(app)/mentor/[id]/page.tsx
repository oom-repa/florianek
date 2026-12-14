import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { submitTask } from "@/app/actions";
import { Tag } from "@/components/ui";
import { db } from "@/lib/db";
import { pageMember } from "@/lib/membership";
import { tasks } from "@/lib/schema";
import { MENTOR_FORMS, relativeDue, taskStatus, todayPrague, type MentorKind } from "@/lib/sdh";

export default async function MentorTaskPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ odeslano?: string }>;
}) {
  const { sbor } = await pageMember();
  const { id } = await params;
  const { odeslano } = await searchParams;
  const [task] = await db()
    .select()
    .from(tasks)
    .where(and(eq(tasks.id, id), eq(tasks.sborId, sbor.id)));
  if (!task) notFound();
  const form = MENTOR_FORMS[task.kind as MentorKind];
  const today = todayPrague();
  const status = taskStatus(task.dueDate, Boolean(task.doneAt), today);

  return (
    <>
      <Link href="/mentor" className="back-link">
        ← Zpět na úkoly
      </Link>
      <div className="card">
        <div className="mb-1.5 flex items-start justify-between gap-2">
          <h2 className="text-base font-semibold">{task.title}</h2>
          <Tag light={status.light}>{status.label}</Tag>
        </div>
        <div className="mb-3 flex flex-wrap gap-4 text-xs text-text-hint">
          <span>
            ⏰ Termín: <strong className="text-[#1a1a18]">{relativeDue(task.dueDate, today)}</strong>
          </span>
          <span>
            👤 Zodpovídá: <strong className="text-[#1a1a18]">{task.responsible}</strong>
          </span>
        </div>
        <div className="mb-4 rounded-lg bg-hasic-light p-3 text-[13px] leading-relaxed text-hasic-dark">{task.description}</div>
        {odeslano && <div className="flash">✓ Formulář byl úspěšně odeslán!</div>}
        {task.doneAt && (
          <p className="mb-3 text-xs text-text-sec">
            Splněno {task.doneAt.toLocaleDateString("cs-CZ", { timeZone: "Europe/Prague" })} ({task.doneBy}). Odpovědi lze upravit a odeslat znovu.
          </p>
        )}
        <form action={submitTask.bind(null, task.id)}>
          {form.fields.map((f) => (
            <label key={f.key} className="field">
              <span>{f.label}</span>
              {f.textarea ? (
                <textarea name={f.key} placeholder={f.placeholder} defaultValue={task.answers?.[f.key] ?? ""} className="input" />
              ) : (
                <input name={f.key} placeholder={f.placeholder} defaultValue={task.answers?.[f.key] ?? ""} className="input" />
              )}
            </label>
          ))}
          <div className="flex flex-wrap gap-2.5">
            <button className="btn-primary">Odeslat / Potvrdit splnění</button>
            <Link href="/mentor" className="btn-ghost">
              Zpět
            </Link>
          </div>
        </form>
      </div>
    </>
  );
}
