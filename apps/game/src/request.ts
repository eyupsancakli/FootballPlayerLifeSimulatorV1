class CloudPause extends TypeError {}
const replayable = new Set(["list", "load", "previous"]);
export function temporaryFailure(error: unknown) {
  return (
    error instanceof TypeError ||
    (error instanceof Error &&
      ["TimeoutError", "AbortError"].includes(error.name)) ||
    error === 502 ||
    error === 503 ||
    error === 504
  );
}
export async function request(
  op: string,
  owner = "",
  slot = 0,
  rev = 0,
  body?: BodyInit,
  label = "",
) {
  const url =
    "/api/career?" +
    new URLSearchParams({ op, slot: String(slot), rev: String(rev) });
  // Only read-only calls may be retried. A missing write response can mean a committed save.
  for (let attempt = 0; ; attempt++) {
    try {
      const ms = op === "session" ? 12000 : 45000;
      const res = await fetch(url, {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        redirect: "error",
        signal:
          typeof AbortSignal !== "undefined"
            ? AbortSignal.timeout?.(ms)
            : undefined,
        headers: {
          "X-First-XI": "1",
          "X-Player": owner,
          "X-Label": encodeURIComponent(label),
        },
        body,
      });
      if (!res.ok) {
        void res.body?.cancel().catch(() => {});
        // Respect explicit pauses, without retrying maintenance responses.
        if (res.status === 503 && res.headers.has("Retry-After"))
          throw new CloudPause("Cloud temporarily paused");
        throw res.status;
      }
      return res;
    } catch (error) {
      if (
        error instanceof CloudPause ||
        attempt !== 0 ||
        // A 405 at startup means the static edge rejected the session POST.
        // Never repeat an ambiguous login, upload, or lost session response.
        (!(op === "session" && error === 405 && body == null) &&
          (!replayable.has(op) || !temporaryFailure(error))) ||
        globalThis.navigator?.onLine === false
      )
        throw error;
      await new Promise((resolve) =>
        setTimeout(resolve, 250 + Math.floor(Math.random() * 250)),
      );
    }
  }
}
export const GUEST = "guest";
