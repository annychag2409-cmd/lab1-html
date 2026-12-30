import { resolve } from "node:path";
import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite";

const proxy = {
  "/api": {
    target: "http://127.0.0.1:3007",
    rewrite: (path) => path.replace(/^\/api/, "")
  }
};

export default defineConfig({
  plugins: [vue()],
  server: { proxy, port: 5177, strictPort: true },
  preview: { proxy, port: 4177, strictPort: true },
  build: {
    rolldownOptions: {
      input: ["index", "catalog", "detail", "collection", "checkout"].map((page) =>
        resolve(import.meta.dirname, `${page}.html`)
      )
    }
  }
});
