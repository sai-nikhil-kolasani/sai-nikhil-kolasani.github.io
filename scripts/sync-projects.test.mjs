import { test } from 'node:test';
import assert from 'node:assert/strict';
import { link, build, frontMatter, ideaPage, excludedReason, classify, devStatus, sanitizeReadme, generatedPage, draftPage, leaks } from './sync-projects.mjs';

const cfg = { user: 'me', exclude: ['me.github.io', 'Demo'], excludeTopics: ['portfolio-exclude'], includeForks: false, includeArchived: false, readmeMaxChars: 6000 };
const NOW = Date.parse('2026-12-12T00:00:00Z');
let nextId = 1;
const repo = (name, extra = {}) => {
  const id = extra.id ?? nextId++;
  return { id, name, html_url: `https://github.com/me/${name}`, url: `https://api.github.com/repos/me/${name}`, private: false, fork: false, archived: false,
    topics: [], description: `${name} does things`, homepage: '', default_branch: 'main', pushed_at: '2026-12-01T00:00:00Z', ...extra, id };
};
const det = (readme = '# T\n\nIntro para.\n\n## Features\n\n- **Fast** start\n- Safe\n') => ({ languages: ['Shell', 'Python'], release: null, readme: { text: readme, sha: 'abcdef123' } });
const file = (name, fm, body = '\nMy handcrafted prose.\n') => ({ file: name, text: `---\ntitle: X\n${fm}---\n${body}` });
const run = (repos, files, { complete = true, previous = [], details } = {}) => {
  const l = link(repos, files, cfg, complete);
  const d = details || new Map(repos.map((r) => [r.id, det()]));
  return { l, out: build(l, d, previous, cfg, NOW) };
};
const allText = (x) => JSON.stringify(x);

test('public discovery: eligible public repo gets a generated page; excluded, forks and archived do not', () => {
  const repos = [repo('tool'), repo('Demo'), repo('me.github.io'), repo('forked', { fork: true }), repo('old', { archived: true }), repo('hidden', { topics: ['portfolio-exclude'] })];
  const { out, l } = run(repos, []);
  assert.deepEqual(out.generated.map((g) => g.file), ['tool.md']);
  assert.equal(l.stats.excluded, 5);
  assert.equal(frontMatter(out.generated[0].text).slug, 'tool');
  assert.equal(frontMatter(out.generated[0].text).generated, 'true');
});

test('simulated private discovery: private repo with a description becomes an idea card with no code facts', () => {
  const repos = [repo('tool'), repo('secret-sauce', { private: true, topics: ['llm'] })];
  const details = new Map([[repos[0].id, det()], [repos[1].id, det('# Secret\n\nINTERNAL README TEXT')]]);
  const { out } = run(repos, [], { details });
  const idea = out.generated.find((g) => g.file === 'secret-sauce.md');
  const fm = frontMatter(idea.text);
  assert.equal(fm.summary, 'secret-sauce does things');
  assert.equal(fm.sourceUrl, undefined);
  assert.doesNotMatch(idea.text, /INTERNAL README|github\.com|Python|Shell/);
  assert.match(idea.text, /source code for this project is private/);
  assert.deepEqual(out.meta['secret-sauce'], { visibility: 'private', archived: false, url: null, status: 'Active development', pushedAt: '2026-12-01T00:00:00Z', languages: [], release: null });
  assert.equal(out.manifest.find((m) => m.slug === 'secret-sauce').private, true);
});

test('private repos that are excluded or have no description stay hidden and unnamed', () => {
  const repos = [repo('hush', { private: true, topics: ['portfolio-exclude'] }), repo('quiet', { private: true, description: null })];
  const { out, l } = run(repos, []);
  assert.deepEqual(out.generated, []);
  assert.equal(l.stats.privateUnpublished, 2);
  assert.doesNotMatch(allText([out, l.events, l.errors]), /hush|quiet/);
  assert.match(out.events[0], /a private repository: not published, needs a GitHub description\./);
});

