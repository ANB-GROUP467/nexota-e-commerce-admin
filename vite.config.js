import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite"; // ← this line

export default defineConfig({
  base: "/nexota-e-commerce-admin/",
  plugins: [
    react(),
    tailwindcss(), // ← and this
  ],
});
