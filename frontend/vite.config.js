import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// For "npm run dev": send /api requests to the Django server
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": "http://localhost:8000",
    },
  },
});
