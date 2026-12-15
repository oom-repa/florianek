import { isEmailAllowed } from "@/lib/allowed-emails";
import { auth } from "@/lib/auth";
import { resolveDemoLogin } from "@/lib/demo-account";

type Context = { params: Promise<{ path: string[] }> };

export function GET(request: Request, context: Context) {
  return auth().handler().GET(request, context);
}

export async function POST(request: Request, context: Context) {
  // Registrace jen pro e-maily z env ALLOWED_EMAILS; přihlášení existujících účtů beze změny.
  const { path } = await context.params;
  if (path.join("/").endsWith("sign-up/email")) {
    const body = await request.clone().json().catch(() => ({}));
    if (!isEmailAllowed(String(body.email ?? ""), process.env.ALLOWED_EMAILS)) {
      return Response.json({ message: "Registrace je jen pro pozvané" }, { status: 403 });
    }
  }
  // Přihlášení demo jménem („velitel Jaroslav“ / „demo“) přeložíme na demo účet; jeho heslo je jen v env DEMO_PASSWORD.
  if (path.join("/").endsWith("sign-in/email")) {
    const body = await request.clone().json().catch(() => ({}));
    const login = resolveDemoLogin(String(body.email ?? ""), String(body.password ?? ""), process.env.DEMO_PASSWORD);
    if (login.account) {
      const signIn = () => forward(request, ["sign-in", "email"], { ...body, email: login.email, password: login.password });
      const response = await signIn();
      if (response.ok) return response;
      // Demo účet ještě neexistuje (nová databáze, preview větev) → založit ho a přihlásit.
      const signUp = await forward(request, ["sign-up", "email"], {
        email: login.email,
        password: login.password,
        name: login.account.memberName,
      });
      if (signUp.ok && signUp.headers.get("set-cookie")) return signUp;
      return signIn();
    }
  }
  return auth().handler().POST(request, context);
}

/** Pošle upravený požadavek do Neon Auth se stejnými hlavičkami (origin, cookies) jako původní. */
function forward(request: Request, path: string[], body: Record<string, unknown>) {
  const headers = new Headers(request.headers);
  headers.delete("content-length");
  const url = new URL(request.url);
  url.pathname = url.pathname.replace(/[^/]+\/[^/]+$/, path.join("/"));
  const next = new Request(url, { method: "POST", headers, body: JSON.stringify(body) });
  return auth().handler().POST(next, { params: Promise.resolve({ path }) });
}
