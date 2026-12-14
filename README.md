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

`draft: true` keeps a project out of the build, listings and sitemap. A `home:` block (card label, blurb, image) plus
`featured: true` puts the project on the home page.

### Automatic sync from GitHub

`npm run build` first runs `scripts/sync-projects.mjs` (settings in `portfolio.sync.json`), and the deploy workflow runs it
on every push to `main`, every six hours, and on demand (**Actions → Deploy to GitHub Pages → Run workflow**).

| Repository | What appears on the site |
| --- | --- |
| Public, not excluded, has a GitHub description and README | Card on **Work** plus a page at `/projects/<repo>/`, generated from the README and refreshed every run |
| Linked to a committed case study (`repoId` or `sourceUrl`) | Your handcrafted page, never rewritten; live status, release, languages and source link are refreshed |
| Private, not excluded, has a GitHub description | Idea card + short page: name, description, status and "Source code private". No README, languages, releases or link |
| Private, linked to an `approved: true` case study | Your handcrafted page instead of the idea card |
| Private without a description | Nothing |
| Excluded (`exclude` names, `portfolio-exclude` topic, forks, archived) | Nothing |

Renames keep the URL (matched by repo id); repos that are deleted, archived, made private or made public are detected each
run and the site follows. Generated files (`src/content/projects/synced/`, `src/generated/`, `public/sync-manifest.json`,
`.sync/`) are git-ignored. Logs show counts only, never private names, and `--verify` fails the deploy if `dist/` contains an
unpublished private repo name or a token.

**Hide a repo:** add the topic `portfolio-exclude` on GitHub (works for private repos without naming them anywhere public), or add its name to `exclude`.

**Full case study for a private repo:** `PORTFOLIO_SYNC_TOKEN=$(gh auth token) npm run sync:drafts` writes `.sync/inventory.json` and
draft case studies to `.sync/drafts/` (local only). Rewrite one as public-facing text, move it to `src/content/projects/`,
set `approved: true` and `draft: false`, and commit. Committing it is the approval.

**Token (least privilege):** GitHub → Settings → Developer settings → Fine-grained tokens → Generate new token:
resource owner `sai-nikhil-kolasani`; repository access **All repositories**; permissions **Metadata: Read** (automatic) and
**Contents: Read** (README and releases); nothing else; set an expiry and a calendar reminder. Save it as the repository secret
`PORTFOLIO_SYNC_TOKEN` (Settings → Secrets and variables → Actions). Without it the site still builds, with public repos only.

## Links

Edit `src/config.ts`. `LINKEDIN_URL` and `CONTACT_EMAIL` are `null`, so their controls are hidden until set.

## Deploy (GitHub Pages user site)

1. Create a repository named `sai-nikhil-kolasani.github.io` under the `sai-nikhil-kolasani` account and push this folder to `main`.
2. In **Settings → Pages**, set **Source** to **GitHub Actions**.
3. `.github/workflows/deploy.yml` builds and publishes to `https://sai-nikhil-kolasani.github.io/`.
