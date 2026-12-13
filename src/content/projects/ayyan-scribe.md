---
title: Ayyan Scribe
summary: A Windows app that transcribes meeting audio locally with Whisper.net and exports timestamped transcripts for review.
category: Local-first AI
group: innovation
order: 2
featured: true
draft: false
status: Demo data
theme: scribe
logo: /images/ayyan/as-logo.png
monogram: /images/ayyan/as-monogram.png
image: /images/ayyan/demo-dashboard.png
imageAlt: Ayyan Scribe overview dashboard with fictional demo data, showing decisions with timestamp links, recent meetings and a capture-status warning.
imageCaption: "Demo data: every meeting, decision and time is invented. Look at the decisions panel, where each item links to its timestamped transcript line, and at the incomplete-capture warning above it."
tags: [Windows, C#, WPF, .NET 8, Whisper.net, Local-first]
role: "Built a Windows application that transcribes meeting audio locally and exports timestamped transcripts for review."
repoId: 1487480681
approved: true
home:
  order: 1
  label: Local-first AI
  blurb: Local-first meeting transcription and notes, with no cloud account.
  image: /images/ayyan/demo-dashboard-card.webp
  alt: Ayyan Scribe dashboard showing a local transcript
  width: 1200
  height: 552
results:
  - "Transcribes on the CPU with Whisper.net. The README states that nothing is sent to a cloud service and no audio is written to disk."
  - "Exports one UTF-8 text file per meeting with chronological [HH:mm:ss] timestamps."
  - "Dashboard summaries and tasks are rule-based and link each finding back to a transcript line."
---

## The problem

- After a meeting, someone has to turn the conversation into a record, decisions and follow-ups.
- Doing that by hand is slow, and hosted transcription tools send meeting audio to a third party.

<div class="not-prose my-6 grid gap-4 md:grid-cols-2">
  <div class="rounded-lg border border-rule bg-white p-5"><p class="text-xs font-semibold uppercase tracking-[0.14em] text-mute">Before</p><p class="mt-2">Previously, I paid for transcription tools for this workflow.</p></div>
  <div class="rounded-lg border-2 bg-white p-5" style="border-color:#D9A82B"><p class="text-xs font-semibold uppercase tracking-[0.14em]" style="color:#8A6A0F">After</p><p class="mt-2">This year, I built Ayyan Scribe to automate the work with an app I could run on my own device.</p></div>
</div>

## What I built

<ol class="flow not-prose" aria-label="Ayyan Scribe local transcription workflow">
  <li style="--tone:#5B46D9"><span class="tag">Input</span><strong>Audio input</strong><span class="detail">Capture after the user confirms, or an imported audio file</span></li>
  <li style="--tone:#0F766E"><span class="tag">AI · inference</span><strong>Local Whisper transcription</strong><span class="detail">whisper.cpp on the CPU, on the user's PC</span></li>
  <li style="--tone:#5B46D9"><span class="tag">Storage</span><strong>Timestamped transcript</strong><span class="detail">One UTF-8 .txt per meeting</span></li>
  <li style="--tone:#B45309"><span class="tag">Review</span><strong>Search, summaries and tasks</strong><span class="detail">Rule-based, each linked to a transcript line</span></li>
</ol>

- **Windows app:** a Windows 11 tray app (C#, WPF, .NET 8) that starts only after the user confirms.
- **Transcription pipeline:** audio is split on silences and transcribed in-process, so processing stays local.
- **Transcript files:** `YYYY-MM-DD_HHmm - Meeting Title.txt` with `[HH:mm:ss]` lines, in a folder the user chooses.
- **Dashboard:** a local, loopback-only dashboard. Summaries and tasks are rule-based, not generative, and link to the original wording.
- **Packaging:** a per-user, no-admin installer.
- **Rebrand decision:** the product is now Ayyan Scribe, while internal names stay `TeamsLocalTranscriber` so existing installs keep their settings and meeting history.
- **Incomplete capture:** the meeting is flagged *No participant audio captured*, its transcript is marked `INCOMPLETE`, and the dashboard calls it out.

## How I verified it

- **Documented in the README:** local Whisper.net CPU transcription, no audio written to disk, and timestamped exports.
- **Covered by unit tests:** file naming, chronological merging of the two audio tracks, and branding assets. The tests target Windows, so I did not run them on my Mac and quote no test count.
- **Still needs validation:** live Teams capture, speaker grouping (approximate), and Telugu accuracy (experimental).

The source code for Ayyan Scribe is private.

*Sources: the repository README (`main`, commit 00573eb) and its source and test files.*
