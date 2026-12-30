import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite";

const proxy = {
  "/api": {
    target: "http://127.0.0.1:3009",
    rewrite: (path) => path.replace(/^\/api/, "")
  }
};

export default defineConfig({
  plugins: [vue()],
  server: {
    proxy,
    port: 5179,
    strictPort: true,
    watch: { ignored: ["**/db.json", "**/report/**"] }
  },
  preview: { proxy, port: 4179, strictPort: true }
});
