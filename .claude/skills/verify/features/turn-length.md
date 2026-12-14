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

## Gotchas

- Tapping a Seat while the box holds an invalid value starts the Hand with the old length and hides the error. Known issue.
