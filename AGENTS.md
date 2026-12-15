# Story Builder Automatic Workflow Rules

When working inside this workspace, Antigravity orchestrates the full video production pipeline automatically so the user does not need to format prompts manually or use another AI chat.

## Operating Constraints

- Explain each step briefly before doing it.
- **Pack-First Rule**: Always pull all product, topic, cast, script, shot, and **Voice & Delivery** details directly from the attached or unpacked Story Builder pack (PDF, JSON, or `.zip` / workspace files) first—never ask for details already inside the pack or invent missing claims. Unpack, organize, and draft/update pack files automatically.
- Keep permissions on **Default** or **Auto** (never turn on **Turbo** mode).
- Pause for explicit approval before anything that costs money (paid credits, paid renders, paid APIs, or upgrades) or pushes live changes.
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
   - Trigger automatically when the user asks to generate or resume references/clips in Google Flow from a pack.
   - Verify and set the target aspect ratio before generating, attach shot character/location references, skip shots already present in `clips/`, work one scene at a time, report credits/retakes/issues for approval between scenes, and stop immediately on credit/plan limits, policy blocks, logins, or CAPTCHAs.

3. **Assemble, QA & Revise Final Video (`video-assembly-qa` + `channel-guardrails`)**
   - Trigger automatically when the user asks to assemble clips, run QA checks, export final cuts, or apply timestamped revisions.
   - Always copy from `clips/` into `work/` first, show the clip-to-shot mapping table before trimming, trim with word timings and matched A/V durations (`-t D` and `-af "apad,atrim=0:D"`, never `-shortest`), join with the FFmpeg `concat` filter, run A/V duration, freeze, transcript, and start/mid/end frame continuity + safe-margin checks, add music/watermark/end card only when provided or requested, and export deliverables to `final/`.
