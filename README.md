# Go Physio — Zero-Backend Home Exercise App

A fast, zero-backend physiotherapy exercise prescription web app built for WhatsApp sharing and free static hosting on **GitHub Pages** (`https://nisarg0.github.io/go-physio/`).

## Features
- **Physiotherapist Builder (`/`):** Enter patient name, tick from **20 curated exercises** (10 Frozen Shoulder + 10 Knee Rehab) or apply 1-tap starter templates, adjust sets/reps/hold/side inline, and tap **Share on WhatsApp**.
- **Minimal View-Only Patient Page (`/#/<patient-name>?d=...`):** Zero sign-up, zero login, zero tracking. Shows only the prescribed exercises, side, sets/reps, hold time, and a prominent **Play Video** button.
- **20 Bundled Vertical SVG Animations:** Anatomically proportioned, mobile-portrait clinical loops with Play/Pause, `0.5× Slow`, Guides toggle, dynamic hold-time sync, and Screen Wake Lock—all bundled directly inside the static site (~40 KB gzipped).

## Project Files
- `index.html` — Single entry point serving both Doctor Builder and Patient View
- `app/app.js`, `app/codec.js`, `app/styles.css` — UI, stateless link codec, and mobile-first styles
- `animations/engine.js`, `animations/shoulder.js`, `animations/knee.js` — Parametric vertical SVG animation engine & all 20 animations
- `animations/gallery.html` — Standalone 20-animation preview gallery
- `data/exercises.json`, `data/templates.json`, `data/bundle.js` — Locked 20-exercise catalog & starter templates
- `docs/` — Product spec, UX analysis, competitor research, and video sourcing notes

## Deploy to GitHub Pages (`nisarg0`)
1. Create a public GitHub repo named **`go-physio`** under `https://github.com/nisarg0`.
2. Push this folder to `main`:
   ```bash
   git init
   git add .
   git commit -m "Initial Go Physio MVP (20 vertical animations + WhatsApp links)"
   git branch -M main
   git remote add origin https://github.com/nisarg0/go-physio.git
   git push -u origin main
   ```
3. In GitHub repo **Settings → Pages**, set **Source: Deploy from a branch**, **Branch: `main` / `(root)`**, and save.
4. Your app will be live at **`https://nisarg0.github.io/go-physio/`** within ~1 minute!
