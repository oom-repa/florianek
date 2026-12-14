import { boolean, date, integer, jsonb, pgTable, primaryKey, text, timestamp, uuid } from "drizzle-orm/pg-core";
import type { FeedbackKind, FeedbackRating } from "./feedback-format";

// Zrcadlí migrations/*.sql – tabulky se zakládají migracemi, ne Drizzlem.

export const sbory = pgTable("sbory", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  code: text("code").notNull(),
  founderUserId: text("founder_user_id"),
  demoSeeded: boolean("demo_seeded").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const members = pgTable("members", {
  id: uuid("id").primaryKey().defaultRandom(),
  sborId: uuid("sbor_id").notNull(),
  userId: text("user_id"),
  name: text("name").notNull(),
  role: text("role").notNull().default("Člen"),
  phone: text("phone").notNull().default(""),
  status: text("status").$type<"aktivni" | "neschopen">().notNull().default("aktivni"),
  cardNumber: text("card_number").notNull(),
  memberSince: integer("member_since").notNull(),
  interventions: integer("interventions").notNull().default(0),
  feesPaidYear: integer("fees_paid_year"),
  bozpUntil: date("bozp_until"),
  fitnessUntil: date("fitness_until"),
  medicalUntil: date("medical_until"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const equipment = pgTable("equipment", {
  id: uuid("id").primaryKey().defaultRandom(),
  sborId: uuid("sbor_id").notNull(),
  name: text("name").notNull(),
  type: text("type").notNull().default(""),
  plate: text("plate").notNull().default(""),
  dueDate: date("due_date"),
  note: text("note").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const transactions = pgTable("transactions", {
  id: uuid("id").primaryKey().defaultRandom(),
  sborId: uuid("sbor_id").notNull(),
  description: text("description").notNull(),
  amount: integer("amount").notNull(),
  date: date("date").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const tasks = pgTable("tasks", {
  id: uuid("id").primaryKey().defaultRandom(),
  sborId: uuid("sbor_id").notNull(),
  kind: text("kind").notNull(),
  title: text("title").notNull(),
  dueDate: date("due_date").notNull(),
  responsible: text("responsible").notNull(),
  description: text("description").notNull(),
  answers: jsonb("answers").$type<Record<string, string>>(),
  doneAt: timestamp("done_at", { withTimezone: true }),
  doneBy: text("done_by"),
});

export const posts = pgTable("posts", {
  id: uuid("id").primaryKey().defaultRandom(),
  sborId: uuid("sbor_id").notNull(),
  kind: text("kind").$type<"aktualita" | "svolani" | "brigada" | "vysledky">().notNull(),
  title: text("title").notNull(),
  text: text("text").notNull(),
  author: text("author").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const postAttendance = pgTable(
  "post_attendance",
  { postId: uuid("post_id").notNull(), memberId: uuid("member_id").notNull() },
  (t) => [primaryKey({ columns: [t.postId, t.memberId] })],
);

export const competitions = pgTable("competitions", {
  id: uuid("id").primaryKey().defaultRandom(),
  sborId: uuid("sbor_id").notNull(),
  date: date("date").notNull(),
  name: text("name").notNull(),
  place: text("place").notNull().default(""),
  status: text("status").$type<"prihlaseni" | "zvazujeme">().notNull().default("zvazujeme"),
  result: text("result").notNull().default(""),
});

export const chronicle = pgTable("chronicle", {
  id: uuid("id").primaryKey().defaultRandom(),
  sborId: uuid("sbor_id").notNull(),
  year: integer("year").notNull(),
  text: text("text").notNull(),
});

export const photos = pgTable("photos", {
  id: uuid("id").primaryKey().defaultRandom(),
  sborId: uuid("sbor_id").notNull(),
  equipmentId: uuid("equipment_id"),
  chronicleId: uuid("chronicle_id"),
  storageKey: text("storage_key").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const invitations = pgTable("invitations", {
  id: uuid("id").primaryKey().defaultRandom(),
  sborId: uuid("sbor_id").notNull(),
  title: text("title").notNull(),
  kind: text("kind").notNull(),
  date: date("date").notNull(),
  time: text("time").notNull().default(""),
  place: text("place").notNull(),
  targetSborId: uuid("target_sbor_id"),
  description: text("description").notNull().default(""),
  contact: text("contact").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const invitationResponses = pgTable(
  "invitation_responses",
  {
    invitationId: uuid("invitation_id").notNull(),
    sborId: uuid("sbor_id").notNull(),
    response: text("response").$type<"ucast" | "omluva">().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.invitationId, t.sborId] })],
);

export const listings = pgTable("listings", {
  id: uuid("id").primaryKey().defaultRandom(),
  sborId: uuid("sbor_id").notNull(),
  kind: text("kind").$type<"prodej" | "hledame">().notNull(),
  title: text("title").notNull(),
  price: text("price").notNull().default(""),
  description: text("description").notNull().default(""),
  contact: text("contact").notNull().default(""),
  photoKey: text("photo_key"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const listingReplies = pgTable("listing_replies", {
  id: uuid("id").primaryKey().defaultRandom(),
  listingId: uuid("listing_id").notNull(),
  sborId: uuid("sbor_id").notNull(),
  author: text("author").notNull(),
  text: text("text").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// Zpětná vazba (lib/feedback.ts, migrations/002_feedback.sql).
export const feedback = pgTable("feedback", {
  id: uuid("id").primaryKey().defaultRandom(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  kind: text("kind").$type<FeedbackKind>().notNull(),
  question: text("question"),
  rating: text("rating").$type<FeedbackRating>(),
  message: text("message"),
  who: text("who"),
  od: text("od"),
  pageUrl: text("page_url"),
  appVersion: text("app_version"),
  account: text("account"),
  role: text("role"),
  userAgent: text("user_agent"),
  viewport: text("viewport"),
  lastError: text("last_error"),
  githubIssueUrl: text("github_issue_url"),
});
