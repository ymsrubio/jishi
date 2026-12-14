# jishi

A mahjong turn countdown for three or four players on one shared phone.

Published at https://ymsrubio.github.io/jishi/

## Commands

Needs Node.js 22.12 or newer (odd-numbered releases such as 23 and 25 are not supported by the test runner).

Install:

```bash
npm ci
```

Run the development server, then open http://localhost:5173/jishi/:

```bash
npm run dev
```

Run the tests:

```bash
npm test
```

Type-check and build into `dist/`:

```bash
npm run build
```

Serve the build at http://localhost:4173/jishi/:

```bash
npm run preview
```

## Deploy

Every push to `main` runs the tests, builds, and publishes to GitHub Pages (`.github/workflows/deploy.yml`).
