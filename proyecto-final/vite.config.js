import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
  plugins: [react()],
  css: {
    preprocessorOptions: {
      scss: {
        // Tokens y mixins disponibles en todos los .module.scss sin importarlos
        loadPaths: [path.resolve(import.meta.dirname, "src/styles")],
        additionalData: '@use "tokens" as *;\n',
      },
    },
  },
});
