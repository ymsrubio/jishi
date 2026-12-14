# Choose seats

Before a Hand, the table picks three or four Seats, and the phone remembers it.

## Sub-features

- `seats-default` starts with four Seats.
- `seats-three` shows three Seats.
- `seats-saved` keeps the choice after a reload.

## How to get to it (user POV)

- Open the page, or press `End Hand` during a Hand.

## Driving it with the built-in browser

Preconditions: baseline.

- **Default.** Read state. Four Seats read `Player 1` to `Player 4`, and `endHidden` is true.
- **Three.** Tap `3 Seats`. Three Seats remain at `bottom`, `right`, `left`, and `saved` has `jishi.seatCount` of `3`.
- **Saved.** Reload the page. Three Seats remain.

## Gotchas

- `localStorage` is per port, so an earlier run on the same port leaks its choice. Clear it first.
