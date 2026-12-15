# Mines

A premium minesweeper puzzle game built with React and Vite. Mobile first, installable as a PWA, works offline, and stores everything locally.

## Features

- Beginner, Intermediate, Expert and Custom boards (5 to 50 rows and columns)
- Classic, Practice, Timed, Speedrun and Endless modes
- First-click safety, no-guess boards, chord reveal, question marks, mistake forgiveness
- Hints, pause, auto-pause, seeded games with shareable seed codes
- Daily challenge with calendar and streaks
- Statistics, SVG trend charts, history with filters and sorting
- 30+ achievements, XP levels and rank titles
- Themes, accent colors, tile styles, sound, haptics, left-handed layout
- Export and import of all data as JSON
- Installable PWA with offline support and update prompt

## Run locally

    npm install
    npm run dev

## Build and preview

    npm run build
    npm run preview

## Deploy to Cloudflare Workers

    npx wrangler login
    npm run deploy

The Worker serves the `dist` folder as static assets, with single-page-application fallback.

### Workers Builds (Git integration)

- Repository: jssrll01/minesweeperywrpsmydfbs
- Production branch: main
- Root directory: /
- Build command: npm run build
- Deploy command: npx wrangler deploy
- Environment variable: NODE_VERSION = 20
- The Worker name in the dashboard must be `mines` to match wrangler.jsonc

## Structure

    src/pages        one file per page
    src/components   ui, game and layout components
    src/hooks        reusable hooks, including the game engine hook
    src/lib          engine, solver, storage, scoring and helpers
    src/store        data, toast, confirm and game contexts
    src/styles       design tokens and component styles
    public           manifest, service worker, icons, headers
    scripts          icon generator

## Icons

    python3 scripts/make_icons.py

Uses cairosvg or rsvg-convert when available, and a built-in pure Python renderer otherwise.

## Data

All data lives in localStorage under the key `mines.data`, with a schema version, validation and migration. Corrupt data is backed up and replaced with defaults.

## Protection notice

Right-click, text selection, pinch zoom and developer-tool shortcuts are disabled. These are deterrents only and cannot fully prevent inspection of a client-side web app.

## Releasing

Bump `VERSION` in `public/sw.js` when you ship changes so installed clients refresh their caches.
