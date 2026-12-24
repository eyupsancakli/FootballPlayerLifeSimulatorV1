import { prepareInstall } from "./Install.tsx";
import { parsePublic } from "./sitePaths.ts";
import { setLanguage } from "./language.ts";
import { Site } from "./Site.tsx";
import { api } from "./feedbackApi.ts";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { lazy, Suspense } from "react";
import { SessionGate } from "./SignIn.tsx";
import { tx } from "./language.ts";
import { loadIdentity } from "./identity33.ts";
const Review = lazy(async () => {
  const allowed = await api("reviewer", {}).then(
    (r) => r.admin === true,
    () => false,
  );
  return {
    default: () =>
      allowed ? <Site support="admin" /> : <a href="/play">FPS 27</a>,
  };
});
const Game = lazy(async () => {
  try {
    await loadIdentity();
  } catch {
    return {
      default: () => (
        <button onClick={() => location.reload()}>
          Club data unavailable · Retry
        </button>
      ),
    };
  }
  return { default: (await import("./App.tsx")).Game };
});
import "./style.css";

prepareInstall();
const path = location.pathname.replace(/\/$/, "");
const route = parsePublic(location.pathname);
if (route) setLanguage(route.lang);
const page = route?.page;
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {path === "/report" ? (
      <Site support="report" />
    ) : path === "/admin-reports" ? (
      <Suspense fallback={null}>
        <Review />
      </Suspense>
    ) : page ? (
      <Site page={page} />
    ) : (
      <SessionGate>
        {(owner, exit) => (
          <Suspense fallback={<p role="status">{tx("Connecting…")}</p>}>
            <Game key={owner} owner={owner} exit={exit} />
          </Suspense>
        )}
      </SessionGate>
    )}
  </StrictMode>,
);
