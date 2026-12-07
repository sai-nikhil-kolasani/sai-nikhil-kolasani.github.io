---
title: macOS DevOps Workstation
summary: A reproducible, consent-first toolkit that turns a Mac into a developer, DevOps or local-AI workstation, with a preview before every change.
category: DevOps
order: 1
featured: true
status: Verified on one Apple Silicon Mac
tags: [macOS, Bash, Homebrew, Bats, Ollama]
image: /images/workstation/dry-run-card.png
imageAlt: Terminal output of a dry run for the student profile, listing each stage and the tools that would be preserved.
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

`bootstrap.sh` dispatches to small single-purpose scripts. Stages run in dependency order: `clt → homebrew → shellenv → packages → python → extensions`. Shared safety primitives (consent, retry, redaction, backups, checkpoints) live in `lib/common.sh`, and profiles are the source of truth for what gets installed. Runtime output goes to a git-ignored `.state/` directory.

<figure>
  <img src="/images/workstation/architecture.png" alt="Diagram: bootstrap.sh dispatches to audit.sh, provision.sh and validate.sh; provision uses lib/common.sh and the profile configuration; output goes to .state." width="1200" height="750" loading="lazy" />
  <figcaption>Component overview, redrawn from the repository's architecture documentation.</figcaption>
</figure>

**Safety design.** No `sudo` or root in the scripts, and Homebrew is never run as root. SIP, Gatekeeper, FileVault and the firewall are never changed. Secrets are never read or stored, and logs pass through redaction.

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
