# Sai Nikhil Kolasani | AI & DevOps Engineer: portfolio

Personal portfolio built with [Astro](https://astro.build) and Tailwind/daisyUI, starting from the open-source
[Astrofy](https://github.com/manuelernestog/astrofy) template (MIT, see [LICENSE](LICENSE)).

## Develop

```bash
npm install
npm run dev       # http://localhost:4321/
npm run build     # production build into dist/
npm run preview   # serve dist/ locally
```

## Add a project

Create `src/content/projects/<slug>.md` using the front matter in `src/content/config.ts`
(`category`, `summary`, `order`, `featured`, `demoUrl`, `sourceUrl`, ...). Add a `Local-first AI` project once it has a
working demo, set `demoUrl`, and set `featured: true` to show it on the home page. Set `sourceUrl` only for public
repositories.

`draft: true` keeps a project out of the build, listings and sitemap.

## Links

Edit `src/config.ts`. `LINKEDIN_URL` and `CONTACT_EMAIL` are `null`, so their controls are hidden until set.

## Deploy (GitHub Pages user site)

1. Create a repository named `sai-nikhil-kolasani.github.io` under the `sai-nikhil-kolasani` account and push this folder to `main`.
2. In **Settings → Pages**, set **Source** to **GitHub Actions**.
3. `.github/workflows/deploy.yml` builds and publishes to `https://sai-nikhil-kolasani.github.io/`.
