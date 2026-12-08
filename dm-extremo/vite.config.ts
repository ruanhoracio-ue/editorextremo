import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Porta 8080 e host "::" seguem o padrão dos projetos do Lovable.
export default defineConfig({
  server: { host: "::", port: 8080 },
  plugins: [react(), tailwindcss()],
});
