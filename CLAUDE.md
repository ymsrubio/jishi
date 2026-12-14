## Agent skills

### Issue tracker

Issues and specs live in GitHub Issues on ymsrubio/jishi. See `docs/agents/issue-tracker.md`.

### Triage labels

The seven default labels. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context. See `docs/agents/domain.md`.

### External peers

host-only: reviews never call an external AI CLI. See `docs/agents/cross-model.json`.

## Commands

- Run: `npm run dev` (serves http://localhost:5173/jishi/)
- Test: `npm test`
- Type-check and build: `npm run build`

## Pull requests

PRs merge with "Rebase and merge" only, so `main` stays a straight line.

- Run issues that touch the same files one at a time. Start the next after the previous PR is merged.
- If a branch falls behind, rebase it on `main`. Do not merge `main` or another branch into it. Push the rebased branch with `--force-with-lease`.
