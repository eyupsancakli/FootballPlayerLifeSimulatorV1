import {prepareInstall} from "./Install.tsx";
import { parsePublic } from "./sitePaths.ts";
import { setLanguage } from "./language.ts";
import { Site } from "./Site.tsx";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { lazy, Suspense } from "react";
import { SessionGate } from "./SignIn.tsx";
import { tx } from "./language.ts";
import { loadIdentity } from "./identity33.ts";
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
      <Site support="admin" />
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
