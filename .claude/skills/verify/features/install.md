# Install and offline

The app can be added to the home screen, opens offline and keeps the screen on during a Hand.

## Sub-features

- `install-manifest` serves a manifest and icons under `/jishi/`.
- `install-offline` loads with the server stopped.

## How to get to it (user POV)

- The browser's add-to-home-screen menu.

## Driving it with the built-in browser

Preconditions: `npm run build` has run. The built-in browser cannot register a service worker, so the offline step uses headless Chrome.

- **Offline.** With nothing on port 4199, run `node .claude/skills/verify/offline.mjs` from the checkout. It prints `OK` after it stops the server and reloads the page.
- **Manifest.** Run `npm run preview -- --port 4199 --strictPort` as a background task. `curl -sf http://localhost:4199/jishi/manifest.webmanifest` returns `"name": "jishi"`, and each icon it lists returns 200. Stop the task by its id.

## Gotchas

- Home screen install and screen wake need a real phone.
- On a very slow connection just after a deploy the app can fail to load. Known issue.
