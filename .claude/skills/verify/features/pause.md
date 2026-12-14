# Pause and resume

A button stops the Countdown and carries on from the same number.

## Sub-features

- `pause-freeze` holds the number.
- `pause-ignore` ignores Seat and center taps.
- `pause-resume` continues on the same Seat.

## How to get to it (user POV)

- Press `Pause` during a Hand.

## Driving it with the built-in browser

Preconditions: a Hand started on Player 1.

- **Freeze.** Tap `Pause`, note the number, wait 3 seconds. The number is unchanged, `pause` is `Resume`, the hint is `Paused`.
- **Ignore.** Tap Player 3, then the center. Seat 0 stays `current` with the same number.
- **Resume.** Tap `Resume`, wait 2 seconds. The number has dropped from where it stopped.

## Gotchas

- `End Hand` still works while paused.
