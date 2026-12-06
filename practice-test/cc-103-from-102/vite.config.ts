import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

/** Live project Pages URL is https://hdduong.github.io/ms-ai-103/cc-103-from-102/ */
const pagesBase = "/ms-ai-103/cc-103-from-102/";

export default defineConfig(({ command }) => ({
  plugins: [react()],
  // `vite` and `vite preview` use command "serve". Production `vite build` uses the Pages subpath.
  base: command === "serve" ? "/" : pagesBase,
  server: {
    port: 5174,
    strictPort: true,
  },
}));
