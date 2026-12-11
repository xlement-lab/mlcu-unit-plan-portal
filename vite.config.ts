import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// The site has its own domain (public/CNAME), so it is served from the root.
// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
});
