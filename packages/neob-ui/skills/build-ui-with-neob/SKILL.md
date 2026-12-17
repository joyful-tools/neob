---
name: build-ui-with-neob
description: Build or review React interfaces in projects using @joyful.tools/neob. Select existing neob components for forms, actions, overlays, navigation, feedback, and layout before adding custom UI behavior. Skip projects that do not use neob.
---

Use the installed release as the API reference. Do not rely on remembered props
or examples from a different release.

1. Locate the neob package used by the application or workspace being edited.
   Its npm name is `@joyful.tools/neob`; the GitHub Packages alias is
   `@joyful-tools/neob`. Follow workspace resolution when multiple versions are
   installed. When working in the neob repository, use `packages/neob-ui`.
2. Read that package's `COMPONENTS.md` to map the requested behavior to existing
   components. Choose the most specific suitable component, and compose existing
   components when several behaviors are needed. Follow the catalog's distinctions
   between similar alternatives.
3. Read relevant sections of `USAGE.md` and the linked canonical story source.
   Check exact props in `dist/index.d.ts` or the component's granular declaration.
   In the library repository, check source instead. Stories include test fixtures
   and repository imports; application code uses the public parent component API.
4. Use public variants and semantic tokens before custom styling. Keep stylesheet,
   provider, field structure, and Action setup consistent with `USAGE.md`.
5. Before finishing, check newly added custom controls and interactions against
   the catalog. Replace covered behavior with the appropriate neob component.
   If custom behavior is needed, explain the actual capability gap. Do not force
   unrelated layout or domain logic into a library component.

If an older installed release lacks the catalog, inspect its README, USAGE, and
declarations. Do not install a newer release or change dependencies solely to
follow this skill. Run the consuming project's normal checks for the change.
