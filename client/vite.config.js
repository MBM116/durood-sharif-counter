import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    // host: '0.0.0.0',      // 👈 listen on all network interfaces (LAN + localhost)
    port: 5173,
    // strictPort: false,     // if 5173 is taken, pick the next free port
    proxy: {
      "/api": {
        target: "http://localhost:4000",
        changeOrigin: true,
      },
    },
  },
  // preview: {
  //   host: '0.0.0.0',      // same for `vite preview` (production build)
  //   port: 4173,
  // },
});
