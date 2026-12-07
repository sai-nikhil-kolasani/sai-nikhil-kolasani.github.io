import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwind from "@astrojs/tailwind";

// GitHub Pages user site: https://nikhil-kolasani.github.io/ (repo: nikhil-kolasani.github.io, no base path)
export default defineConfig({
  site: 'https://nikhil-kolasani.github.io',
  trailingSlash: 'always',
  integrations: [mdx(), sitemap(), tailwind()]
});
