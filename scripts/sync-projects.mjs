#!/usr/bin/env node
// Build-time project sync. Runs before `astro build` (npm run build), locally and in the deploy workflow.
//
// 1. Inventories every repo owned by `user` in portfolio.sync.json. With an owner token
//    (PORTFOLIO_SYNC_TOKEN) that includes private repos; without one, public repos only.
// 2. Links committed case studies (src/content/projects/*.md[x]) to repos by `repoId` (survives renames)
//    or `sourceUrl`. Committed files are never modified.
// 3. Public, non-excluded, unlinked repos with a description and README get a generated card + page in
//    src/content/projects/synced/ (git-ignored). Private, non-excluded repos with a description get an
//    idea card + page: name, description, status and "Source code private" only (no README, languages,
//    releases or link). A committed `approved: true` case study replaces the idea card.
// 4. Writes src/generated/repo-meta.json (git-ignored): live status, languages and release info for
//    published entries only, and public/sync-manifest.json (git-ignored) to detect changes next run.
//
// Privacy: excluded private repos (portfolio-exclude topic / exclude list) and private repos without a
// description are never written under src/ or public/ and never named in logs. Private README content and
// code facts are never fetched for the build.
// `--drafts` additionally writes .sync/ (git-ignored, outside the build) with the full inventory and
// draft case studies for unpublished repos, for local review only.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const P = {
  config: path.join(ROOT, 'portfolio.sync.json'),
  projects: path.join(ROOT, 'src/content/projects'),
  synced: path.join(ROOT, 'src/content/projects/synced'),
  meta: path.join(ROOT, 'src/generated/repo-meta.json'),
  manifest: path.join(ROOT, 'public/sync-manifest.json'),
  drafts: path.join(ROOT, '.sync'),
};
const CATEGORIES = [
  ['Local-first AI', /\b(ai|llm|ml|whisper|ollama|gpt|rag|agent|inference|transcri\w*)\b/],
  ['Reliability', /\b(sre|reliability|monitoring|observability|prometheus|grafana|logging)\b/],
  ['DevOps', /\b(devops|ci|cd|cicd|github-actions|docker|kubernetes|k8s|terraform|ansible|helm|bootstrap|homebrew)\b/],
  ['Platform', /\b(platform|infrastructure|infra|cloud|aws|gcp)\b/],
];

// ---------- pure helpers (unit tested) ----------
export const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const titleize = (s) => s.replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
const q = (v) => JSON.stringify(v); // JSON is valid YAML: untrusted repo text cannot inject front matter keys.
const lower = (s) => (s || '').toLowerCase().replace(/\/$/, '');

// Top-level `key: value` scalars of a front matter block (enough for the link fields we read).
export function frontMatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const out = {};
  for (const line of (m?.[1] || '').split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z][\w]*):\s*(.*)$/);
    if (kv && kv[2] !== '') out[kv[1]] = kv[2].trim().replace(/^["']|["']$/g, '');
  }
  return out;
}

export function excludedReason(repo, cfg) {
  if ((cfg.exclude || []).some((n) => lower(n) === lower(repo.name))) return 'excluded by name';
  if ((repo.topics || []).some((t) => (cfg.excludeTopics || []).includes(t))) return 'excluded by topic';
  if (repo.fork && !cfg.includeForks) return 'fork';
  if (repo.archived && !cfg.includeArchived) return 'archived';
  return null;
}

// Repo topics decide first; otherwise the keyword that appears earliest in name/description/languages wins.
export function classify(repo, languages = []) {
  const norm = (x) => ` ${x.toLowerCase().replace(/_/g, '-')} `;
  const byTopic = CATEGORIES.find(([, re]) => (repo.topics || []).some((t) => re.test(norm(t))));
  if (byTopic) return byTopic[0];
  const hay = norm([repo.name, repo.description, ...languages].join(' '));
  let best = ['Automation', Infinity];
  for (const [cat, re] of CATEGORIES) { const i = hay.search(re); if (i >= 0 && i < best[1]) best = [cat, i]; }
  return best[0];
}

export function devStatus(repo, release, now = Date.now()) {
  if (repo.archived) return 'Archived';
  const days = (now - Date.parse(repo.pushed_at)) / 864e5;
  const activity = days <= 90 ? 'Active development' : days <= 365 ? 'Maintained' : 'Inactive';
  return release ? `${activity} · ${release.tag}` : activity;
}

