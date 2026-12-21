import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://raka-portfolio.pages.dev",
  output: "static",
  build: { format: "directory" },
});
