// Created: 2026-07-02 15:42:12
// Design Ref: docs/02-design/features/bulyungdaeeung.design.md #10.3 (VITE_API_URL)
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      // Local dev: forward /api to the FastAPI server so no CORS setup is needed.
      "/api": {
        target: "http://localhost:8000",
        changeOrigin: true,
      },
    },
  },
});
