---
title: macOS DevOps Workstation
summary: A reproducible, consent-first toolkit that turns a Mac into a developer, DevOps or local-AI workstation, with a preview before every change.
category: DevOps
group: innovation
order: 1
featured: true
status: Verified on one Apple Silicon Mac
tags: [macOS, Bash, Homebrew, Bats, Ollama]
image: /images/workstation/architecture.svg
imageAlt: Architecture diagram. bootstrap.sh dispatches to validation and operations scripts, platform provisioning stages, and the local AI runtime.
role: "Designed and built the toolkit end to end: entry point, profiles, safety model, validation and docs."
results:
  - Audit, apply, repeat apply and validate run on one Apple Silicon Mac.
  - Five profiles covered by mocked acceptance tests; existing tools are preserved, never upgraded.
  - Dry run and audit are read-only; failed runs never report success.
---

## The problem

Setting up a new Mac is slow and inconsistent, especially for students and first-time Mac users coming from Windows. Ad-hoc install scripts tend to be all-or-nothing: they overwrite working tools, touch settings without asking, and leave no record of what changed.

The toolkit is for students, software developers, DevOps engineers and AI developers. It installs tools only: no application code, agents or dashboards, and no paid subscription is needed.

## My contribution

I designed and built the toolkit as a single `bootstrap.sh` entry point that runs on the stock macOS Bash 3.2.

- **Profiles as data.** Five profiles (`student`, `developer`, `devops`, `ai-developer`, `devops-ai`) are declarative Homebrew Brewfiles, so changing a profile never means changing code.
- **Preview, then approve.** `--audit` and `--dry-run` are read-only. Every change needs explicit approval, and non-interactive runs default to *no*.
- **Preserve what works.** Existing working tools are detected and left alone, never upgraded or replaced.
- **Recoverable stages.** Idempotent stages with checkpoints, bounded retries and `--resume`.
- **Real validation.** `--validate` executes the installed tools instead of only checking that they exist. Results are `PASS`, `FAIL`, `WARN`, `SKIP` or `NOT TESTED`.

<figure>
  <img src="/images/workstation/help.png" alt="Terminal output of ./bootstrap.sh --help listing actions, profiles and options." width="1200" height="750" loading="lazy" />
  <figcaption>The command surface, captured from <code>./bootstrap.sh --help</code>.</figcaption>
</figure>

```bash
./bootstrap.sh --audit                       # read-only
./bootstrap.sh --profile student --dry-run   # preview, changes nothing
./bootstrap.sh --profile student --apply     # asks before installing
./bootstrap.sh --validate                    # real smoke tests
```

## Architecture

<div class="diagram" tabindex="0" role="group" aria-label="Scrollable architecture diagram">
  <img src="/images/workstation/architecture.svg" alt="Architecture diagram. bootstrap.sh dispatches to validation and operations scripts, platform provisioning stages, and the local AI runtime." width="1200" height="560" />
</div>

<p class="not-prose -mt-4 mb-4 text-xs text-mute sm:hidden">Swipe sideways to see the full diagram.</p>

Blue is platform, teal is AI and inference, amber is validation and operations, and every box carries a text label. The diagram is redrawn from the repository's architecture documentation.


`bootstrap.sh` dispatches to small single-purpose scripts. Stages run in dependency order: `clt → homebrew → shellenv → packages → python → extensions`. Shared safety primitives (consent, retry, redaction, backups, checkpoints) live in `lib/common.sh`, and profiles are the source of truth for what gets installed. Runtime output goes to a git-ignored `.state/` directory.

## Why it is designed this way

| Decision | Reason | Trade-off |
|---|---|---|
| Plain Bash 3.2, one entry point | Runs on a stock Mac before anything is installed | Less expressive than a higher-level language; leans on ShellCheck and tests |
| Profiles as Brewfiles and config | Changing what is installed never means changing code | Profiles are coarse; per-tool tuning stays manual |
| Preview and consent first; non-interactive defaults to *no* | A setup tool should never surprise the owner of the machine | Unattended installs need explicit opt-in |
| Preserve existing tools, never upgrade | Protects a working environment | Versions are not forced to match across machines |
| Idempotent stages, checkpoints, `--resume` | A failed run can be repeated safely | Failures stop with guidance; nothing is rolled back |
| AI profiles stop at runtime readiness | Keeps the toolkit small and auditable | No models, agents or frameworks are installed |

**Safety design.** No `sudo` or root in the scripts, and Homebrew is never run as root. SIP, Gatekeeper, FileVault and the firewall are never changed. Secrets are never read or stored, and logs pass through redaction.

**Local AI scope.** The `ai-developer` and `devops-ai` profiles add `uv` for isolated Python environments, Node.js, SQLite and the native Ollama app. The Ollama API is expected only on `127.0.0.1:11434`, and the toolkit never downloads a model.

## How validation works

- **Read-only first.** `--audit` and `--dry-run` inspect and preview without writing anything.
- **Execute, don't just check.** `--validate` runs the installed tools (for example `ollama --version`, a throwaway `uv` virtual environment, `sqlite3 :memory: 'select 1'`) instead of testing that files exist.
- **Honest statuses.** Each check reports `PASS`, `FAIL`, `WARN`, `SKIP` or `NOT TESTED`. A failed run never reports success.
- **Local API check.** With `--start-ollama`, validation starts a temporary server bound to localhost, checks it, stops it again and pulls no model. If the server is already running it is left alone.
- **Redacted reports.** Reports contain names and statuses, never values.

## Verified results

I keep *intended*, *simulated* and *verified* separate, and publish the verification status rather than implying broader support.

| Area | Status |
|---|---|
| Apple Silicon, one recent macOS release: audit, apply, repeat apply, validate | **Verified** on one maintainer workstation |
| All five profiles, failures, retries, resume, disk space | Simulated with mocked Bats suites |
| Intel Macs, other macOS versions, a factory-fresh Mac | Not verified |
| External SSH connectivity | Not tested |

Automated checks include static analysis (ShellCheck, Bash 3.2 compatibility) and Bats suites for the engine, safety rules and acceptance flows. A CI workflow is defined but has not yet been triggered.

*Sources: the project's README and `docs/compatibility.md`. Screenshots are real command output rendered as images.*
