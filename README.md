# Story Builder

Turn a rough video or AI story idea into a complete, ready-to-use production pack (`.zip` and PDF) with your outline, style, cast, locations, and shot plan in 10 simple steps.

**Live Demo:** https://mystorybuilder.vercel.app

## Key Features

- **10-Step Pack Planner**: Guided step-by-step wizard and all-sections view covering project & series continuity, platforms & aspect ratios, duration & shot limits, topic & outline, visual style & guardrails, voice & delivery, cast, locations, camera movements, and final review.
- **Multi-Platform 16:9 / 9:16 / Dual-Ratio Support**: Built-in presets and placement toggles for YouTube, Instagram, Facebook, and TikTok, plus selectable output resolutions (`360p`, `720p`, `1080p`).
- **Auto Scene-by-Scene Outline**: Turns a short idea or topic pillar into structured scene beats scaled to your target runtime, scene count, and per-clip ceiling (with an optional AI UGC Ad Producer mode).
- **Style, Voice, Cast & Location Continuity**: Reusable cartoon visual style presets, 46 camera movements across 7 categories (with a default one-move-per-shot rule), Male/Female voice & delivery settings, and locked character/location anchors.
- **`.zip` Production Pack, PDF & JSON Exports**: Export a complete production folder (`README.md`, `00-cast.md`, `01-locations.md`, `02-scene-NN.md`, `03-flow-agent.md`, `shots.csv`, `04-antigravity.md`, and `questionnaire.json`), a formatted PDF summary, or portable JSON drafts and full backups.
- **Guest Local Storage + Optional Google Sign-In Cloud Sync**: Works completely offline/as a guest in browser `localStorage` (zero login required), with optional Google Sign-In and automatic Firebase Firestore sync (`users/{uid}/packs/{packId}`) across devices.
- **Light, Dark & System Modes**: Responsive layout across desktop, tablet, and mobile viewports with smooth Light, Dark, and System theme switching.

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

This runs `node build.js`, generating the standalone static bundle in `questionnaire/dist/`.

## Tech Stack

- **Frontend**: Vanilla HTML5, CSS3 (CSS custom properties for Light/Dark/System themes), and modular client-side JavaScript (`questionnaire/public/`)
- **Client-Side Exporters**: Zero-dependency `.zip` pack generator (`packExporter.js`) and WinAnsi PDF 1.4 generator (`pdfClient.js`)
- **Local Server & Build Tooling**: Zero-dependency Node.js HTTP server (`questionnaire/server.js`) and static bundle builder (`questionnaire/build.js`)
- **Optional Auth & Cloud Storage**: Firebase Web SDK v11 (Firebase Authentication for Google Sign-In and Cloud Firestore via modular ESM imports in `firebaseSync.js`)
- **Hosting & Deployment**: Vercel (`questionnaire/vercel.json`)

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
