# Call

On a pong, kong or chow, tapping the caller's Seat moves the Turn there.

## Sub-features

- `call-move` moves the Turn to the tapped Seat.
- `call-continue` passes on from the caller.
- `call-own` passes the Turn to the next Seat when the current Seat is tapped.

## How to get to it (user POV)

- Tap a Seat during a Hand.

## Driving it with the built-in browser

Preconditions: a Hand started on Player 1, four Seats.

- **Move.** Tap Player 3 (top). Seat 2 is `current` with `15` or `14`.
- **Continue.** Tap the center. Seat 3 (left) is `current`.
- **Own.** Wait 3 seconds, tap the current Seat (left). Seat 0 (bottom) is `current` with a fresh `15` or `14`.

## Gotchas

- Tapping the current Seat is not a Call. It passes the Turn, the same as tapping the center.
