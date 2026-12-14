# Time-up alert

At zero the phone beeps, vibrates where it can, and the screen turns red.

## Sub-features

- `alert-red` turns the screen red at zero.
- `alert-clear` clears on the next Turn or End Hand.
- `alert-paused` shows no alert while paused.

## How to get to it (user POV)

- Let a Countdown run out.

## Driving it with the built-in browser

Preconditions: `10` chosen under Turn Length, then a Hand started on Player 1.

- **Red.** Wait 10 seconds, then 1 more. `timeUp` is true, the current Seat reads `0`, and a screenshot shows red.
- **Paused.** Tap `Pause`. `timeUp` is false and the screen is not red. Tap `Resume`. `timeUp` is true again.
- **Clear.** Tap the center. `timeUp` is false.

## Gotchas

- The beep and vibration cannot be proven in a browser.
