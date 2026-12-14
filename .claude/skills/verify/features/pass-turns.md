# Pass turns

Tapping a Seat starts a Hand with that Seat as Dealer. Each later tap on the center or empty space passes the Turn to the next Seat with a fresh 15 second Countdown.

## Sub-features

- `turn-start` starts a Hand on the tapped Seat.
- `turn-winds` shows each Seat's wind, East on the Dealer's.
- `turn-pass` moves to the next Seat in mahjong order.
- `turn-countdown` counts down and stops at 0.
- `turn-end` returns to setup.

## How to get to it (user POV)

- Tap any Seat before a Hand.

## Driving it with the built-in browser

Preconditions: baseline, four Seats.

- **Start.** Tap Seat 1 (bottom). It is `current` and reads `15` or `14`, the hint starts `Tap here to pass the Turn`, and `endHidden` is false.
- **Winds.** Seats 0 to 3 have `wind` `東 East`, `南 South`, `西 West`, `北 North`, including the `current` one. Passing, Calls and Pause do not change them.
- **Pass.** Wait 3 seconds, then tap the center. Seat 2 (right) is `current` with a fresh `15` or `14`.
- **Wrap.** Tap the center three more times. Seat 1 is `current` again.
- **Countdown.** Wait 10 seconds, then 6 more. The current Seat reads `0` and the Turn has not moved.
- **End.** Tap `End Hand`. No Seat is `current`, every `wind` is empty and `endHidden` is true.
- **New Dealer.** Tap Seat 3 (top). Its `wind` is `東 East` and Seat 1's is `西 West`. With three Seats there is no `北 North`.

## Gotchas

- The Countdown keeps running between tool calls, so expect a value a second or two under 15. Assert the range, not an exact number.
- A browser `wait` is at most 10 seconds.
