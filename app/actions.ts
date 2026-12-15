"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { regenerateDemoData } from "@/lib/demo-data";
import { requireMember } from "@/lib/membership";
import {
  chronicle,
  competitions,
  equipment,
  invitationResponses,
  invitations,
  listingReplies,
  listings,
  members,
  photos,
  postAttendance,
  posts,
  sbory,
  tasks,
  transactions,
} from "@/lib/schema";
import { MENTOR_FORMS, mentorAnswers, newSborCode, normalizeCode, POST_KINDS, type MentorKind } from "@/lib/sdh";
import { photoKey, uploadUrl } from "@/lib/storage";

// Každá akce si sbor bere z přihlášeného člena (requireMember), nikdy z formuláře.

const str = (form: FormData, key: string) => String(form.get(key) ?? "").trim();
const dateOrNull = (form: FormData, key: string) => str(form, key) || null;
const cardNumber = () => `SDH-${String(Math.floor(1000 + Math.random() * 9000))}`;

// ── Registrace do sboru ──

export async function createSbor(form: FormData) {
  const user = await requireUser();
  await db().transaction(async (tx) => {
    const [sbor] = await tx
      .insert(sbory)
      .values({ name: str(form, "sborName"), code: newSborCode(), founderUserId: user.id })
      .returning();
    await tx.insert(members).values({
      sborId: sbor.id,
      userId: user.id,
      name: str(form, "name") || user.name,
      role: "Velitel",
      cardNumber: cardNumber(),
      memberSince: new Date().getFullYear(),
    });
  });
  redirect("/");
}

export async function joinSbor(form: FormData) {
  const user = await requireUser();
  const [sbor] = await db().select().from(sbory).where(eq(sbory.code, normalizeCode(str(form, "code"))));
  if (!sbor) redirect("/vitejte?chyba=kod");
  await db().insert(members).values({
    sborId: sbor.id,
    userId: user.id,
    name: str(form, "name") || user.name,
    role: str(form, "role") || "Člen",
    cardNumber: cardNumber(),
    memberSince: new Date().getFullYear(),
  });
  redirect("/");
}

// ── Interní moduly ──

export async function addMember(form: FormData) {
  const { sbor } = await requireMember();
  await db().insert(members).values({
    sborId: sbor.id,
    name: str(form, "name"),
    role: str(form, "role") || "Člen",
    phone: str(form, "phone"),
    status: str(form, "status") === "neschopen" ? "neschopen" : "aktivni",
    cardNumber: cardNumber(),
    memberSince: new Date().getFullYear(),
  });
  revalidatePath("/clenove");
}

export async function addEquipment(form: FormData) {
  const { sbor } = await requireMember();
  const [row] = await db()
    .insert(equipment)
    .values({
      sborId: sbor.id,
      name: str(form, "name"),
      type: str(form, "type"),
      plate: str(form, "plate"),
      dueDate: dateOrNull(form, "dueDate"),
      note: str(form, "note"),
    })
    .returning({ id: equipment.id });
  redirect(`/technika/${row.id}`);
}

export async function addTransaction(form: FormData) {
  const { sbor } = await requireMember();
  const amount = Math.round(Math.abs(Number(str(form, "amount").replace(/\s/g, "").replace(",", "."))));
  if (!amount) throw new Error("Zadejte částku");
  await db()
    .insert(transactions)
    .values({
      sborId: sbor.id,
      description: str(form, "description"),
      amount: str(form, "type") === "vydaj" ? -amount : amount,
      date: str(form, "date"),
    });
  revalidatePath("/pokladna");
}

export async function submitTask(taskId: string, form: FormData) {
  const { sbor, member } = await requireMember();
  const [task] = await db()
    .select()
    .from(tasks)
    .where(and(eq(tasks.id, taskId), eq(tasks.sborId, sbor.id)));
  if (!task || !(task.kind in MENTOR_FORMS)) throw new Error("Úkol nenalezen");
  await db()
    .update(tasks)
    .set({ answers: mentorAnswers(task.kind as MentorKind, (k) => form.get(k)), doneAt: new Date(), doneBy: member.name })
    .where(eq(tasks.id, task.id));
  redirect(`/mentor/${task.id}?odeslano=1`);
}

// ── Nástěnka, soutěže, kronika ──

export async function addPost(form: FormData) {
  const { sbor, member } = await requireMember();
  const kind = str(form, "kind");
  await db()
    .insert(posts)
    .values({
      sborId: sbor.id,
      kind: kind in POST_KINDS ? (kind as keyof typeof POST_KINDS) : "aktualita",
      title: str(form, "title"),
      text: str(form, "text"),
      author: `${member.role} ${member.name}`,
    });
  revalidatePath("/");
}

export async function toggleAttendance(postId: string) {
  const { sbor, member } = await requireMember();
  const [post] = await db()
    .select({ id: posts.id })
    .from(posts)
    .where(and(eq(posts.id, postId), eq(posts.sborId, sbor.id)));
  if (!post) throw new Error("Příspěvek nenalezen");
  const where = and(eq(postAttendance.postId, post.id), eq(postAttendance.memberId, member.id));
  const removed = await db().delete(postAttendance).where(where).returning();
  if (removed.length === 0) await db().insert(postAttendance).values({ postId: post.id, memberId: member.id });
  revalidatePath("/");
}

