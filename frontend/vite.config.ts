import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({ mode }) => {
  const backendUrl = loadEnv(mode, ".", "").VITE_BACKEND_URL || "http://127.0.0.1:8000";

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: { "@": new URL("./src", import.meta.url).pathname },
    },
    server: {
      port: 5274,
      host: "0.0.0.0",
      strictPort: true,
      proxy: {
        "/api": { target: backendUrl, changeOrigin: true },
      },
    },
  };
});
