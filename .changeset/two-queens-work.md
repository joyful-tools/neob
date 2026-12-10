---
'@joyful.tools/neob': patch
---

Restore DropMenu's staggered scale-in on every open. Items pop in from zero with a slight overshoot, 60ms apart for short menus. Long menus keep a bounded delay, and reduced motion skips the animation.
