---
'@joyful.tools/neob': patch
---

Refine popup and overlay transitions with eased 300ms openings and responsive 160ms closes. Keep closing movement and fading in sync for a smoother exit. Add directional scale and movement, preserve combobox exit animations, bound DropMenu item staggering, and respect reduced motion across dialogs, tooltips, and hover previews.

Keep Collapsible panels visible until their exits finish, avoid opacity resets when reopening Accordion panels, and coordinate disclosure height and content transitions. Keep closed disclosure content out of keyboard navigation. Remove overlapping DropMenu exit fades and apply the shared motion preferences to disclosure panels and HoverInfo.
