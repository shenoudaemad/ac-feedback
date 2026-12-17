# changelog

## v1.0.0 — 2026-12-17

First release.

- A street-canyon model where air conditioners heat the air they stand in, and the warmer air raises their own load.
- The fixed point is solved by bisection, so the street temperature is the one where the dumped heat is exactly what the air carries away.
- Two drawings: the loop's equilibrium (the load curve meeting the identity) and how the rise collapses as the wind picks up.
- Five streets to try: calm, open, a heatwave, every flat cooled, half the flats.
- `model.py` runs the same model from the command line; `verify.py` checks the energy balance, the fixed point and the monotonicity.
