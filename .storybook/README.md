# Storybook authoring

Organize pages by the job of the component, not its source directory. The sidebar order lives in `preview.tsx`; pages are alphabetical within each group and examples follow source order.

| Group        | What belongs here                                           |
| ------------ | ----------------------------------------------------------- |
| Foundations  | Color roles, branding, and scoped themes                    |
| Actions      | Buttons, connected actions, and inline confirmation         |
| Inputs       | Editing values and selecting options                        |
| Navigation   | Moving between pages, views, and destinations               |
| Data Display | Structured content, metadata, and collaborator presence     |
| Feedback     | Status, loading, notices, and notifications                 |
| Overlays     | Dialogs, popovers, tooltips, and rich previews              |
| Layout       | Scrolling, resizing, sticky positioning, and virtualization |
| Effects      | Reusable visual CSS treatments                              |
| Compositions | Complete screens and patterns combining components          |
| Experiments  | Exploratory components and treatments                       |

## Choosing examples

Start with the smallest useful example. Add a story when it teaches a different task, composition, interaction model, or meaningful state such as loading, validation, or disabled access. Compare small appearance differences such as sizes, colors, and icon placement in one story.

Every page needs `parameters.docs.description.component` explaining what the component does and how its public pieces fit together. Every story needs `parameters.docs.description.story` explaining when to use that example and what to try. Keep examples accurate, use real labels and data, and make the rendered controls work with interactions disabled. Use `args` for configurable inputs and pass them to the component instead of silently overriding them.

Compositions that define a local helper must say so; readers should be able to distinguish a copyable pattern from a published component. Add `tags: ['autodocs']` so the explanation and source are available together. Examples using fixed positioning or page scrolling need `parameters.docs.story.inline: false` and a suitable height to isolate their viewport on the docs page.

## Interaction coverage

Put regression checks in the relevant useful story’s `guardPlay` callback. Use named `step` groups for multiple scenarios. Do not create a second story with the same render just to hold another test, and do not leave test fixtures or cleanup diagnostics as the example’s only content.

Prefer accessible queries and observable outcomes. Wait for the actual state with `waitFor` rather than a fixed delay. Restore changed viewport sizes, theme classes, media queries, and global state so another example starts cleanly.

Before reorganizing or consolidating tests, record `bun run storybook:test:coverage`. Run it again afterward and compare statements, branches, functions, and lines, including the affected files. Keep existing checks when merging stories; a smaller story count must not reduce component coverage. Run `bun run lint`, `bun run typecheck`, and `bun run storybook:build` before finishing.
