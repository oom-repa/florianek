import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { currentUser } from "./auth";
import { db } from "./db";
import { ensureDemoMembership } from "./demo-data";
import { members, sbory } from "./schema";

// Každý uživatel patří do jednoho sboru (members.user_id). Interní data sboru smí číst a měnit
// jen jeho členové: každá stránka a server action si sbor bere odsud, nikdy z formuláře.

export async function currentMember() {
  const user = await currentUser();
  if (!user) return null;
  const find = () =>
    db()
      .select({ member: members, sbor: sbory })
      .from(members)
      .innerJoin(sbory, eq(sbory.id, members.sborId))
      .where(eq(members.userId, user.id));
  let [row] = await find();
  // Demo účet bez sboru (první přihlášení nebo po přegenerování dat) → člen demo sboru.
  if (!row && (await ensureDemoMembership(user))) [row] = await find();
  return row ? { user, ...row } : { user, member: null, sbor: null };
}

/** Pro stránky: nepřihlášený → přihlášení, bez sboru → /vitejte. */
export async function pageMember() {
  const ctx = await currentMember();
  if (!ctx) redirect("/auth/sign-in");
  if (!ctx.member || !ctx.sbor) redirect("/vitejte");
  return { user: ctx.user, member: ctx.member, sbor: ctx.sbor };
}

/** Pro server actions: přihlášený člen sboru, jinak chyba. */
export async function requireMember() {
  const ctx = await currentMember();
  if (!ctx?.member || !ctx.sbor) throw new Error("Nejste členem žádného sboru");
  return { user: ctx.user, member: ctx.member, sbor: ctx.sbor };
}
