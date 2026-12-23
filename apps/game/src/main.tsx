import { Site, publicPage } from "./Site.tsx";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App.tsx";
import "./style.css";

const path = location.pathname.replace(/\/$/, "");
const page = publicPage(location.pathname);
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
