import { parsePublic } from "./sitePaths.ts";
import { setLanguage } from "./language.ts";
import { Site } from "./Site.tsx";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App.tsx";
import "./style.css";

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
      <App />
    )}
  </StrictMode>,
);
