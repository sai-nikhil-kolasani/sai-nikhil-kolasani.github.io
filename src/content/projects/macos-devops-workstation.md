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
imageCaption: "Architecture: blue is platform, teal is AI and inference, amber is validation and operations. Redrawn from the repository's architecture documentation."
role: "Designed and built the toolkit end to end: entry point, profiles, safety model, validation and docs."
sourceUrl: https://github.com/sai-nikhil-kolasani/macos-devops-workstation
results:
  - Audit, apply, repeat apply and validate run on one Apple Silicon Mac.
  - Five profiles covered by mocked acceptance tests; existing tools are preserved, never upgraded.
  - Dry run and audit are read-only; failed runs never report success.
---

## The problem

- Setting up a new Mac is slow and inconsistent, especially for students coming from Windows.
- Ad-hoc install scripts overwrite working tools, change settings without asking, and leave no record.

## What I built

I designed and built the toolkit as a single `bootstrap.sh` entry point that runs on the stock macOS Bash 3.2.

- **Five profiles as data:** `student`, `developer`, `devops`, `ai-developer` and `devops-ai` are Homebrew Brewfiles, so changing a profile never means changing code.
- **Preview, then approve:** `--audit` and `--dry-run` are read-only, and non-interactive runs default to *no*.
- **Preserve what works:** existing tools are detected and left alone, never upgraded.
- **Recoverable stages:** idempotent stages with checkpoints, bounded retries and `--resume`.
- **Local AI scope:** the AI profiles add `uv`, Node.js, SQLite and Ollama, and never download a model.
- **Safety:** no `sudo`, no secrets read or stored, and redacted logs.

<figure>
  <img src="/images/workstation/help.png" alt="Terminal output of ./bootstrap.sh --help listing actions, profiles and options." width="1200" height="750" loading="lazy" />
  <figcaption>The command surface, captured from <code>./bootstrap.sh --help</code>.</figcaption>
</figure>

```bash
./bootstrap.sh --audit                       # read-only
./bootstrap.sh --profile student --dry-run   # preview, changes nothing
./bootstrap.sh --validate                    # real smoke tests
```

## How I verified it

- **Real validation:** `--validate` runs the installed tools (for example `ollama --version` and `sqlite3 :memory: 'select 1'`) instead of checking that files exist.
- **Honest statuses:** each check reports `PASS`, `FAIL`, `WARN`, `SKIP` or `NOT TESTED`, and a failed run never reports success.
- **Static analysis and tests:** ShellCheck, Bash 3.2 compatibility and Bats suites. CI on a GitHub macOS 15 Apple Silicon runner passed on the published commit (ShellCheck and Bats, mocked); this does not extend the one-Mac verification above.

| Area | Status |
|---|---|
| Apple Silicon, one recent macOS release: audit, apply, repeat apply, validate | **Verified** on one maintainer workstation |
| All five profiles, failures, retries, resume, disk space | Simulated with mocked Bats suites |
| Intel Macs, other macOS versions, a factory-fresh Mac | Not verified |
| External SSH connectivity | Not tested |

*Sources: the project's README and `docs/compatibility.md`.*
