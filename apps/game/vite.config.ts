import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  // Relative paths let the same build run on any web address and inside the mobile apps.
  build: { cssTarget: "chrome80" },
  base: "./",
});

