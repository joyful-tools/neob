# @joyful.tools/neob

## 3.0.0

### Major Changes

- [`d69062e`](https://github.com/joyful-tools/neob/commit/d69062ebd016d904ab75f6bbe30a163cae4cdb3c) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Align the `toast` API with standard React toast libraries (such as Sonner) and remove the blue `info` variant.

  - Make `toast(title, options)` directly callable for neutral notifications, removing `toast.custom(...)` and `toast.info(...)`.
  - Return the created toast `id` from `toast(...)`, `toast.success(...)`, `toast.error(...)`, and `toast.warning(...)`.
  - Expose `toast.dismiss(id?)` to dismiss a specific toast or all active toasts without importing `sonner` directly.

  **Migration:** Replace `toast.custom(title, options)` and `toast.info(title, options)` with `toast(title, options)`.

## 2.9.0

### Minor Changes

- [`424661c`](https://github.com/joyful-tools/neob/commit/424661cb0e69a6f617da8f69948095b0be5a0782) Thanks [@web-flow](https://github.com/web-flow)! - Replace the default ink-blue accent with a neutral gunmetal and brushed titanium theme across light and dark modes.

  - Switch `--neob-accent` to a neutral gunmetal (`oklch(38% 0.008 260)`) with inverted high-contrast primary polarity (`38%` gunmetal with crisp white text and `10%` ink border/cel shadow in light mode; `88%` brushed titanium with dark ink in dark mode).
  - Tone down `--neob-action-gradient` for a subtler modern sheen and ground dark-mode secondary controls (`--control`) at `oklch(31% 0 0)` with light ink so Primary, Secondary (`subtle`), and Ghost maintain a clear visual hierarchy.
  - Unify `--muted` with `--control` so segmented tabs, button group inactive segments, and meter/slider/switch tracks share one secondary surface.
  - Remove the 2px vertical end-line marker (`--indicator-edge`) from `Meter` now that the indicator fill contrasts directly against the track.

### Patch Changes

- [`1d7043c`](https://github.com/joyful-tools/neob/commit/1d7043c3f844aa180ea120dcfc3a98833a4adbf3) Thanks [@web-flow](https://github.com/web-flow)! - Skip intro animations when components mount with an initial active, open, or prefilled state.

  - Tabs (segmented and subtle variants) now render their initial selection immediately and only animate entry when transitioning from an unselected state to a selected state.
  - Dialog, AlertDialog, ConfirmDialog, GlobalDialogBackdrop, Tooltip, HoverPreview, Select, and auto-resizing InputArea now render initial open or prefilled states without entrance animations.

## 2.8.0

### Minor Changes

- [`3c262ed`](https://github.com/joyful-tools/neob/commit/3c262eda4f8059300179a360467c3546072e4abc) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Add neob-agent-setup to install project instructions and a reusable UI skill that reads the installed release's guidance. Ship a generated component catalog and canonical Storybook examples, validate usage examples against the public API, and check documentation freshness during builds. Include the missing Slider granular import.

### Patch Changes

- [`1fd2d0b`](https://github.com/joyful-tools/neob/commit/1fd2d0b6d823f31890bb29fd2689bc5944048131) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Fade the segmented tab highlight and its selected text in and out together over 120 ms when choosing or clearing a selection. Preserve the moving text mask between selected tabs, align the next selection before it appears, and respect reduced motion.

- [`3c262ed`](https://github.com/joyful-tools/neob/commit/3c262eda4f8059300179a360467c3546072e4abc) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Match Select and Combobox popup corners to their control size, and use the standard input radius for dropdown menus and popovers so attached surfaces look consistent.

- [`3c262ed`](https://github.com/joyful-tools/neob/commit/3c262eda4f8059300179a360467c3546072e4abc) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Animate overlapping Select menus from the control bounds, with a smooth transition in the selected label's size and position. Preserve readable text, reversible closing, reduced-motion support, and viewport-aware fallback placement. Resolve labels from composed options so the closed control and menu show the same label.

- [`869a853`](https://github.com/joyful-tools/neob/commit/869a853dc444e1213f4a8c141b6ebc5f247b3ab4) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Use consistent 1px component borders to match the switch while preserving the existing cel shadows. Update joined controls, tab label alignment, and Storybook examples for the thinner outlines.

- [`869a853`](https://github.com/joyful-tools/neob/commit/869a853dc444e1213f4a8c141b6ebc5f247b3ab4) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Restore the previous near-black focus rings in light mode while preserving accent-colored focus rings in dark mode.

  Align focus rings with 1px component borders so adjacent button segments no longer show through at the focused edge.

- [`3c262ed`](https://github.com/joyful-tools/neob/commit/3c262eda4f8059300179a360467c3546072e4abc) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Show tooltip arrows by default and subtly round their tips and joins while preserving a continuous fill and border. Pass `showArrow={false}` to keep the arrow hidden.

## 2.7.1

### Patch Changes

- [`ff8ab58`](https://github.com/joyful-tools/neob/commit/ff8ab5851df0cdf6bb44740a5772c645997d8bde) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Reveal the selected text color as the segmented tab highlight moves across labels and icons, instead of fading the text when selection changes. Keep the label positions fixed during the animation and preserve a single accessible, interactive set of tabs.

- [`ff8ab58`](https://github.com/joyful-tools/neob/commit/ff8ab5851df0cdf6bb44740a5772c645997d8bde) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Align slider reference ticks with edge-aligned thumbs and right-to-left layouts. Keep the marks aligned when the control or thumb is resized.

## 2.7.0

### Minor Changes

- [`250bfdd`](https://github.com/joyful-tools/neob/commit/250bfdd7577fd1914aad23f25b929f075b1914c3) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Keep tooltips open while button actions run and add an opt-in showArrow prop. The arrow and tooltip share a continuous gradient and outline that follows their corner radii, including pill and elliptical shapes, and updates during resizing, flips, and shifts near viewport edges.

### Patch Changes

- [`e4ad854`](https://github.com/joyful-tools/neob/commit/e4ad85494252c41449a9b505ce8fb73f69ae988c) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Keep segmented tab outlines attached to the selected background during touch navigation. Animate a single bordered highlight while keeping its gradient and grain anchored to the tab list.

- [`0ff055a`](https://github.com/joyful-tools/neob/commit/0ff055ab69f8bfcaa34c08ddef6154112755d0a8) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Keep hovered tooltips open when a button action finishes before the browser delivers its blur event, preventing flicker after quick or repeated actions.

- [`8624d68`](https://github.com/joyful-tools/neob/commit/8624d68318985f7495af0e47df4da52a09aeffd9) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Restore neutral pagination buttons and the raised bottom edge beneath the page selector so the controls form a continuous strip. Replace inset shadows on the page and page-size dropdowns with the same raised treatment.

- [`e4ad854`](https://github.com/joyful-tools/neob/commit/e4ad85494252c41449a9b505ce8fb73f69ae988c) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Reset force-open HoverPreview positioning to its trigger when the pointer leaves, and use the default cursor so text triggers do not show a caret.

- [`19740fa`](https://github.com/joyful-tools/neob/commit/19740fa74293b23989c1ebdf849feb76348984bc) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Keep gradients and grain anchored as meters, sliders, switches, loading bars, segmented tabs, and HoverInfo animate.

## 2.6.1

### Patch Changes

- [`bd0c78b`](https://github.com/joyful-tools/neob/commit/bd0c78b6a1c358863110db42398f96ffbde7b8df) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Darken the edge at the end of a partial meter fill in dark mode. It follows the active theme's indicator color. The outer track outline and light mode are unchanged.

## 2.6.0

### Minor Changes

- [`5df380d`](https://github.com/joyful-tools/neob/commit/5df380d577935d8a0205c88617691876b66a66bd) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Add subtle gradients and fine grain to themed surfaces and filled controls without changing their base colors. Customize or disable the layers with `--neob-surface-gradient`, `--neob-action-gradient`, and `--neob-grain`. Set all three to `none` for flat fills. Printing and forced colors skip the finish automatically.

### Patch Changes

- [`cbd0009`](https://github.com/joyful-tools/neob/commit/cbd00095908d5f6138ff0b0eded756e6c8642d36) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Prevent `VirtualizedViewport` from jumping back to an earlier scroll position when row measurements finish after a fast scroll. The last row stays visible and the bottom fade clears when you reach the end.

- [`8d7db79`](https://github.com/joyful-tools/neob/commit/8d7db794f8333b6fbae66934fc47871c2b387792) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Keep animated link underlines straight and close to the label, even when a rounded link button stretches to match taller controls.

- [`d051456`](https://github.com/joyful-tools/neob/commit/d05145635997c4f506c2c3eb7e224b2ae5307248) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Keep partial meter fills proportional even at tiny values. Use an accent-colored endpoint instead of a black divider and keep progress visible in forced colors. Meters, sliders, and loading bars share the same dark outline as other controls in both modes. Customize the endpoint with `--indicator-edge` and the outlines with `--track-edge`. Improve dark-mode contrast for slider ticks, resize handles, and separators.

## 2.5.0

### Minor Changes

- [`eebb54e`](https://github.com/joyful-tools/neob/commit/eebb54e96ccd31ff06972b26237eb10768c6c7c5) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Coordinate light and dark themes through shared surface, accent, field, and container roles, with a restrained ink-blue default accent. Set `--neob-accent` on `:root` or a `neo-theme-root` wrapper to recolor actions, selected controls, and focus together. Dark page and card surfaces remain neutral. Customize any semantic role or palette source, with independent light and dark values. Selects and comboboxes share the recessed field treatment with text inputs; overlays, tables, and neutral controls follow their shared semantic roles. Buttons, tabs, checkboxes, radios, and toggles share solid accent fills in both modes, with readable dark text and visible cel shadows. Selected dates and highlighted menu options share that fill. Light mode uses brighter fills and lighter tracks; dark mode retains deeper accent fills. Progress, slider, and loading fills share the accent container through the customizable `--indicator` role. Progress endpoints use the shared outline to keep the value visible with brighter fills. Named switch variants use the same palette as buttons and pills in both modes. Invalid switches retain their selected color and use shared error outlines and shadows. Field borders use the shared edge in both modes. Colored pills use richer palette colors directly instead of pale tints, with consistent outlines and contrasting text. Neutral controls use visible faces with matching dark outlines and solid shadows. Invalid controls use matching red outlines and shadows. Inactive tab labels retain the normal text color. Palette tints and shades preserve their source hue. Named color props and status colors keep their meaning; existing color props still work.

- [`c22a66e`](https://github.com/joyful-tools/neob/commit/c22a66e16c97808cd4f4b70d93eb8305969bf04c) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Unify the default theme around soft 10px control corners, 20px surfaces, and a restrained blue accent with light neutral surfaces and charcoal dark surfaces. Customize rounding across the theme with `--neob-radius`, including square corners, while preserving circular radios and pills. Align button and select shapes, match segmented-tab corners to their inset, and let confirmation animations follow themed corners instead of fixed radii. Prevent a pending opening animation from overriding an early cancellation. Demonstrate scoped color and shape overrides in the theme composition.

### Patch Changes

- [`f128a96`](https://github.com/joyful-tools/neob/commit/f128a969a2d595a72c2262c343ff5c6da558910f) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Refine popup and overlay transitions with eased 300ms openings and responsive 160ms closes. Keep closing movement and fading in sync for a smoother exit. Add directional scale and movement, preserve combobox exit animations, bound DropMenu item staggering, and respect reduced motion across dialogs, tooltips, and hover previews.

  Keep Collapsible panels visible until their exits finish, avoid opacity resets when reopening Accordion panels, and coordinate disclosure height and content transitions. Keep closed disclosure content out of keyboard navigation. Remove overlapping DropMenu exit fades and apply the shared motion preferences to disclosure panels and HoverInfo.

- [`e21659a`](https://github.com/joyful-tools/neob/commit/e21659a45ef02684aeceffdaaa4813768c3e242a) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Fix OTPField getting stuck when retyping a digit or entering an invalid character. Clearing a digit keeps the others in place, and Backspace on an empty slot removes the previous digit. Full codes replace the entire field on paste or autofill, while shorter pastes overwrite from the focused slot.

- [`eebb54e`](https://github.com/joyful-tools/neob/commit/eebb54e96ccd31ff06972b26237eb10768c6c7c5) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Restore DropMenu's staggered scale-in on every open. Items pop in from zero with a slight overshoot, 60ms apart for short menus. Long menus keep a bounded delay, and reduced motion skips the animation.

- [`9fe41d2`](https://github.com/joyful-tools/neob/commit/9fe41d268739f584625585637a2a362a748210e9) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Keep `ConfirmButton` labels and `InlineConfirmGroup` icons at their original size when closing, whether you confirm or cancel. Preserve line breaks in long trigger labels. Prevent `ExternalLink` and `TextScramble` from shifting surrounding text during animation, and let `TextWave` and `TextShake` wrap in narrow containers without blank lines or overflow.

## 2.4.4

### Patch Changes

- [`d78d466`](https://github.com/joyful-tools/neob/commit/d78d4667fe025cd70c86989d93bcda6390971d90) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Update Base UI, Motion, React Day Picker, Sonner, tailwind-merge, and temporal-polyfill to compatible releases to pick up upstream fixes and improvements. Match calendar day labels to their visible numbers so speech input can identify dates reliably.

## 2.4.3

### Patch Changes

- [`8f29636`](https://github.com/joyful-tools/neob/commit/8f29636c6687e3691a9f8b8533ead1f647e4898f) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Improve mobile toast placement with safe-area spacing, correct asymmetric margins, and automatic clearance above the on-screen keyboard. Preserve configurable offsets and compact controls, add solid mobile shadows, and clarify description typography.

## 2.4.2

### Patch Changes

- [`2b9a722`](https://github.com/joyful-tools/neob/commit/2b9a722c791f93de1e7931a09cfb95e082db7bd9) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Make shimmer-text sweep smoothly across short labels such as JS and longer sentences. Scale the highlight to the text width with a cap for long lines, allow wrapping, and keep the effect clipped to letters using the active theme colors.

## 2.4.1

### Patch Changes

- [`4977e5b`](https://github.com/joyful-tools/neob/commit/4977e5b230333d34691b2068d1936c52bdf8d417) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Reduce the shared default edge fade from 24px to 16px for a subtler overflow cue that obscures less content.

- [`f2c7fb5`](https://github.com/joyful-tools/neob/commit/f2c7fb550b56163b71683ebb44394a92fb5355e0) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Make edge fades grow and shrink with scroll distance up to the configured maximum, providing immediate proportional feedback in scrollable components and custom containers.

## 2.4.0

### Minor Changes

- [`88badd5`](https://github.com/joyful-tools/neob/commit/88badd54bf6d3d4ee61713239da99fe09cdceb03) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Export EdgeFade and useEdgeFade for custom scroll containers, with both-axis fades, configurable sizes, ref support, and render composition without an extra wrapper.

  Document custom scroll container integration, move supported scrolling text and CSS utility examples into their component documentation, and remove the obsolete duplicate loading-bar experiment.

### Patch Changes

- [`88badd5`](https://github.com/joyful-tools/neob/commit/88badd54bf6d3d4ee61713239da99fe09cdceb03) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Add theme-independent edge fades to Marquee, VirtualizedViewport, Table, Select, Combobox lists, and both menu variants so clipped content has a consistent visual cue. Scroll fades update only at hidden edges as content and viewport sizes change, support RTL, and can be disabled with edgeFade={false} or resized with --edge-fade-size.

- [`b913aab`](https://github.com/joyful-tools/neob/commit/b913aab6c048894e6d4142d315d1068a672b3f8b) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Make pagination more compact with 28px navigation buttons and selectors, smaller icons, and narrower page fields to reduce the space taken by pagination controls.

- [`88badd5`](https://github.com/joyful-tools/neob/commit/88badd54bf6d3d4ee61713239da99fe09cdceb03) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Keep DropdownMenu and DropMenu within the viewport by scrolling tall menus after trying the opposite placement, so every menu item remains reachable. Give both menus an 8rem minimum height, capped by the available viewport space.

## 2.3.7

### Patch Changes

- [`1d3d3c6`](https://github.com/joyful-tools/neob/commit/1d3d3c6da04d990fedf5d4850e9c410699894a30) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Refine responsive toast layouts with content-sized action buttons that stay inline with title-only messages when they fit and wrap into a right-aligned footer when needed. Keep dismiss buttons consistently in the top-right corner and add balanced spacing around multiline content and bottom actions. Add stories covering inline, multiline, and localized actions.

## 2.3.6

### Patch Changes

- [`c285b47`](https://github.com/joyful-tools/neob/commit/c285b47585ccc6dfadeff187b97c82349f98b609) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Reduce toast padding and heading size so single-line notifications stay compact. Preserve the 40px dismiss target and allow longer content to wrap without a forced minimum width.

- [`7417fab`](https://github.com/joyful-tools/neob/commit/7417fab47e72b25b3e35b8ba0f005bcebfcdb676) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Delay Button loading visuals by 200 ms so quick Actions, form submissions, and Suspense transitions do not flicker. Keep disabling and pending accessibility feedback immediate, preserve smooth crossfades, and retain the delay with reduced motion enabled.

## 2.3.5

### Patch Changes

- [`9c942d4`](https://github.com/joyful-tools/neob/commit/9c942d40e3b4accc9366c2807d2c06af5d6db6c1) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Fade out ConfirmButton and InlineConfirmGroup content quickly on close before restoring the trigger label or icon, preventing overlapping content during the closing morph.

## 2.3.4

### Patch Changes

- [`562f1c5`](https://github.com/joyful-tools/neob/commit/562f1c5238f7a0634ea29064d5f04df49a2ce986) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Restyle Pill as a calm, borderless capsule with soft semantic colors while preserving its sizes, rounding options, color variants, refs, and custom attributes.

- [`71fd17e`](https://github.com/joyful-tools/neob/commit/71fd17e114fcf400e63fa72d8709678a3e0cc846) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Refresh published package metadata and component examples to use consistent high-contrast design language.

- [`d544f6d`](https://github.com/joyful-tools/neob/commit/d544f6d398170369de94974884f902c5711c7774) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Fade the shared backdrop alongside the final dialog's exit while preserving layered dialog transitions and rapid reopen behavior.

## 2.3.3

### Patch Changes

- [`c8605cf`](https://github.com/joyful-tools/neob/commit/c8605cf9f397ec520be384a66b11206ee855d2b9) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Remove resource-name placeholders from destructive confirmation inputs while preserving explicit accessible names for the dialog, input, and copy control.

## 2.3.2

### Patch Changes

- [`73cbf3d`](https://github.com/joyful-tools/neob/commit/73cbf3d6f8dd9a6bfba1ecb61d7d7277205bf22f) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Keep layered dialogs mounted through their exit animations so shared backdrop dismissal consistently targets the topmost dialog.

## 2.3.1

### Patch Changes

- [`de6e576`](https://github.com/joyful-tools/neob/commit/de6e57660a9a73640c5a61306319429542dbe17e) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Constrain ConfirmButton overlays to a readable width and wrap long titles, descriptions, and action labels to prevent overflow.

## 2.3.0

### Minor Changes

- [`f601f0c`](https://github.com/joyful-tools/neob/commit/f601f0c3bee80e166adee46d8f49df820c8817b8) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Add a self-contained CopyButton with clipboard success feedback and reuse it for breadcrumb copying.

## 2.2.3

### Patch Changes

- [`f9ab5da`](https://github.com/joyful-tools/neob/commit/f9ab5dac60ddc225fd828b05293fd99e53be42d6) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Prevent scrollbars during ConfirmButton close animations and smoothly fade InlineConfirmGroup ghost surfaces into their trigger.

## 2.2.2

### Patch Changes

- [`eb899fc`](https://github.com/joyful-tools/neob/commit/eb899fc8dc071dc392f6186a8a2317d97a5c0322) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Make disabled pagination borders uniformly subtle when only one page is available.

- [`fe70d0e`](https://github.com/joyful-tools/neob/commit/fe70d0e637a2885e4dc691545dbe9134ed48f9a7) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Portal InlineConfirmGroup confirmation surfaces while preserving their trigger morph, and restore trigger focus after dismissal.

## 2.2.1

### Patch Changes

- [`b0c8868`](https://github.com/joyful-tools/neob/commit/b0c8868146796cc642d8c0a96a3cd22bae38d22d) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Portal ConfirmButton confirmation surfaces so explanatory prompts escape clipped and scrolling containers while preserving their button-to-overlay morph.

## 2.2.0

### Minor Changes

- [`27111da`](https://github.com/joyful-tools/neob/commit/27111da29bf3de52a7453e5d43731d9edb4c76b6) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Migrate all public date and time values to the Temporal API from `temporal-polyfill`. `DatePicker` now accepts and returns `Temporal.PlainDate`, while `HumanizedTime` accepts `Temporal.Instant`, `Temporal.ZonedDateTime`, or ISO strings and uses `Temporal.Duration` for `updateInterval`.

  Consumers must replace legacy `Date` values and numeric update intervals with their Temporal equivalents. The existing react-day-picker behavior and neob styling remain unchanged through an internal compatibility bridge.

## 2.1.3

### Patch Changes

- [`9d5f1cd`](https://github.com/joyful-tools/neob/commit/9d5f1cd67ffea90cdd5dcbf0482f7ca3e91492c6) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Preserve Button Actions when Buttons are rendered as triggers by composing injected click handlers.

## 2.1.2

### Patch Changes

- [`958c1e9`](https://github.com/joyful-tools/neob/commit/958c1e963761c9aa6c3d82bd611a3603fff17a29) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Keep InlineConfirmGroup surfaces opaque and rounded during morphs, and preserve trigger visibility when interrupted transitions are dismissed.

## 2.1.1

### Patch Changes

- [`b1f7744`](https://github.com/joyful-tools/neob/commit/b1f77446870c47179c9060aee2cff7a21a53aa80) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Release ConfirmButton overlays from the viewport edge once their triggers scroll fully out of view.

## 2.1.0

### Minor Changes

- [`5235acc`](https://github.com/joyful-tools/neob/commit/5235acc13bb5436eb75fa5c2c946915abd7c5a28) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Keep ConfirmButton confirmation overlays within the viewport while preserving their expansion animation.

## 2.0.0

### Major Changes

- [`6c2fe06`](https://github.com/joyful-tools/neob/commit/6c2fe0601bb4275198fb630a2f1f74cf4faec90e) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Adopt React 19 Actions across mutation-capable components with queued optimistic updates, derived pending states, Error Boundary rollback, and Suspense-preserving transitions.

  This is a breaking API migration: replace mutation callbacks such as `onValueChange`, `onCheckedChange`, `onPressedChange`, `onConfirm`, `setPage`, `onFileDrop`, and `onComplete` with `action`. Remove `Button.isLoading` and confirmation loading props; pending state is now derived from the component or nearest form Action. For `Slider`, `NumericSlider`, and `ResizablePanel`, use `onInput` for urgent continuous feedback and `action` for committed values.

### Patch Changes

- [`6c2fe06`](https://github.com/joyful-tools/neob/commit/6c2fe0601bb4275198fb630a2f1f74cf4faec90e) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Prevent button flicker for synchronous and short Actions by preserving physical button styling and crossfading delayed pending indicators with reduced-motion support.

## 1.5.4

### Patch Changes

- [`e88ffe3`](https://github.com/joyful-tools/neob/commit/e88ffe3bfdca6218b7309991d58acfabb0559fc0) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Fix multi-select combobox input and adornment wrapping

## 1.5.3

### Patch Changes

- [`db1cbab`](https://github.com/joyful-tools/neob/commit/db1cbab66d3263ef15af8679ceb339be885c53a1) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Prevent HoverPreview popups from remaining open when the pointer moves over their exit animation.

## 1.5.2

### Patch Changes

- [`d47081f`](https://github.com/joyful-tools/neob/commit/d47081f46ef2493931f5015bd4c6e0b4511ff87b) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - fix toast text color

## 1.5.1

### Patch Changes

- [`553a0dd`](https://github.com/joyful-tools/neob/commit/553a0ddc37af07238d875d9a016a0e5073cff819) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Restore StackHeader's progressive, scroll-linked hide and reveal behavior, and allow multi-select combobox end adornments to remain inline until wrapping is necessary.

## 1.5.0

### Minor Changes

- [`ee63acc`](https://github.com/joyful-tools/neob/commit/ee63acc843885828d53d5b8976c0109aacd4f22b) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Add StackHeader, composable breadcrumb links, and extensible multi-select combobox inputs.

## 1.4.0

### Minor Changes

- [`36dd545`](https://github.com/joyful-tools/neob/commit/36dd545e60637f881a1a13b5bbe23617b5b5c545) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Add an integrated footer row to InputArea for actions alongside auto-resizing text.

## 1.3.0

### Minor Changes

- [`09da7d6`](https://github.com/joyful-tools/neob/commit/09da7d662e59b3ffe833357a86e256cc3b3833bb) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Allow inline confirmation triggers to use standard button variants, colors, and sizes while preserving consistent dark-mode borders.

## 1.2.0

### Minor Changes

- [`f0ca940`](https://github.com/joyful-tools/neob/commit/f0ca940baea41bd002be9cb8e86531a53ab7beb7) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - added slider component

### Patch Changes

- [`04d9e3b`](https://github.com/joyful-tools/neob/commit/04d9e3bd13f7a45a5470838b34c17a8eb3067e17) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Improve dark-mode contrast for highlighted menu items, pressed toggles, and hovered confirmation actions.

## 1.1.0

### Minor Changes

- [`db28b3d`](https://github.com/joyful-tools/neob/commit/db28b3d2b332749e2303eacd7e0c98c625b7800b) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Overhaul light and dark mode color themes

## 1.0.4

### Patch Changes

- [`57dafb1`](https://github.com/joyful-tools/neob/commit/57dafb1cf9f0d93e409c6917f87ea31769844379) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Use Tailwind hover variants.

## 1.0.3

### Patch Changes

- [`4a89c62`](https://github.com/joyful-tools/neob/commit/4a89c621b9dddadfc5ef44bd3ca7d308dc70d221) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Refine button and link interactions with smoother physical depth transitions, and reorganize the design system styles into focused modules.

## 1.0.2

### Patch Changes

- [`d2ba780`](https://github.com/joyful-tools/neob/commit/d2ba780bd49369e9059538538e95c9835c832592) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Include the README, usage guide, changelog, and MIT license in published packages and complete the npm package metadata.

## 1.0.1

### Patch Changes

- [`4e165bc`](https://github.com/joyful-tools/neob/commit/4e165bc35014f7647610a69a4e2d37d9a5029f92) Thanks [@TimoWilhelm](https://github.com/TimoWilhelm)! - Refresh the theme color palette
