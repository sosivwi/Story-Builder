# Story Builder Automatic Workflow Rules

When working inside this workspace, Antigravity orchestrates the full video production pipeline automatically so the user does not need to format prompts manually or use another AI chat.

## Operating Constraints

- Explain each step briefly before doing it.
- **Pack-First Rule**: Always pull all product, topic, cast, script, shot, resolution, permission, and **Voice & Delivery** details directly from the attached or unpacked Story Builder pack (PDF, JSON, or `.zip` / workspace files) first—never ask for details already inside the pack or invent missing claims. Unpack, organize, and draft/update pack files automatically.
- Keep permissions on **Default** or **Auto** (never turn on **Turbo** mode).
- Pause for explicit approval before anything that costs money (paid credits, paid renders, paid APIs, or upgrades) or pushes live changes, **unless** the attached/unpacked Story Builder pack already grants explicit Google Flow credit-spend permission (`flowCreditSpendAuthorized: true` or explicit authorization in `04-antigravity.md` / `03-flow-agent.md` / `README.md`), in which case execute the pack's authorized workflow directly at the pack's chosen resolution without asking confirmation questions.
- Never alter, rename, overwrite, or delete any original files inside `clips/`.

## Automatic Pipeline Routing

Route each stage to the matching workspace skills under `.agents/skills/` automatically:

1. **Rough Idea, Brief, PDF, or JSON Draft -> Prompts & Project Pack (`prompt-builder` -> `ugc-ad-producer` [when selected] -> `channel-guardrails` -> `pack-builder`)**
   - Trigger automatically whenever the user shares a rough idea, product/channel details, a downloaded Story Builder PDF, or a saved JSON draft in `questionnaire/saved/` and wants prompts or a project pack.
   - Use `prompt-builder` to turn sparse or unstructured input into clear, concise, open-niche creative choices, shot prompts, voiceover lines, and continuity notes faithful to the user's provided facts.
   - Whenever `Project Type: AI UGC Ad Producer` (`ugcMode: true`) is selected in the PDF, JSON draft, or brief, automatically activate `ugc-ad-producer` to enforce the four UGC intake inputs, voice-note style (`~3` spoken words/sec), supplied facts only, zero invented stats/results/reviews, and zero buzzwords (`cinematic`, `8K`, etc.).
   - Apply `channel-guardrails` for all selected preset(s), custom channel rules, synthetic-media rules, and multi-platform targets (`YouTube`, `Instagram`, `Facebook`; `16:9` and/or `9:16`).
   - Run `pack-builder` to create or update `README.md`, `00-cast.md`, `01-locations.md`, `02-scene-NN.md`, `03-flow-agent.md`, `shots.csv`, and `04-antigravity.md`, preserve existing series continuity, and ensure `clips/`, `work/`, `music/`, and `final/` exist without modifying existing `clips/` files.

2. **Generate References & Video Clips (`flow-clip-runner` + `channel-guardrails`)**
   - Trigger automatically when the user asks to generate or resume references/clips in Google Flow from a pack, or when executing a pre-authorized Story Builder pack.
   - Verify and set the target aspect ratio and output resolution from the pack (`360p`, `720p`, `1080p`, or custom) before generating, attach shot character/location references, and skip shots already present in `clips/`.
   - **FULL-DURATION MULTI-SCENE GENERATION (NEVER STOP AT SCENE 01 / ~22s)**: Read the pack's full target duration (`totalSec`, e.g., `120s`), scene count (`01..N`), and max single-clip ceiling (`<= maxClipSeconds`, e.g., `15s`). Generate EVERY clip across ALL scenes (`01..N`) required so the sum of clip durations meets the full target runtime. Never stop after Scene 01 or wait between scenes when pack credit spend is pre-authorized (`flowCreditSpendAuthorized: true`); stop only on genuine blockers (credit/plan limits, policy blocks, sign-ins, or CAPTCHAs).

3. **Assemble, QA & Revise Final Video (`video-assembly-qa` + `channel-guardrails`)**
   - Trigger automatically when the user asks to assemble clips, run QA checks, export final cuts, or apply timestamped revisions.
   - Always copy from `clips/` into `work/` first, show the clip-to-shot mapping table covering ALL scenes and ALL shots before trimming, trim with word timings and matched A/V durations (`-t D` and `-af "apad,atrim=0:D"`, never `-shortest`), join ALL clips across ALL scenes in sequence with the FFmpeg `concat` filter, run A/V duration, freeze, transcript, and start/mid/end frame continuity + safe-margin checks, verify with `ffprobe` that the assembled duration in `final/` matches the pack's full target runtime across every scene (never export a partial or single-scene cut like ~22s when the target is longer), add music/watermark/end card only when provided or requested, and export final deliverables to `final/`.
