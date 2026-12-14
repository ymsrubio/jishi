# Pass turns

Tapping a Seat starts a Hand with that Seat as Dealer. Each later tap on the center or empty space passes the Turn to the next Seat with a fresh 15 second Countdown.

## Sub-features

- `turn-start` starts a Hand on the tapped Seat.
- `turn-pass` moves to the next Seat in mahjong order.
- `turn-countdown` counts down and stops at 0.
- `turn-end` returns to setup.

## How to get to it (user POV)

- Tap any Seat before a Hand.

## Driving it with the built-in browser

Preconditions: baseline, four Seats.

- **Start.** Tap Seat 1 (bottom). It is `current` and reads `15` or `14`, the hint starts `Tap here to pass the Turn`, and `endHidden` is false.
- **Pass.** Wait 3 seconds, then tap the center. Seat 2 (right) is `current` with a fresh `15` or `14`.
- **Wrap.** Tap the center three more times. Seat 1 is `current` again.
- **Countdown.** Wait 10 seconds, then 6 more. The current Seat reads `0` and the Turn has not moved.
- **End.** Tap `End Hand`. No Seat is `current` and `endHidden` is true.

## Gotchas

- The Countdown keeps running between tool calls, so expect a value a second or two under 15. Assert the range, not an exact number.
- A browser `wait` is at most 10 seconds.
