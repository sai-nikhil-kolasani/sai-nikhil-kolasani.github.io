---
title: Ayyan Scribe
summary: A Windows desktop app that transcribes meeting audio locally with Whisper.net and exports timestamped transcripts, with a local dashboard for reviewing them.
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
imageAlt: Ayyan Scribe overview dashboard with fictional demo data.
tags: [Windows, C#, WPF, .NET 8, Whisper.net, Local-first]
role: "Built a Windows application that transcribes meeting audio locally and exports timestamped transcripts for review."
sourceUrl: https://github.com/nikhil-kolasani/TeamsLocalTranscriber
results:
  - "Transcribes on the CPU with Whisper.net. The README states that nothing is sent to a cloud service and no audio is written to disk."
  - "Exports one UTF-8 text file per meeting with chronological [HH:mm:ss] timestamps, named YYYY-MM-DD_HHmm - Meeting Title.txt."
  - "Dashboard briefings and tasks are rule-based and link each finding back to a transcript line."
---

## 1. Problem and my role

After a meeting, someone has to turn the conversation into something usable: a record of what was said, the decisions that were made, and the follow-ups with a name against them. Doing that by hand is slow, and hosted transcription tools mean sending meeting audio to a third party.

I set out to automate that post-meeting work on the user's own Windows PC. My contribution spans four parts of the project:

- **Windows app.** A Windows 11 system-tray app (C#, WPF, .NET 8) that starts only after the user confirms, and shows capture status locally.
- **Transcription pipeline.** Audio is split on silences and transcribed in-process by Whisper.net (whisper.cpp) on the CPU, then written to a timestamped text file.
- **Dashboard.** A local, loopback-only dashboard with Overview, Meetings, Audio Imports, My Tasks and Settings.
- **Packaging.** A per-user, no-admin installer, plus a script that builds, tests and publishes a self-contained win-x64 package.

<div class="not-prose my-8 grid gap-4 md:grid-cols-2">
  <div class="rounded-lg border border-rule bg-white p-5"><p class="text-xs font-semibold uppercase tracking-[0.14em] text-mute">Before</p><p class="mt-2">Previously, I paid for transcription tools for this workflow.</p></div>
  <div class="rounded-lg border-2 bg-white p-5" style="border-color:#D9A82B"><p class="text-xs font-semibold uppercase tracking-[0.14em]" style="color:#8A6A0F">After</p><p class="mt-2">This year, I built Ayyan Scribe to automate the work with an app I could run on my own device.</p></div>
</div>

## 2. Architecture

<ol class="flow not-prose" aria-label="Ayyan Scribe data flow">
  <li style="--tone:#1D4ED8"><span class="tag">Platform · input</span><strong>Audio input</strong><span class="detail">Capture after the user confirms, or an imported audio file (decoded with FFmpeg, not bundled)</span></li>
  <li style="--tone:#0F766E"><span class="tag">AI · inference</span><strong>Local Whisper transcription</strong><span class="detail">Speech chunker, then whisper.cpp on the CPU with a local model file</span></li>
  <li style="--tone:#1D4ED8"><span class="tag">Platform · storage</span><strong>Timestamped transcript</strong><span class="detail">One UTF-8 .txt per meeting, rewritten after every segment</span></li>
  <li style="--tone:#B45309"><span class="tag">Validation · review</span><strong>Search, summaries and tasks</strong><span class="detail">Rule-based findings, each linked to a transcript line</span></li>
</ol>

**Everything runs on the user's PC.** The README states that nothing is sent to a cloud service and that audio is never written to disk. The app's only network use is the explicit **Download model** button (and an optional, explicit FFmpeg download for audio import).

**Where the transcript lives.** Each meeting becomes one text file in a folder the user chooses (default `Documents\Teams Transcripts`). Names follow `YYYY-MM-DD_HHmm - Meeting Title.txt` in local time, and lines look like `[09:05:14] Participants: Welcome everyone.`

**How timestamps connect findings to text.** The dashboard keeps the `[HH:mm:ss]` timestamps. Decisions, key points and tasks each link to the supporting transcript line, so a reviewer can open the original wording instead of trusting a paraphrase.

**Rule-based, not generative.** Summaries and tasks come from rule-based extraction that quotes the transcript. Owners and due dates stay blank unless the text supports them. An optional deeper analysis can call a local OpenAI-compatible server on loopback; it is off unless the user sets one up, and every finding it returns must cite a real transcript line.

## 3. Engineering decisions

| Decision | Reason | Trade-off |
|---|---|---|
| Process audio on the device | Meeting audio never leaves the PC, and no audio is kept | Transcription speed depends on the laptop CPU; larger models can lag real time |
| Findings link to transcript lines | A reviewer can check any decision or task against what was actually said | Rule-based extraction misses nuance and leaves uncertain owners and dates blank |
| Rebrand to Ayyan Scribe, keep internal names | Existing installs keep their meetings and settings | The repository, executable and data folders still say `TeamsLocalTranscriber` |
| Start only after the user confirms | Capturing a meeting requires authorization and consent | Detection never starts a capture by itself unless auto-start is explicitly enabled |

**The rebrand.** The product name is Ayyan Scribe and the dashboard sidebar uses the short label *Ayyan*. The README documents that project, folder, executable and data-path names keep the original identifiers so existing installs keep their meetings and settings. In the source, the per-user settings and data folders are still named `TeamsLocalTranscriber`, and the installer replaces the older shortcuts with ones named for the new brand.

**When capture is incomplete.** Each meeting stores per-track diagnostics. If participant audio was verifiably missing, the meeting shows *No participant audio captured*, the transcript is marked `INCOMPLETE`, and only the microphone (Me) track has text. The dashboard Overview calls out meetings with incomplete capture. If an import is interrupted, it returns as *Interrupted* with a **Retry** button, and Retry restarts from the beginning.

## 4. Demo and validation

<figure>
  <div class="diagram"><img src="/images/ayyan/demo-dashboard.png" alt="Ayyan Scribe overview dashboard with fictional demo data: meeting counts, decisions with timestamp links, recent meetings and a capture-status warning." width="1900" height="1020" /></div>
<p class="not-prose -mt-4 mb-4 text-xs text-mute sm:hidden">Swipe sideways to see the full image.</p>
  <figcaption><strong>Demo data.</strong> Every meeting name, decision and time is invented. Look at the decisions panel, where each item carries a timestamp link back to its transcript line, and at the highlighted incomplete-capture warning above it.</figcaption>
</figure>

| Status | What |
|---|---|
| **Documented in the README** | Local Whisper.net CPU transcription; no audio written to disk; the file name format and `[HH:mm:ss]` timestamps; a WAV test mode that uses the same pipeline; a per-user installer |
| **Covered by unit tests in the repository** | File naming, chronological timestamped merging of the two tracks, and the branding assets. Tests are written for Windows (`net8.0-windows`), so I did not run them on my Mac and do not quote a test count |
| **Still needs validation** | Live Teams capture: the README says *not yet confirmed live*, and its 2026-12-03 test saw silence from per-process capture |
| **Still needs validation** | Speaker grouping: participant audio is one mixed stream, so speaker labels come from approximate acoustic grouping and can be wrong |
| **Still needs validation** | Telugu accuracy: marked *Experimental*; the README reports poor results on its benchmark clips |

The [public source for Ayyan Scribe](https://github.com/nikhil-kolasani/TeamsLocalTranscriber) is on my personal GitHub.

*Sources: the repository README (`main`, commit 00573eb) and its source and test files.*
