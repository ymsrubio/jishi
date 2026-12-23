# Turn Length

Before a Hand, pick 10, 15, 20, 30 or a custom number of seconds.

## Sub-features

- `length-preset` uses a Preset.
- `length-custom` uses a typed value.
- `length-invalid` rejects values outside 1 to 600.
- `length-saved` survives a reload.

## How to get to it (user POV)

- The setup screen, before any Hand.

## Driving it with the built-in browser

Preconditions: baseline.

- **Preset.** Tap `20`. `pressed` includes `20` and `saved` has `jishi.turnSeconds` of `20`.
- **Custom.** Tap the Custom box, type `45`, press Return. Reload. The box reads `45`. Start a Hand and the Seat reads `45` or `44`.
- **Invalid.** After `End Hand`, type `700`, press Return. `error` reads `Use 1 to 600 whole seconds` and `saved` still has `45`.
- **Invalid, then a Seat.** Type `0` and tap a Seat without pressing Return. `endHidden` stays `true` and `error` stays. Fix the value, clear it or tap a Preset, and the next Seat tap starts the Hand.

## Gotchas

- An invalid value is never saved. Clearing the box brings back the last valid Turn Length.