// README → safe Markdown: no raw HTML, images or badges; relative links made absolute; H1 dropped; length capped.
export function sanitizeReadme(md, repo, max = 6000) {
  const h1 = (md.match(/^# (.+)$/m)?.[1] || '').replace(/<[^>]+>|[*`_]/g, '').trim();
  const base = `${repo.html_url}/blob/${repo.default_branch || 'main'}/`;
  let text = md.replace(/\r/g, '').replace(/<!--[\s\S]*?-->/g, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/<[^>\n]+>/g, '').replace(/\[\s*\]\([^)]*\)/g, '')
    .replace(/\]\((?!https?:|#|mailto:)\.?\/?([^)\s]+)\)/g, (_, p) => `](${base}${p})`)
    .replace(/^# .*\n?/, '').replace(/^# /gm, '## ').replace(/[{}]/g, '').replace(/\n{3,}/g, '\n\n').trim();
  const lines = text.split('\n');
  const summary = lines.find((l) => l.trim() && !/^(#|[-*+] |\d+\.|>|\||```)/.test(l.trim()))?.trim() || '';
  const features = [];
  let inFeatures = false;
  for (const l of lines) {
    if (/^#{2,}\s/.test(l)) inFeatures = /feature|capabilit|highlight/i.test(l);
    else if (inFeatures && /^[-*+] /.test(l) && features.length < 3) features.push(l.slice(2).replace(/\*\*|`/g, '').trim());
  }
  let truncated = false;
  if (text.length > max) {
    const cut = text.lastIndexOf('\n## ', max);
    text = text.slice(0, cut > 0 ? cut : max).trim();
    truncated = true;
  }
  return { body: text, summary, features, truncated, h1 };
}

export function generatedPage(repo, d, slug, cfg, status) {
  const readme = sanitizeReadme(d.readme.text, repo, cfg.readmeMaxChars);
  const tags = [...new Set([...(repo.topics || []).filter((t) => !(cfg.excludeTopics || []).includes(t)), ...d.languages.slice(0, 3)])];
  const demo = /^https?:\/\//.test(repo.homepage || '') ? `demoUrl: ${q(repo.homepage)}\n` : '';
  return `---
title: ${q(readme.h1 && slugify(readme.h1) !== slugify(repo.name) ? readme.h1 : titleize(repo.name))}
slug: ${q(slug)}
summary: ${q(repo.description)}
category: ${q(classify(repo, d.languages))}
group: innovation
order: 200
generated: true
status: ${q(status)}
tags: ${q(tags)}
results: ${q(readme.features)}
sourceUrl: ${q(repo.html_url)}
${demo}---

${readme.body}

---

*Generated automatically from the [repository README](${repo.html_url}#readme)${d.readme.sha ? ` (blob ${d.readme.sha.slice(0, 7)})` : ''}${readme.truncated ? ', shortened' : ''} and refreshed every six hours.*
`;
}

export function ideaPage(repo, slug, cfg, status) {
  const tags = (repo.topics || []).filter((t) => !(cfg.excludeTopics || []).includes(t));
  return `---
title: ${q(titleize(repo.name))}
slug: ${q(slug)}
summary: ${q(repo.description)}
category: ${q(classify({ ...repo, topics: tags }))}
group: innovation
order: 300
generated: true
status: ${q(status)}
tags: ${q(tags)}
---

The source code for this project is private.
`;
}

export function draftPage(repo, d, cfg) {
  const readme = d?.readme ? sanitizeReadme(d.readme.text, repo, cfg.readmeMaxChars) : { summary: '', body: '' };
  return `---
title: ${q(titleize(repo.name))}
summary: ${q(repo.description || readme.summary || 'TODO: one-sentence public summary.')}
category: ${q(classify(repo, d?.languages || []))}
group: innovation
order: 100
repoId: ${repo.id}
draft: true
approved: false
tags: ${q(d?.languages?.slice(0, 3) || [])}
---

{/* LOCAL DRAFT for ${repo.private ? 'a PRIVATE' : 'a public'} repo. Rewrite everything below as public-facing text.
    To publish: move this file to src/content/projects/, set approved: true and draft: false, commit. */}

## The problem

TODO

## What I built

TODO

## How I verified it

TODO

{/* README excerpt for reference only. Delete before approving:

${readme.body.replace(/\*\//g, '* /')}
*/}
`;
}

// Links committed case studies to repos and picks generation candidates.
export function link(repos, files, cfg, complete) {
  const byId = new Map(repos.map((r) => [r.id, r]));
  const byUrl = new Map(repos.map((r) => [lower(r.html_url), r]));
  const prefix = lower(`https://github.com/${cfg.user}/`);
  const curated = [], events = [], errors = [], owner = new Map();
  for (const { file, text } of files) {
    const fm = frontMatter(text);
    const slug = fm.slug || file.replace(/\.mdx?$/, '');
    const id = fm.repoId ? Number(fm.repoId) : null;
    const src = lower(fm.sourceUrl);
    if (!id && !src.startsWith(prefix)) { curated.push({ file, slug, fm, repo: null }); continue; }
    if (id && fm.approved !== 'true' && fm.draft !== 'true') errors.push(`${file}: links a repository by repoId but is not \`approved: true\`.`);
    const repo = id ? byId.get(id) : byUrl.get(src);
    if (repo) {
      if (owner.has(repo.id)) errors.push(`${file}: same repository as ${owner.get(repo.id)} (duplicate).`);
      owner.set(repo.id, file);
      if (repo.private && fm.sourceUrl) events.push(`${file}: repository is private; source link hidden ("Source code private").`);
      else if (!repo.private && src && src !== lower(repo.html_url)) events.push(`${file}: repository renamed to ${repo.name}; source link follows the new name.`);
      if (repo.archived) events.push(`${file}: repository is archived.`);
    } else if (id) {
      events.push(complete ? `${file}: repository ${id} no longer exists or the token lost access; source link hidden.` : `${file}: linked repository is not visible without an owner token.`);
    } else {
      events.push(`${file}: sourceUrl is not a public repository of ${cfg.user} (renamed, deleted or private?). Add \`repoId\` to survive renames.`);
    }
    curated.push({ file, slug, fm, repo: repo || null, missing: !repo && id && complete });
  }
  const candidates = repos.filter((r) => !owner.has(r.id) && !excludedReason(r, cfg)).sort((a, b) => a.name.localeCompare(b.name));
  const stats = {
    total: repos.length, public: repos.filter((r) => !r.private).length, private: repos.filter((r) => r.private).length,
    linked: owner.size, excluded: repos.filter((r) => !owner.has(r.id) && excludedReason(r, cfg)).length,
    privateUnpublished: repos.filter((r) => r.private && !owner.has(r.id) && (excludedReason(r, cfg) || !r.description)).length,
  };
  return { curated, candidates, events, errors, stats, all: byId };
}

// Turns the link result + fetched details into files to write. Pure.
export function build(linked, details, previous, cfg, now = Date.now()) {
  const { curated, candidates } = linked;
  const events = [], meta = {}, generated = [], manifest = [];
  const metaFor = (repo, d) => {
    const pub = !repo.private;
    const release = d?.release ? { tag: d.release.tag, date: d.release.date, url: pub ? d.release.url : null } : null;
    return { visibility: pub ? 'public' : 'private', archived: !!repo.archived, url: pub ? repo.html_url : null, status: devStatus(repo, release, now), pushedAt: repo.pushed_at, languages: d?.languages?.slice(0, 5) || [], release };
  };
  // Private repos without a committed case study publish only the idea: name, description, status. No code facts.
  const ideaMeta = (repo) => ({ visibility: 'private', archived: !!repo.archived, url: null, status: devStatus(repo, null, now), pushedAt: repo.pushed_at, languages: [], release: null });
  for (const c of curated) {
    if (c.repo) meta[c.slug] = metaFor(c.repo, details.get(c.repo.id));
    else if (c.missing) meta[c.slug] = { visibility: 'missing' };
  }
  const taken = new Set(curated.map((c) => c.slug));
  const prevById = new Map(previous.map((e) => [e.repoId, e]));
  for (const repo of candidates) {
    const d = details.get(repo.id);
    const who = repo.private ? 'a private repository' : repo.name; // never name an unpublished private repo
    if (repo.private ? !repo.description : !repo.description || !d?.readme) { events.push(`${who}: not published, needs a GitHub description${repo.private ? '' : ' and a README'}.`); continue; }
    let slug = prevById.get(repo.id)?.slug || slugify(repo.name);
    if (curated.some((c) => c.slug === slug)) { events.push(`${who}: not published, its slug belongs to a committed case study. Link it with repoId or exclude it.`); continue; }
    for (let i = 2; taken.has(slug); i++) slug = `${slugify(repo.name)}-${i}`;
    taken.add(slug);
    const m = repo.private ? ideaMeta(repo) : metaFor(repo, d);
    meta[slug] = m;
    generated.push({ file: `${slug}.md`, text: repo.private ? ideaPage(repo, slug, cfg, m.status) : generatedPage(repo, d, slug, cfg, m.status) });
    manifest.push({ slug, repoId: repo.id, name: repo.name, private: !!repo.private });
    const prev = prevById.get(repo.id);
    if (!prev) events.push(`${slug}: new ${repo.private ? 'private project idea' : 'project'} published from ${repo.name}.`);
    else {
      if (prev.name !== repo.name) events.push(`${slug}: repository renamed ${prev.name} → ${repo.name}; URL kept.`);
      if (!!prev.private !== !!repo.private) events.push(`${slug}: repository is now ${repo.private ? 'private; showing the idea only, source link removed' : 'public; README page and source link added'}.`);
    }
  }
  const now_ = new Set(manifest.map((e) => e.repoId));
  for (const p of previous.filter((e) => !now_.has(e.repoId))) {
    const r = linked.all?.get(p.repoId);
    const why = !r ? 'repository deleted or no longer visible' : excludedReason(r, cfg) || (linked.curated.some((c) => c.repo?.id === r.id) ? 'now covered by a committed case study' : r.private ? 'private repository without a description' : 'missing description or README');
    events.push(`${p.slug}: unpublished (${why}).`);
  }
  return { generated, meta, manifest, events };
}

// Finds leaks in built files: names/URLs of unpublished private repos and GitHub token shapes. Pure.
export function leaks(files, secrets) {
  const token = /\b(gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,})\b/;
  const out = [];
  for (const { file, text } of files) {
    const low = text.toLowerCase();
    if (token.test(text)) out.push(`${file}: contains a GitHub token`);
    if (secrets.some((s) => new RegExp(`(^|[^a-z0-9-])${s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^a-z0-9-]|$)`).test(low))) out.push(`${file}: contains an unpublished private repository name`);
  }
  return out;
}

// ---------- I/O ----------
const API = 'https://api.github.com';
async function gh(url, token, raw = false) {
  const headers = { Accept: raw ? 'application/vnd.github.raw' : 'application/vnd.github+json', 'User-Agent': 'portfolio-project-sync', 'X-GitHub-Api-Version': '2022-11-28' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(url.startsWith('http') ? url : API + url, { headers });
  if (res.status === 404) return null;
  if (!res.ok) throw Object.assign(new Error(`GitHub API returned ${res.status}`), { status: res.status }); // never echo the URL: it may name a private repo
  return raw ? res.text() : res.json();
}
async function pages(url, token) {
  const all = [];
  for (let page = 1; ; page++) {
    const batch = await gh(`${url}${url.includes('?') ? '&' : '?'}per_page=100&page=${page}`, token);
    all.push(...(batch || []));
    if (!batch || batch.length < 100) return all;
  }
}

export async function inventory(cfg, token) {
  if (token) {
    const me = await gh('/user', token).catch(() => null); // Actions' GITHUB_TOKEN cannot call /user: falls back to public
    if (me?.login?.toLowerCase() === cfg.user.toLowerCase()) {
      const repos = await pages('/user/repos?affiliation=owner&visibility=all', token);
      return { repos: repos.filter((r) => lower(r.owner?.login) === lower(cfg.user)), complete: true };
    }
  }
  return { repos: (await pages(`/users/${cfg.user}/repos?type=owner`, token)).filter((r) => !r.private), complete: false };
}

async function details(repo, token, withReadme) {
  const [langs, rel, readme] = await Promise.all([
    gh(`${repo.url}/languages`, token),
    gh(`${repo.url}/releases/latest`, token),
    withReadme ? gh(`${repo.url}/readme`, token) : null,
  ]);
  return {
    languages: Object.entries(langs || {}).sort((a, b) => b[1] - a[1]).map(([k]) => k),
    release: rel ? { tag: rel.tag_name, date: (rel.published_at || '').slice(0, 10), url: rel.html_url } : null,
    readme: readme?.content ? { text: Buffer.from(readme.content, 'base64').toString('utf8'), sha: readme.sha } : null,
  };
}

function writeOutputs(out) {
  fs.rmSync(P.synced, { recursive: true, force: true });
  fs.mkdirSync(P.synced, { recursive: true });
  for (const g of out.generated) fs.writeFileSync(path.join(P.synced, g.file), g.text);
  fs.mkdirSync(path.dirname(P.meta), { recursive: true });
  fs.writeFileSync(P.meta, JSON.stringify(out.meta, null, 2) + '\n');
  fs.writeFileSync(P.manifest, JSON.stringify(out.manifest, null, 2) + '\n');
}

async function main() {
  const cfg = JSON.parse(fs.readFileSync(P.config, 'utf8'));
  const args = process.argv.slice(2);
  const token = process.env.PORTFOLIO_SYNC_TOKEN || process.env.GITHUB_TOKEN || '';
  const files = fs.readdirSync(P.projects).filter((f) => /\.mdx?$/.test(f)).map((file) => ({ file, text: fs.readFileSync(path.join(P.projects, file), 'utf8') }));

  if (args.includes('--verify')) {
    const dist = path.resolve(ROOT, args[args.indexOf('--verify') + 1] || 'dist');
    const { repos } = await inventory(cfg, token);
    const l = link(repos, files, cfg, true);
    const shown = new Set([...l.curated.filter((c) => c.repo).map((c) => c.repo.id), ...build(l, new Map(), [], cfg).manifest.map((m) => m.repoId)]);
    const secrets = repos.filter((r) => r.private && !shown.has(r.id)).map((r) => r.name.toLowerCase());
    const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
    const built = walk(dist).filter((f) => /\.(html|xml|json|js|css|txt|svg|md)$/.test(f)).map((f) => ({ file: path.relative(ROOT, f), text: fs.readFileSync(f, 'utf8') }));
    const found = leaks(built, secrets);
    found.forEach((f) => console.error(`LEAK: ${f}`));
    console.log(`Artifact check: ${built.length} files scanned against ${secrets.length} unpublished private repos and token patterns; ${found.length} problems.`);
    if (found.length) process.exit(1);
    return;
  }
  if (args.includes('--offline')) {
    const l = link([], files, cfg, false);
    if (l.errors.length) { l.errors.forEach((e) => console.error(`ERROR: ${e}`)); process.exit(1); }
    writeOutputs({ generated: [], meta: {}, manifest: [] });
    return console.log('Project sync: offline, committed case studies only.');
  }
  let inv;
  try { inv = await inventory(cfg, token); } catch (e) {
    // In CI a failed sync aborts the build, so the last good deploy stays live instead of losing generated pages.
    if (process.env.CI) { console.error(`Project sync failed: ${e.message}`); process.exit(1); }
    console.warn(`Project sync skipped (${e.message}); building committed case studies only.`);
    writeOutputs({ generated: [], meta: {}, manifest: [] });
    return;
  }
  const l = link(inv.repos, files, cfg, inv.complete);
  const wanted = [...l.curated.filter((c) => c.repo).map((c) => [c.repo, false]), ...l.candidates.filter((r) => !r.private).map((r) => [r, true])]; // private: no README/languages/releases fetched
  const det = new Map();
  for (const [repo, readme] of wanted) {
    try { det.set(repo.id, await details(repo, token, readme)); } catch (e) { if (process.env.CI) throw e; }
  }
  let previous = [];
  try { const r = await fetch(`${cfg.site}/sync-manifest.json`); if (r.ok) previous = await r.json(); } catch { /* first run */ }
  const out = build(l, det, Array.isArray(previous) ? previous : [], cfg);
  writeOutputs(out);

  const s = l.stats;
  console.log(`Project sync: ${s.total} repos (${s.public} public, ${s.private} private${inv.complete ? '' : ', not visible without an owner token'}); ${s.linked} linked to case studies, ${out.generated.length} generated, ${s.excluded} excluded, ${s.privateUnpublished} private unpublished.`);
  for (const e of [...l.events, ...out.events]) console.log(`  - ${e}`);

  if (args.includes('--drafts')) {
    const linkedBy = new Map(l.curated.filter((c) => c.repo).map((c) => [c.repo.id, c.file]));
    fs.mkdirSync(path.join(P.drafts, 'drafts'), { recursive: true });
    const rows = [];
    for (const r of inv.repos) {
      const published = linkedBy.get(r.id) || (out.manifest.find((m) => m.repoId === r.id) && 'generated');
      rows.push({ name: r.name, id: r.id, visibility: r.private ? 'private' : 'public', archived: r.archived, fork: r.fork, status: devStatus(r, null), published: published || null, excluded: excludedReason(r, cfg) });
      if (!published) {
        const d = await details(r, token, true).catch(() => null);
        fs.writeFileSync(path.join(P.drafts, 'drafts', `${slugify(r.name)}.mdx`), draftPage(r, d, cfg));
      }
    }
    fs.writeFileSync(path.join(P.drafts, 'inventory.json'), JSON.stringify(rows, null, 2) + '\n');
    console.log(`Local inventory and drafts written to .sync/ (git-ignored, never built).`);
  }
  if (l.errors.length) { l.errors.forEach((e) => console.error(`ERROR: ${e}`)); process.exit(1); }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main().catch((e) => { console.error(`Project sync failed: ${e.message}`); process.exit(1); });
