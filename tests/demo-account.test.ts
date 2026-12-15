import assert from "node:assert/strict";
import { test } from "node:test";
import { DEMO_ACCOUNTS, findDemoAccount, isDemoEmail, normalizeLogin, resolveDemoLogin } from "../lib/demo-account.ts";

const velitel = DEMO_ACCOUNTS.find((a) => a.key === "velitel")!;
const hospodar = DEMO_ACCOUNTS.find((a) => a.key === "hospodar")!;

test("demo jméno + demo se přeloží na demo účet dané role", () => {
  assert.deepEqual(resolveDemoLogin("velitel Jaroslav", "demo", "tajne"), { email: velitel.email, password: "tajne", account: velitel });
  assert.deepEqual(resolveDemoLogin(" Hospodar  PAVEL ", "demo", "tajne"), { email: hospodar.email, password: "tajne", account: hospodar });
  assert.equal(resolveDemoLogin("hasič Petr", "demo", "tajne").email, "demo-hasic@example.com");
});

test("staré jméno demo vede na velitele", () => {
  assert.equal(resolveDemoLogin("demo", "demo", "tajne").email, velitel.email);
  assert.equal(resolveDemoLogin(" Demo ", "demo", "tajne").email, velitel.email);
});

test("ostatní přihlášení i chybějící heslo demo účtů projdou beze změny", () => {
  assert.deepEqual(resolveDemoLogin("jan@firma.cz", "heslo123", "x"), { email: "jan@firma.cz", password: "heslo123", account: null });
  assert.deepEqual(resolveDemoLogin("velitel Jaroslav", "spatne", "x"), { email: "velitel Jaroslav", password: "spatne", account: null });
  assert.deepEqual(resolveDemoLogin("demo", "demo", undefined), { email: "demo", password: "demo", account: null });
  assert.deepEqual(resolveDemoLogin("demo", "demo", ""), { email: "demo", password: "demo", account: null });
});

test("každá role má vlastní účet, jméno i člena", () => {
  for (const field of ["key", "login", "email", "cardNumber", "memberName"] as const) {
    assert.equal(new Set(DEMO_ACCOUNTS.map((a) => normalizeLogin(a[field]))).size, DEMO_ACCOUNTS.length, field);
  }
  for (const a of DEMO_ACCOUNTS) {
    assert.equal(findDemoAccount(a.login), a);
    assert.equal(isDemoEmail(a.email.toUpperCase()), true);
  }
  assert.equal(findDemoAccount("velitel"), null);
});
