---
title: macOS DevOps Workstation
summary: A safe, reproducible provisioning toolkit that sets up a developer, DevOps or local-AI environment on macOS, with previews, explicit approval and real validation.
category: DevOps
order: 1
featured: true
status: Verified on one Apple Silicon Mac
tags: [macOS, Bash, Homebrew, Bats, Ollama]
---

## What it is

A workstation-only provisioning toolkit for macOS. You pick a profile, preview exactly what will happen, approve it, and get a consistent developer, DevOps or local-AI-runtime environment. It installs tools only: no application code, agents or dashboards, and it needs no paid subscription.

## Who it is for

- **Students and first-time Mac users**, including people coming from Windows.
- **Software developers** who want Git, GitHub CLI, VS Code, Python (uv) and Node.js LTS ready.
- **DevOps engineers** who also need PowerShell 7, ShellCheck and Bats.
- **AI developers** who need a native local runtime (Ollama), without any models or frameworks being installed.

## Key features

- One entry point, `bootstrap.sh`, that works with the stock macOS Bash 3.2.
- Five profiles built from declarative Homebrew Brewfiles: `student`, `developer`, `devops`, `ai-developer`, `devops-ai`.
- Existing working tools are detected and preserved, never upgraded or replaced.
- Read-only `--audit` and `--dry-run`; every change needs explicit approval, and non-interactive runs default to *no*.
- Idempotent stages with checkpoints, bounded retries and `--resume`; failed runs never report success.
- Real smoke tests (`--validate`) that execute the installed tools. Results are `PASS`, `FAIL`, `WARN`, `SKIP` or `NOT TESTED`.
- Redacted local logs and reports, plus backups before any file edit.

## Safety design

- No `sudo` or root in the scripts; Homebrew is never run as root.
- SIP, Gatekeeper, FileVault and the firewall are never changed.
- Secrets are never read or stored, and logs pass through redaction.

## Typical flow

```bash
./bootstrap.sh --audit                       # read-only
./bootstrap.sh --profile student --dry-run   # preview, changes nothing
./bootstrap.sh --profile student --apply     # asks before installing
./bootstrap.sh --validate                    # real smoke tests
```

## Testing and verification status

The repository separates what is *intended*, *simulated* and *verified*:

| Area | Status |
|---|---|
| Apple Silicon, one recent macOS release (audit, apply, repeat apply, validate) | Verified on one maintainer workstation |
| Intel Macs, other macOS versions, clean factory-fresh Mac | Not verified |
| External SSH connectivity | Not tested |

Automated tests use Bats: static checks (ShellCheck, Bash 3.2 compatibility), and mocked engine, safety and acceptance suites covering all five profiles, failures, retries and resume. A CI workflow is defined but has not yet been triggered.

*Source: the project's own README and `docs/compatibility.md`.*
