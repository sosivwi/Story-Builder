# Hosting & Publishing Story Builder Online

The Story Builder web app (`questionnaire/public/` and the built output `questionnaire/dist/`) is a **100% static, zero-dependency website**. Every visitor's drafts, saved packs, and Light/Dark/System theme preference stay isolated inside their own browser (`sessionStorage` / `localStorage`), and **Download PDF**, **Download Pack (.zip)**, and **Export JSON** all run client-side without requiring a backend server or Antigravity.

## Vercel Settings (Free Hobby Plan)

`questionnaire/vercel.json` is pre-configured with:
- **Framework Preset**: `Other` (`"framework": null`)
- **Root Directory**: `questionnaire`
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **SPA Rewrite**: `/(.*) -> /index.html`

> **Privacy Note**: `questionnaire/.vercelignore` excludes `saved/` so personal saved questionnaires stay local. Never upload `questionnaire/saved/`, `.agents/`, or local media folders (`clips/`, `work/`, `music/`, `final/`).

### Option 1: Deploy via Git (Vercel Dashboard — Free Hobby Plan)

1. Push your repository to GitHub, GitLab, or Bitbucket (keep `questionnaire/saved/` and media folders ignored or excluded if private).
2. In the Vercel Dashboard, click **Add New -> Project** and import the repository.
3. Set **Root Directory** to `questionnaire`, **Framework Preset** to `Other`, **Build Command** to `npm run build`, and **Output Directory** to `dist`.
4. Click **Deploy** (zero environment variables required).

### Option 2: Deploy from Folder with Vercel CLI (Free Hobby Plan)

1. Install or log in to the Vercel CLI (`npm i -g vercel`, then `vercel login`).
2. Inside `questionnaire/`, run `npm run build` to verify the `dist/` bundle locally.
3. Run `vercel` for a preview URL, or `vercel --prod` to publish to production on your free Hobby account.

## Other Zero-Config Static Hosts

- **Cloudflare Pages**: Root directory `questionnaire`, build command `npm run build`, build output directory `dist`.
- **Netlify**: Drag-and-drop `questionnaire/dist/` into Netlify Drop, or set base directory `questionnaire`, build command `npm run build`, publish directory `dist`.
- **GitHub Pages**: Publish the contents of `questionnaire/dist/`; relative `./` asset paths work cleanly at root or repository subpaths.

## Optional Local Workspace Mode

When you run the optional local Node server inside `questionnaire/` (`npm start`), the app detects `./api/health` and keeps saving local copies to `questionnaire/saved/` on your machine. When hosted online without `server.js`, it automatically runs in standalone browser mode for every visitor.
