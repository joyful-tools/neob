---
'@joyful.tools/neob': patch
---

Fix OTPField getting stuck when retyping a digit or entering an invalid character. Clearing a digit keeps the others in place, and Backspace on an empty slot removes the previous digit. Full codes replace the entire field on paste or autofill, while shorter pastes overwrite from the focused slot.
