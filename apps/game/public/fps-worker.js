// Network-only launch. Never persist gated pages, authentication or save data.
self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || request.mode !== "navigate") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || url.pathname !== "/play") return;
  event.respondWith(
    fetch(request).catch(
      () =>
        new Response(
          `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>FPS27 · Offline</title>
    <body style="background:#091419;color:white;font:18px/1.5 system-ui;padding:15vh 6vw;text-align:center">
    <main><strong style="color:#c0fc35">FPS27 / TEST</strong><h1>You're offline</h1>
    <p>Reconnect to open the game and check your cloud backups.</p>
    <a style="display:inline-block;background:#c0fc35;color:#091419;padding:14px 30px;border-radius:8px;font-weight:bold" href="/play">Try again</a></main></body></html>`,
          {
            status: 503,
            headers: {
              "Content-Type": "text/html; charset=utf-8",
              "Cache-Control": "no-store",
              "Content-Security-Policy":
                "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'",
            },
          },
        ),
    ),
  );
});
