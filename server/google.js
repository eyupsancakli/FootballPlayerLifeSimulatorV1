// Google Identity Services ID tokens. Trust only Google's fixed key endpoint.
const bytes = (s) =>
  Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) =>
    c.charCodeAt(0),
  );
const json = (s) => JSON.parse(new TextDecoder().decode(bytes(s)));
let cache;
async function signingKey(kid) {
  if (!cache || cache.until < Date.now()) {
    const res = await fetch("https://www.googleapis.com/oauth2/v3/certs", {
      redirect: "error",
    });
    if (!res.ok) throw Error("Google key service unavailable");
    const { keys } = await res.json();
    const age = Number(
      res.headers.get("cache-control")?.match(/max-age=(\d+)/)?.[1] ?? 300,
    );
    cache = { keys, until: Date.now() + 1000 * Math.min(age, 3600) };
  }
  return cache.keys.find(
    (k) =>
      k.kid === kid && k.kty === "RSA" && k.alg === "RS256" && k.use === "sig",
  );
}
export async function googleSubject(jwt, clientId, nonce) {
  if (!clientId || !nonce || !jwt || jwt.length > 8192) return;
  const parts = jwt.split(".");
  if (parts.length !== 3 || !parts.every((p) => /^[\w-]+$/.test(p))) return;
  const [head, payload, sig] = parts;
  let header;
  try {
    header = json(head);
  } catch {
    return;
  }
  if (header?.alg !== "RS256" || typeof header.kid !== "string") return;
  const jwk = await signingKey(header.kid);
  if (!jwk) return;
  try {
    const key = await crypto.subtle.importKey(
      "jwk",
      jwk,
      { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
      false,
      ["verify"],
    );
    if (
      !(await crypto.subtle.verify(
        "RSASSA-PKCS1-v1_5",
        key,
        bytes(sig),
        new TextEncoder().encode(head + "." + payload),
      ))
    )
      return;
    const c = json(payload),
      now = Math.floor(Date.now() / 1000);
    if (
      !["https://accounts.google.com", "accounts.google.com"].includes(c.iss) ||
      c.aud !== clientId ||
      (c.azp && c.azp !== clientId) ||
      c.nonce !== nonce ||
      !Number.isInteger(c.exp) ||
      c.exp <= now ||
      !Number.isInteger(c.iat) ||
      c.iat > now + 60 ||
      c.iat < now - 600 ||
      c.email_verified !== true ||
      typeof c.sub !== "string" ||
      !c.sub ||
      c.sub.length > 255
    )
      return;
    return {
      sub: c.sub,
      email: typeof c.email === "string" ? c.email.toLowerCase() : "",
    };
  } catch {
    return;
  }
}