test('publication approval: private repo publishes only via committed approved case study; unapproved fails', () => {
  const priv = repo('secret-sauce', { private: true, id: 900 });
  const approved = run([priv], [file('sauce.md', 'repoId: 900\napproved: true\n')]);
  assert.deepEqual(approved.l.errors, []);
  assert.equal(approved.out.meta.sauce.visibility, 'private');
  assert.equal(approved.out.meta.sauce.url, null);
  assert.doesNotMatch(allText(approved.out.meta), /secret-sauce/);
  const unapproved = run([priv], [file('sauce.md', 'repoId: 900\n')]);
  assert.match(unapproved.l.errors[0], /not `approved: true`/);
  const stillDraft = run([priv], [file('sauce.md', 'repoId: 900\ndraft: true\n')]);
  assert.deepEqual(stillDraft.l.errors, []);
});

test('preservation + duplicates: a repo linked by a committed case study is not generated; committed text untouched', () => {
  const r = repo('macos-thing', { id: 50 });
  const byUrl = run([r], [file('mine.mdx', 'sourceUrl: https://github.com/me/macos-thing\n')]);
  assert.deepEqual(byUrl.out.generated, []);
  assert.ok(byUrl.out.meta.mine);
  const twice = run([r], [file('a.md', 'repoId: 50\napproved: true\n'), file('b.md', 'sourceUrl: https://github.com/me/macos-thing\n')]);
  assert.match(twice.l.errors[0], /duplicate/);
  const collide = run([repo('mine')], [file('mine.md', 'status: hand\n')]);
  assert.deepEqual(collide.out.generated, []);
  assert.match(collide.out.events[0], /belongs to a committed case study/);
});

test('visibility transitions', () => {
  // committed public link → repo went private: link hidden, event names the file only
  const wentPrivate = run([repo('tool2', { id: 7, private: true })], [file('t.md', 'repoId: 7\napproved: true\nsourceUrl: https://github.com/me/tool2\n')]);
  assert.equal(wentPrivate.out.meta.t.url, null);
  assert.match(wentPrivate.l.events[0], /^t\.md: repository is private/);
  assert.doesNotMatch(allText(wentPrivate.l.events), /tool2/);
  // generated public page → repo went private: stays, as an idea card without link
  const priv = run([repo('gen', { id: 8, private: true })], [], { previous: [{ slug: 'gen', repoId: 8, name: 'gen', private: false }] });
  assert.equal(priv.out.generated.length, 1);
  assert.equal(frontMatter(priv.out.generated[0].text).sourceUrl, undefined);
  assert.match(priv.out.events.join('\n'), /gen: repository is now private; showing the idea only/);
  // private repo excluded later: unpublished
  const gone = run([repo('gen', { id: 8, private: true, topics: ['portfolio-exclude'] })], [], { previous: [{ slug: 'gen', repoId: 8, name: 'gen', private: true }] });
  assert.deepEqual(gone.out.generated, []);
  assert.match(gone.out.events.join('\n'), /gen: unpublished \(excluded by topic\)/);
  // private → public: appears automatically
  const opened = run([repo('gen', { id: 8 })], [], { previous: [{ slug: 'gen', repoId: 8, name: 'gen', private: true }] });
  assert.equal(frontMatter(opened.out.generated[0].text).sourceUrl, 'https://github.com/me/gen');
  assert.match(opened.out.events[0], /now public; README page and source link added/);
});

