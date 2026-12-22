# Story Builder — Video & AI Production Planner

Plan video and AI stories from idea to production pack. Organize outlines, style, voice, cast, locations, and shots—then export as PDF, JSON, or a ready-to-use `.zip` pack.

**Live App:** https://mystorybuilder.vercel.app

## Multi-Tool Compatibility

**Compatible with:** `Google Flow & Antigravity` · `ChatGPT` · `Claude & Claude Code` · `Codex` · `Higgsfield` · `Runway / Kling / Seedance & more`

Exported Story Builder packs use open Markdown (`.md`), `shots.csv`, PDF, and JSON formats so your briefs stay portable across tools without lock-in. Step 10 also provides a collapsible **Use with your AI tool (Optional)** helper with ready-to-copy handoff prompts for each workflow (unzip the `.zip` pack into a local folder first when passing files to local coding or AI agents).

## Key Features

- **Guided 10-Step Planner**: Step-by-step wizard and all-sections view covering project type & series continuity, target platforms (`YouTube`, `Instagram`, `Facebook`, `TikTok`), aspect ratios (`16:9`, `9:16`, or dual-ratio), output resolution (`360p`, `720p`, `1080p`), duration presets + custom timing with per-clip ceiling math, and automatic scene-by-scene outline generation (including an optional **AI UGC Ad Producer** mode).
- **Step 5 — Style & Reference Video Formulas**: Configurable channel guardrails, visual style & cartoon presets, plus 5 reusable, generic Reference Video Formula presets covering pacing, framing, subtitle layout, and beat templates.
- **Step 6 — Voice & Delivery**: Dedicated voice tone/vibe, speed/words-per-second target, emotional delivery, accent/vocal notes, per-scene delivery cues, and Male / Female voice selection.
- **Steps 7 & 8 — Lightweight 3-Line Continuity Locks**: Uncluttered, collapsed-by-default 3-line optional lock panels for characters and locations (backward-compatible with older saved packs). Exports automatically generate look-neutral 4-panel medium-gray turnaround character sheet prompts (`00-cast.md`) with auto-built verbatim anchor strings, plus empty-set wide establishing location prompts (`01-locations.md`) with built-in Wide-Before-Tight and 180-degree axis rules.
- **Step 9 — Camera Movements**: 46 camera movement presets across 7 categories (`Pan/Tilt`, `Zoom/Lens`, `Dolly/Track`, `Physical Moves`, `Human Camera`, `Drone/Crane`, `Specials`) with a default one-move-per-shot rule keeping camera motion separate from subject action.
- **Step 10 — Export & AI Tool Handoffs**: Collapsible **Use with your AI tool (Optional)** panel with 5 selectable tabs and copy-paste prompts; exports a complete `.zip` production pack (primary action), formatted PDF brief, and portable JSON draft.
- **Storage, Sync & UX**: Guest browser storage (`localStorage`) + full `Export All Packs (.json)` / `Import Backup (.json)`, optional Google Sign-In with isolated per-account Firebase Firestore cloud sync (`users/{uid}/packs/{packId}`), Light / Dark / System themes, and installable PWA manifest & adaptive icon support (`site.webmanifest`).

## What's Inside the Exported `.zip` Pack

| File | Purpose |
| --- | --- |
| `README.md` | Project overview, execution notes, duration/resolution specs, and tool compatibility summary |
| `00-cast.md` | Cast profiles, verbatim anchor strings, 4-panel neutral-gray turnaround prompts, and pre-video QA checklists |
| `01-locations.md` | Location notes, empty-set wide establishing prompts (zero people), 180-degree axis rule, and Wide-Before-Tight checklists |
| `02-scene-NN.md` | Scene-by-scene scripts, beat timing, voice cues, and shot prompts with verbatim character anchors |
| `03-flow-agent.md` | Structured generation prompt sheet with 3-slot reference notes and pre-video QA gate |
| `shots.csv` | Shot-by-shot CSV table (`CLIP 001` ..) including `ref_1_character`, `ref_2_prop`, and `ref_3_location` reference slot mapping |
| `04-antigravity.md` | Local assembly checklist with pre-video QA gate, draft-pass verification, and duration checks |
| `questionnaire.json` | Portable project state ready for re-import into Story Builder |

## Run Locally

The web application lives inside `questionnaire/` and uses standard Node.js with zero external npm dependencies.

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or later recommended)
- Git

### Start the App

```bash
git clone https://github.com/sosivwi/Story-Builder.git
cd Story-Builder/questionnaire
npm start
```

Open `http://127.0.0.1:4173` in your browser.

### Build Static Bundle

```bash
cd questionnaire
npm run build
```

This runs `node build.js` and builds the standalone static bundle in `questionnaire/dist/`.

## Tech Stack

- **Frontend**: Vanilla HTML5, CSS3 (theme tokens for Light, Dark, and System modes + `site.webmanifest`), and modular client-side JavaScript (`questionnaire/public/`)
- **Client-Side Exporters**: Zero-dependency `.zip` pack generator (`packExporter.js`) and WinAnsi PDF 1.4 generator (`pdfClient.js`)
- **Local Server & Build Tooling**: Zero-dependency Node.js HTTP server (`questionnaire/server.js`) and static bundle builder (`questionnaire/build.js`)
- **Optional Auth & Cloud Storage**: Firebase Web SDK v11 (Firebase Authentication for Google Sign-In and Cloud Firestore via modular ESM imports in `firebaseSync.js`)
- **Hosting & Deployment**: Vercel static hosting (`questionnaire/vercel.json`)

## Contributing

Contributions, bug reports, and ideas are welcome!

- Read [CONTRIBUTING.md](./CONTRIBUTING.md) for local setup and Pull Request steps.
- Browse open issues or suggest improvements at https://github.com/sosivwi/Story-Builder/issues.

## Credits & Support

- Built by **Savvy Collectives**
- X: https://x.com/savycollectives
- Email: [sosivwi@gmail.com](mailto:sosivwi@gmail.com)
- Support this project: https://buymeamalt.com/@savvy

## License

Released under the [MIT License](./LICENSE).