export async function addCompetition(form: FormData) {
  const { sbor } = await requireMember();
  await db()
    .insert(competitions)
    .values({
      sborId: sbor.id,
      date: str(form, "date"),
      name: str(form, "name"),
      place: str(form, "place"),
      status: str(form, "status") === "prihlaseni" ? "prihlaseni" : "zvazujeme",
      result: str(form, "result"),
    });
  revalidatePath("/souteze");
}

export async function addChronicle(form: FormData) {
  const { sbor } = await requireMember();
  const year = Number(str(form, "year"));
  const [row] = await db()
    .insert(chronicle)
    .values({ sborId: sbor.id, year, text: str(form, "text") })
    .onConflictDoUpdate({ target: [chronicle.sborId, chronicle.year], set: { text: str(form, "text") } })
    .returning({ id: chronicle.id });
  redirect(`/kronika/${row.id}`);
}

// ── Fotky (Neon Object Storage): prohlížeč je zmenší, nahraje přes presigned URL a pak se potvrdí ──

type PhotoTarget = "equipment" | "chronicle" | "listing";

async function checkTarget(sborId: string, target: PhotoTarget, id: string) {
  if (target === "listing") return;
  const table = target === "equipment" ? equipment : chronicle;
  const [row] = await db()
    .select({ id: table.id })
    .from(table)
    .where(and(eq(table.id, id), eq(table.sborId, sborId)));
  if (!row) throw new Error("Záznam nepatří vašemu sboru");
}

export async function preparePhotoUpload(target: PhotoTarget, id: string) {
  const { sbor } = await requireMember();
  await checkTarget(sbor.id, target, id);
  const key = photoKey(sbor.id, target);
  return { key, url: await uploadUrl(key) };
}

export async function confirmPhoto(target: "equipment" | "chronicle", id: string, key: string) {
  const { sbor } = await requireMember();
  await checkTarget(sbor.id, target, id);
  if (!key.startsWith(`${sbor.id}/${target}/`)) throw new Error("Neplatný klíč fotky");
  await db()
    .insert(photos)
    .values({ sborId: sbor.id, storageKey: key, ...(target === "equipment" ? { equipmentId: id } : { chronicleId: id }) });
  revalidatePath(target === "equipment" ? `/technika/${id}` : `/kronika/${id}`);
}

// ── Externí moduly: pozvánky a bazar (sdílené mezi sbory) ──

export async function createInvitation(form: FormData) {
  const { sbor } = await requireMember();
  const target = str(form, "target");
  await db()
    .insert(invitations)
    .values({
      sborId: sbor.id,
      title: str(form, "title"),
      kind: str(form, "kind"),
      date: str(form, "date"),
      time: str(form, "time"),
      place: str(form, "place"),
      targetSborId: target && target !== "vsem" ? target : null,
      description: str(form, "description"),
      contact: str(form, "contact"),
    });
  redirect("/pozvanky?odeslano=1");
}

export async function respondInvitation(invitationId: string, response: "ucast" | "omluva") {
  const { sbor } = await requireMember();
  await db()
    .insert(invitationResponses)
    .values({ invitationId, sborId: sbor.id, response })
    .onConflictDoUpdate({
      target: [invitationResponses.invitationId, invitationResponses.sborId],
      set: { response, updatedAt: new Date() },
    });
  revalidatePath("/pozvanky");
}

export async function createListing(form: FormData) {
  const { sbor } = await requireMember();
  const key = str(form, "photoKey");
  const [row] = await db()
    .insert(listings)
    .values({
      sborId: sbor.id,
      kind: str(form, "kind") === "hledame" ? "hledame" : "prodej",
      title: str(form, "title"),
      price: str(form, "price"),
      description: str(form, "description"),
      contact: str(form, "contact"),
      photoKey: key.startsWith(`${sbor.id}/listing/`) ? key : null,
    })
    .returning({ id: listings.id });
  return row.id;
}

export async function replyListing(listingId: string, form: FormData) {
  const { sbor, member } = await requireMember();
  const text = str(form, "text");
  if (!text) return;
  await db()
    .insert(listingReplies)
    .values({ listingId, sborId: sbor.id, author: `${sbor.name} (${member.name})`, text });
  revalidatePath(`/bazar/${listingId}`);
}

// ── Průkazka ──

export async function updateCard(form: FormData) {
  const { member } = await requireMember();
  await db()
    .update(members)
    .set({
      phone: str(form, "phone"),
      interventions: Number(str(form, "interventions")) || 0,
      feesPaidYear: Number(str(form, "feesPaidYear")) || null,
      bozpUntil: dateOrNull(form, "bozpUntil"),
      fitnessUntil: dateOrNull(form, "fitnessUntil"),
      medicalUntil: dateOrNull(form, "medicalUntil"),
    })
    .where(eq(members.id, member.id));
  revalidatePath("/prukazka");
}

// ── Demo ──

/** „Přegenerovat demo data“ (stránka O tomto demu): výchozí sada demo sboru a fiktivních sborů znovu. */
export async function regenerateDemo() {
  await requireUser();
  await regenerateDemoData();
  redirect("/?pregenerovano=1");
}
