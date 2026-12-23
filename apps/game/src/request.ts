export async function request(
  op: string,
  owner = "",
  slot = 0,
  rev = 0,
  body?: BodyInit,
  label = "",
) {
  const res = await fetch(
    "/api/career?" +
      new URLSearchParams({ op, slot: String(slot), rev: String(rev) }),
    {
      method: "POST",
      credentials: "same-origin",
      cache: "no-store",
      redirect: "error",
      headers: {
        "X-First-XI": "1",
        "X-Player": owner,
        "X-Label": encodeURIComponent(label),
      },
      body,
    },
  );
  if (!res.ok) throw res.status;
  return res;
}
export const GUEST = "guest";
