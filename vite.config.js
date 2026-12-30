import { resolve } from "node:path";
import { defineConfig } from "vite";

const proxy = {
  "/api": {
    target: "http://127.0.0.1:3000",
    rewrite: (path) => path.replace(/^\/api/, "")
  }
};

export default defineConfig({
  server: { proxy, port: 5176, strictPort: true },
  preview: { proxy, port: 4176, strictPort: true },
  build: {
    rolldownOptions: {
      input: ["index", "catalog", "detail", "collection", "checkout"].map((page) =>
        resolve(import.meta.dirname, `${page}.html`)
      )
    }
  }
});
