---
'@joyful.tools/neob': minor
---

Replace the default ink-blue accent with a neutral gunmetal and brushed titanium theme across light and dark modes.

- Switch `--neob-accent` to a neutral gunmetal (`oklch(38% 0.008 260)`) with inverted high-contrast primary polarity (`38%` gunmetal with crisp white text and `10%` ink border/cel shadow in light mode; `88%` brushed titanium with dark ink in dark mode).
- Tone down `--neob-action-gradient` for a subtler modern sheen and ground dark-mode secondary controls (`--control`) at `oklch(31% 0 0)` with light ink so Primary, Secondary (`subtle`), and Ghost maintain a clear visual hierarchy.
- Unify `--muted` with `--control` so segmented tabs, button group inactive segments, and meter/slider/switch tracks share one secondary surface.
- Remove the 2px vertical end-line marker (`--indicator-edge`) from `Meter` now that the indicator fill contrasts directly against the track.
