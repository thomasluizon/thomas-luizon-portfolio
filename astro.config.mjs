import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import { site } from "./src/data/site.ts";

export default defineConfig({
  site: site.url,
  devToolbar: {
    enabled: false,
  },
  integrations: [sitemap()],
});
