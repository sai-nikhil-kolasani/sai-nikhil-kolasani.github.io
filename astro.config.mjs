import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwind from "@astrojs/tailwind";
import fs from 'node:fs';
import path from 'node:path';

// Serves git-ignored files from ./local-preview at /local-preview/ in `astro dev` only,
// so draft-only images never enter the production asset pipeline or dist.
const localPreview = {
  name: 'local-preview',
  apply: 'serve',
  configureServer(server) {
    server.middlewares.use('/local-preview', (req, res, next) => {
      const file = path.join(process.cwd(), 'local-preview', decodeURIComponent((req.url || '').split('?')[0]));
      if (!file.startsWith(path.join(process.cwd(), 'local-preview')) || !fs.existsSync(file) || !fs.statSync(file).isFile()) return next();
      res.setHeader('Content-Type', 'image/png');
      fs.createReadStream(file).pipe(res);
    });
  },
};

// GitHub Pages user site: https://sai-nikhil-kolasani.github.io/ (repo: sai-nikhil-kolasani.github.io, no base path)
export default defineConfig({
  site: 'https://sai-nikhil-kolasani.github.io',
  trailingSlash: 'always',
  integrations: [mdx(), sitemap(), tailwind()],
  vite: { plugins: [localPreview] }
});
