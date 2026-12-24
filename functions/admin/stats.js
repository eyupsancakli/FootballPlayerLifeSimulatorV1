import { onRequest as career } from "../api/career.js";
import { deployment } from "../../server/environment.js";

// Check the game reviewer session before serving the page, independently of the stats API.
export async function onRequest({ request, env, next }) {
  const url = new URL(request.url);
  const headers = {
    "Cache-Control": "private, no-store",
    "X-Robots-Tag": "noindex, nofollow",
  };
  if (deployment(url, env)?.stage !== "test")
    return new Response(null, { status: 404, headers });
  const auth = await career({
    env,
    request: new Request(url.origin + "/api/career?op=reviewer", {
      method: "POST",
      headers: {
        Origin: url.origin,
        "X-First-XI": "1",
        Cookie: request.headers.get("Cookie") || "",
      },
    }),
  });
  if (!auth.ok || !(await auth.json()).admin)
    return new Response(
      "Owner sign-in required. Sign in at /play and return here.",
      { status: 403, headers },
    );
  return next();
}