test('renamed, deleted and archived repositories', () => {
  const renamed = run([repo('new-name', { id: 9 })], [], { previous: [{ slug: 'old-name', repoId: 9, name: 'old-name' }] });
  assert.equal(renamed.out.generated[0].file, 'old-name.md', 'URL kept stable');
  assert.match(renamed.out.events[0], /renamed old-name → new-name/);
  const curatedRename = run([repo('v2', { id: 10 })], [file('c.md', 'repoId: 10\napproved: true\nsourceUrl: https://github.com/me/v1\n')]);
  assert.equal(curatedRename.out.meta.c.url, 'https://github.com/me/v2');
  const deleted = run([], [file('c.md', 'repoId: 11\napproved: true\n')]);
  assert.equal(deleted.out.meta.c.visibility, 'missing');
  const deletedGen = run([], [], { previous: [{ slug: 'x', repoId: 12, name: 'x' }] });
  assert.match(deletedGen.out.events[0], /x: unpublished \(repository deleted/);
  const archived = run([repo('arch', { id: 13, archived: true })], [file('a.md', 'repoId: 13\napproved: true\n')]);
  assert.equal(archived.out.meta.a.status, 'Archived');
  assert.match(archived.l.events[0], /archived/);
});

test('without an owner token, private-linked case studies are kept and not reported missing', () => {
  const { out, l } = run([], [file('c.md', 'repoId: 99\napproved: true\n')], { complete: false });
  assert.equal(out.meta.c, undefined);
  assert.match(l.events[0], /not visible without an owner token/);
});

test('repos without description or README are not published', () => {
  const { out } = run([repo('bare', { description: null })], []);
  assert.deepEqual(out.generated, []);
  assert.match(out.events[0], /needs a GitHub description and a README/);
});

test('classification and development status', () => {
  assert.equal(classify(repo('x', { topics: ['ollama'] })), 'Local-first AI');
  assert.equal(classify(repo('ci-tools', { description: 'helm charts' })), 'DevOps');
  assert.equal(classify(repo('misc', { description: 'stuff' })), 'Automation');
  assert.equal(classify(repo('ws', { description: 'toolkit for developers, DevOps and local AI' })), 'DevOps');
  assert.equal(classify(repo('ws', { description: 'DevOps and local AI', topics: ['llm'] })), 'Local-first AI');
  assert.equal(devStatus(repo('a'), null, NOW), 'Active development');
  assert.equal(devStatus(repo('a', { pushed_at: '2026-03-01T00:00:00Z' }), { tag: 'v1.0' }, NOW), 'Maintained · v1.0');
  assert.equal(devStatus(repo('a', { pushed_at: '2024-01-01T00:00:00Z' }), null, NOW), 'Inactive');
});

test('README sanitizing: no HTML, images, MDX braces; relative links absolute; features extracted', () => {
  const r = repo('tool');
  const { body, features, summary } = sanitizeReadme('# Tool\n<p align="center"><img src="x.png"></p>\n![badge](b.svg) [![b](c)](d)\n\nUse it {now}. See [docs](docs/a.md) and [site](https://x.y).\n\n## Key features\n\n- **One** thing\n- `two`\n<script>alert(1)</script>\n', r);
  assert.doesNotMatch(body, /<|>|!\[|\{|\}/);
  assert.match(body, /\(https:\/\/github\.com\/me\/tool\/blob\/main\/docs\/a\.md\)/);
  assert.deepEqual(features, ['One thing', 'two']);
  assert.equal(summary, 'Use it now. See [docs](https://github.com/me/tool/blob/main/docs/a.md) and [site](https://x.y).');
});

test('generated title prefers a descriptive README H1 over the slug', () => {
  assert.equal(frontMatter(generatedPage(repo('ayy'), det('# Ayy Scribe Pro\n\nx'), 'ayy', cfg, 'A')).title, 'Ayy Scribe Pro');
  assert.equal(frontMatter(generatedPage(repo('my-tool'), det('# my-tool\n\nx'), 'my-tool', cfg, 'A')).title, 'My Tool');
});

test('untrusted repo text cannot inject front matter', () => {
  const r = repo('evil', { description: 'x\ndraft: true\n---\n<script>' });
  const fm = frontMatter(generatedPage(r, det(), 'evil', cfg, 'Active'));
  assert.equal(fm.draft, undefined);
  assert.equal(fm.generated, 'true');
});

test('local drafts are unapproved and keep repoId', () => {
  const fm = frontMatter(draftPage(repo('p', { id: 77, private: true }), det(), cfg));
  assert.equal(fm.approved, 'false');
  assert.equal(fm.draft, 'true');
  assert.equal(fm.repoId, '77');
});

test('artifact leak scan finds private names and tokens, ignores substrings of other names', () => {
  const found = leaks([{ file: 'a.html', text: 'see Secret-Sauce here' }, { file: 'b.html', text: 'secret-sauce-public is fine' }, { file: 'c.js', text: `t="github_pat_${'A'.repeat(50)}"` }], ['secret-sauce']);
  assert.deepEqual(found, ['a.html: contains an unpublished private repository name', 'c.js: contains a GitHub token']);
});
