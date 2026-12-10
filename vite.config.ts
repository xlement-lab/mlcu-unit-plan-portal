import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig(({ command, isPreview }) => ({
  // GitHub Pages serves the site from /<repository>/. Change this if the repository is renamed.
  base: command === "build" || isPreview ? "/mlcu-unit-plan-portal/" : "/",
  plugins: [react()],
}));
