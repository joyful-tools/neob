---
'@joyful.tools/neob': patch
---

Prevent `VirtualizedViewport` from jumping back to an earlier scroll position when row measurements finish after a fast scroll. The last row stays visible and the bottom fade clears when you reach the end.
