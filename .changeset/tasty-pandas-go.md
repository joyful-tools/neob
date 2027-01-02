---
'@joyful.tools/neob': major
---

Align the `toast` API with standard React toast libraries (such as Sonner) and remove the blue `info` variant.

- Make `toast(title, options)` directly callable for neutral notifications, removing `toast.custom(...)` and `toast.info(...)`.
- Return the created toast `id` from `toast(...)`, `toast.success(...)`, `toast.error(...)`, and `toast.warning(...)`.
- Expose `toast.dismiss(id?)` to dismiss a specific toast or all active toasts without importing `sonner` directly.

**Migration:** Replace `toast.custom(title, options)` and `toast.info(title, options)` with `toast(title, options)`.
