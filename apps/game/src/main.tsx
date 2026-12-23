import { Site, publicPage } from "./Site.tsx";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App.tsx";
import "./style.css";

const page = publicPage(location.pathname);
createRoot(document.getElementById("root")!).render(
  <StrictMode>{page ? <Site page={page} /> : <App />}</StrictMode>,
);
