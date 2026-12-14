import assert from "node:assert/strict";
import { test } from "node:test";
import {
  equipmentStatus,
  feesStatus,
  formatKc,
  mentorAnswers,
  newSborCode,
  normalizeCode,
  taskStatus,
  validityStatus,
} from "../lib/sdh.ts";

const today = "2026-12-14";

test("semafor techniky podle termínu STK/revize", () => {
  assert.equal(equipmentStatus("2026-12-01", today).label, "Nutná akce!");
  assert.equal(equipmentStatus("2027-01-20", today).light, "warn");
  assert.equal(equipmentStatus("2027-02-12", today).light, "warn"); // přesně 60 dní
  assert.equal(equipmentStatus("2027-06-01", today).label, "V pořádku");
  assert.equal(equipmentStatus(null, today).light, "ok");
});

test("stav úkolu Mentoru", () => {
  assert.equal(taskStatus("2026-12-19", false, today).label, "Urgentní");
  assert.equal(taskStatus("2026-12-10", false, today).label, "Po termínu");
  assert.equal(taskStatus("2027-01-10", false, today).label, "Brzy");
  assert.equal(taskStatus("2027-03-01", false, today).label, "V pořádku");
  assert.equal(taskStatus("2026-12-19", true, today).label, "Splněno");
});

test("platnosti na průkazce", () => {
  assert.equal(validityStatus("2027-03-31", today).label, "Platné do 3/2027");
  assert.equal(validityStatus("2027-01-03", today).label, "Expiruje za 20 dní");
  assert.equal(validityStatus("2026-01-01", today).light, "danger");
  assert.equal(validityStatus(null, today).label, "Nezadáno");
  assert.equal(feesStatus(2026, today).label, "Zaplaceno");
  assert.equal(feesStatus(2025, today).label, "Nezaplaceno");
});

test("kód sboru a částky", () => {
  const code = newSborCode();
  assert.match(code, /^[A-HJ-NP-Z2-9]{6}$/);
  assert.equal(normalizeCode(" abc-123 "), "ABC123");
  assert.equal(formatKc(12400, true), "+ 12 400 Kč");
  assert.equal(formatKc(-2100, true), "- 2 100 Kč");
});

test("odpovědi Mentoru jen ze známých polí", () => {
  const answers = mentorAnswers("pojisteni", (k) => ({ pojistovna: " Ukázková ", hack: "x" })[k]);
  assert.equal(answers.pojistovna, "Ukázková");
  assert.equal(answers.smlouva, "");
  assert.equal("hack" in answers, false);
});
