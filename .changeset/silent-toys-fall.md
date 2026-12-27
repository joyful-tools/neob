---
'@joyful.tools/neob': patch
---

Skip intro animations when components mount with an initial active, open, or prefilled state.

- Tabs (segmented and subtle variants) now render their initial selection immediately and only animate entry when transitioning from an unselected state to a selected state.
- Dialog, AlertDialog, ConfirmDialog, GlobalDialogBackdrop, Tooltip, HoverPreview, Select, and auto-resizing InputArea now render initial open or prefilled states without entrance animations.
