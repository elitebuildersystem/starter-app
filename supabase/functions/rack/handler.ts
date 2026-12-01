// Elite Builders (added by rack init). The server route the Apps menu calls.
// It lists the apps this person's plan includes, opens one for them, and files a Help ticket.
// It runs as a Supabase Edge Function, so your secret key stays on the server.
//
// Set these once (names in .env.example beside this file):
//   supabase secrets set RACK_SECRET_KEY=<your rk_test_ key>
//   supabase secrets set RACK_PAGE_ORIGINS=<your app's address, for example https://my-app.lovable.app>
import {
  createRackRoutes,
  createRackServer,
  type RackRoutesUser,
  type RackServer,
} from "npm:@elitebuilders/server@^0.1.0";

type Env = Record<string, string | undefined>;
type Routes = (req: Request) => Promise<Response>;

/** The plan everyone has, until you set app_metadata.rack_plan on a person (only a server can). */
const DEFAULT_PLAN = "everyone";

/** Who is signed in: Supabase answers for the access token the page sent. */
async function signedIn(req: Request, env: Env, doFetch: typeof fetch): Promise<RackRoutesUser | null> {
  const auth = req.headers.get("authorization") ?? "";
  if (!/^Bearer\s+\S+$/i.test(auth) || !env.SUPABASE_URL) return null;
  const r = await doFetch(`${env.SUPABASE_URL}/auth/v1/user`, {
    headers: { authorization: auth, apikey: env.SUPABASE_ANON_KEY ?? "" },
  });
  if (!r.ok) return null;
  const u = (await r.json()) as { id?: string; email?: string; app_metadata?: Record<string, unknown> };
  if (!u.id) return null;
  const plan = typeof u.app_metadata?.rack_plan === "string" ? u.app_metadata.rack_plan : (env.RACK_DEFAULT_PLAN ?? DEFAULT_PLAN);
  return { id: u.id, plan, email: u.email ?? null };
}

function problem(status: number, code: string, message: string): Response {
  return new Response(JSON.stringify({ error: { code, message, retryable: status >= 500 } }), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });
}

export function createHandler(env: Env, doFetch: typeof fetch = fetch): Routes {
  const pages = (env.RACK_PAGE_ORIGINS ?? "")
    .split(",")
    .map((o) => o.trim().replace(/\/+$/, ""))
    .filter(Boolean);
  const pageOf = (req: Request) => {
    const o = req.headers.get("origin");
    return o && pages.includes(o) ? o : (pages[0] ?? new URL(req.url).origin);
  };
  let rack: RackServer | null = null;
  const byBase = new Map<string, Routes>();

  return async (req) => {
    const origin = req.headers.get("origin");
    const cors: Record<string, string> = { vary: "Origin" };
    if (origin && pages.includes(origin)) {
      cors["access-control-allow-origin"] = origin;
      cors["access-control-allow-headers"] = "authorization, content-type";
      cors["access-control-allow-methods"] = "GET, POST, OPTIONS";
    }
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });

    const withCors = (answer: Response) => {
      const headers = new Headers(answer.headers);
      for (const [k, v] of Object.entries(cors)) headers.set(k, v);
      return new Response(answer.body, { status: answer.status, headers });
    };

    let server: RackServer;
    try {
      server = rack ??= createRackServer({ secretKey: env.RACK_SECRET_KEY, apiOrigin: env.RACK_API_ORIGIN, fetch: (r) => doFetch(r) });
    } catch {
      return withCors(problem(503, "not_configured", "set RACK_SECRET_KEY for this function"));
    }
    // Supabase serves the function under /rack (or /functions/v1/rack): route from there.
    const path = new URL(req.url).pathname;
    const at = path.indexOf("/rack/");
    const base = at >= 0 ? path.slice(0, at + 5) : "/rack";
    let routes = byBase.get(base);
    if (!routes) {
      routes = createRackRoutes({ rack: server, basePath: base, origin: pageOf, getUser: (r) => signedIn(r, env, doFetch) });
      byBase.set(base, routes);
    }
    return withCors(await routes(req));
  };
}
