---
name: verify
description: Verify jishi, the mahjong turn countdown web app, by driving it in a browser at phone size the way a player would. Use after changing anything under src/ or index.html, when checking a pull request before merge, or when asked whether jishi works.
---

# Verify jishi

The surface is one web page tapped by players around a phone. The feature map in [features/](features/README.md) says what to drive and what proves it.

## Launch

Run from the checkout under test (the main folder, or a pull request's worktree). Install once with `npm ci`, then start your own server as a background task:

```bash
npm run dev -- --port 5199 --strictPort
```

Ready means the doctor below passes. Run it before the first `navigate`, or the page load can beat the server. If the port is taken, another run owns it. Pick another port and use it everywhere.

## Doctor

```bash
.claude/skills/verify/doctor.sh 5199 "$(git rev-parse --show-toplevel)"
```

It passes only when the listener on that port was started from that checkout and serves jishi. To check another worktree, pass its path as the second argument.

## Drive

Use the built-in browser tools (`mcp__Claude_Browser__*`).

1. `navigate` to `http://localhost:5199/jishi/`.
2. `resize_window` with `preset: "mobile"` (375x812).
3. Clear saved choices with `javascript_tool`: `localStorage.clear(); location.reload()`.
4. Tap with `computer` `left_click`, using a `ref` from `find` or coordinates from a fresh `screenshot`. Never change state from `javascript_tool`. After a resize or reload, take a `screenshot` before tapping by coordinate.

Handles:

- Table: `[data-seat="0"]` to `[data-seat="3"]`, `.center p` (hint), `.pause`, `[data-end]` (End Hand).
- Setup: `[data-count="3"]`, `[data-count="4"]`, `[data-seconds="10"]` (and 15, 20, 30), `.length input` (custom), `#length-error`, `[data-names]`, `dialog.names`.

The current Seat has `aria-current`. Each Seat has `data-place` (`bottom`, `right`, `top`, `left`). A paused table has `#app[data-paused]`. Time up is `html[data-time-up]`.

Read state with this read-only expression:

```js
JSON.stringify({
  seats: [...document.querySelectorAll('[data-seat]')].filter((b) => !b.hidden).map((b) => ({ seat: +b.dataset.seat, place: b.dataset.place, wind: b.querySelector('small').textContent, text: b.querySelector('.label > span').textContent, current: b.hasAttribute('aria-current') })),
  hint: document.querySelector('.center p').textContent,
  pause: document.querySelector('.pause').hidden ? null : document.querySelector('.pause').textContent,
  timeUp: document.documentElement.hasAttribute('data-time-up'),
  pressed: [...document.querySelectorAll('[aria-pressed="true"]')].map((b) => b.textContent),
  error: document.querySelector('#length-error').textContent,
  endHidden: document.querySelector('[data-end]').hidden,
  saved: { ...localStorage },
})
```

## Evidence

Write the state read before and after each tap to `.verify-evidence/<branch>-<date>/<feature>.md` at the main checkout root. Take a `screenshot` of each end state. Screenshots stay in the conversation only, so the state reads are the durable proof. Check `read_console_messages` with `onlyErrors: true` and record the result.

Also run the tests and the build:

```bash
npm test -- --exclude '.claude/**'
npm run build
```

Without `--exclude`, the main folder also runs the tests inside `.claude/worktrees/`.

A browser cannot prove sound, vibration, screen wake, home screen install or iPhone keyboard behaviour. Report those as unverified until someone tries them on a real phone.

## Cleanup

Stop only the server task you started, by its task id. Reset the viewport with `resize_window` `preset: "desktop"`. Keep `.verify-evidence/`.
