# Using `neob`

Consumer guidance for installing, configuring, and composing the public
`@joyful.tools/neob` component API. Repository maintenance and component-authoring
rules belong in the repository's `AGENTS.md`.

## Choose an existing component first

Before implementing a control or interaction, check [COMPONENTS.md](./COMPONENTS.md)
for the most specific suitable component. The catalog is generated from the public
exports and canonical Storybook descriptions, and links to the same typechecked
examples shipped in this package. Check the installed declarations for exact props.

Compose existing components before adding custom behavior. When the library
doesn't cover a requirement, explain the capability gap rather than forcing an
unrelated component into the design. For persistent coding-agent guidance, follow
[AGENT_SETUP.md](./AGENT_SETUP.md).

## §1 — Configure Tailwind CSS

Point Tailwind v4 at the shipped bundle so it emits classes used by compiled
components:

```css
@import 'tailwindcss';
@source "../node_modules/@joyful.tools/neob/dist/**/*.{js,cjs}";
```

Import `@joyful.tools/neob/dist/index.css` once at the application root. The
stylesheet import is required for both root and granular component imports.

---

## §2 — Dark mode is a class ancestor

Dark mode is driven by the `dark` custom variant:

```css
@custom-variant dark (&:is(.dark *));
```

It only activates for elements **inside** an ancestor carrying the `.dark`
class. Toggling is manual (`README.md`):

```js
document.documentElement.classList.add('dark');
```

Apply `neo-theme-root` to an application shell to opt into the page background,
foreground, and font-rendering defaults. Apply `neo-app-shell` separately only
when the application intentionally needs overscroll containment.

---

## §3 — Use compound components through the parent API

Multi-part components are exported as a single namespace, including `Dialog`,
`Tabs`, `Input`, `Table`, and `Select`.

```tsx
import { Tabs } from '@joyful.tools/neob';

<Tabs defaultValue="a">
  <Tabs.List variant="segmented">
    <Tabs.Trigger value="a">One</Tabs.Trigger>
  </Tabs.List>
  <Tabs.Content value="a">…</Tabs.Content>
</Tabs>;
```

Do not import compound parts such as `TabsList` or `TabsTrigger` directly;
they are not public exports.

---

## §4 — Form controls already provide field structure

Wrong:

```tsx
<Input.Wrapper label="Email">
  <Input value={…} onChange={…} />
</Input.Wrapper>
```

Right:

```tsx
<Input
  label="Email"
  description="We'll never share it"
  error={emailError}
  required={false}        // renders an "(optional)" hint
  labelTooltip="Why we ask"
  value={…}
  onChange={(e) => setEmail(e.target.value)}
/>
```

Controls given `label`, `description`, `error`, or `labelTooltip` provide their
field structure automatically. This applies to `Input`, `InputArea`,
`InputGroup`, `Select`, `Combobox`, `Switch`, and `Checkbox`.

`Input.Wrapper` is only for wrapping a **non-neob** control or when you need
`controlFirst` layout for checkbox and switch rows.

---

## §5 — Use `render` for composition, except on `Button`

Components that support polymorphic composition expose a `render` prop.

```tsx
<Dialog.Trigger render={<Button>Open</Button>} />
```

`Button` is the exception and exposes `asChild`. Do not assume `asChild` is
available on other components; check the public component props.

---

## §6 — Prefer public variants and tokens

Use a component's variant and size props before adding custom CSS. When an
override is necessary, prefer the published semantic color tokens and visual
utilities over raw values.

Set `--neob-accent` on `:root` for a single brand color. **Compositions → Color Theme** has separate Default, Accent Override, and Full Theme Override stories. Edit Accent override, Light theme overrides, or Dark theme overrides in Controls, and use the Storybook theme toolbar to check both modes. To use exact colors
instead, set the role and its foreground together after importing neob:

```css
:root {
  --primary: light-dark(oklch(43% 0.11 185), oklch(82% 0.09 185));
  --primary-foreground: light-dark(oklch(99% 0 0), oklch(18% 0.02 185));
}
```

| Role                                                                                                  | Used for                                                                                                 |
| ----------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `--primary` / `--primary-foreground`                                                                  | Accent text, links, text selection, and focus.                                                           |
| `--primary-container` / `--primary-container-foreground`                                              | Actions, selected controls and dates, and highlighted options. `--primary-container-edge` outlines them. |
| `--control` / `--control-foreground`                                                                  | Neutral button faces, switch thumbs, unchecked controls, and neutral pills.                              |
| `--indicator`                                                                                         | Progress, slider, and loading fills; shares `--primary-container` by default.                            |
| `--indicator-edge`                                                                                    | Marks the end of a partial meter fill. In dark mode, it uses a darker shade of `--indicator`.            |
| `--track-edge`                                                                                        | Outlines meters, sliders, and loading bars. Defaults to `--edge` in both modes.                          |
| `--primary-soft`                                                                                      | Lower-emphasis accent surfaces such as date ranges.                                                      |
| `--background` / `--foreground`, `--card` / `--card-foreground`, `--popover` / `--popover-foreground` | The page, raised surfaces, and floating surfaces.                                                        |
| `--field` / `--field-foreground`                                                                      | Recessed text inputs, selects, comboboxes, text areas, and OTP fields.                                   |
| `--muted` / `--muted-foreground`                                                                      | Quiet surfaces, help text, and placeholders.                                                             |
| `--edge`, `--shadow-ink`                                                                              | Matching dark structural outlines and solid shadows.                                                     |
| `--ring`, `--ring-offset`, `--ring-invalid`                                                           | Keyboard focus, its separating band, and invalid-field focus.                                            |
| `--destructive` / `--destructive-foreground`                                                          | Destructive actions and validation. These don't follow the brand color.                                  |

Set `--neob-radius` to control the corner scale. The default `0.625rem` gives
controls 10px corners and larger surfaces 20px corners at the default font size.
Use `0px` for square corners or `0.75rem` for softer corners. Pills and radio
buttons retain their fully rounded shapes. Set the variable on `:root` or a
scoped theme wrapper; standard `rounded-*` classes still override individual elements.

### Gradients and grain

The page, cards, fields, and popovers use `--neob-surface-gradient`. Filled actions,
selected controls, and progress indicators use `--neob-action-gradient`. Each is a
single CSS background image over a repeating `--neob-grain` tile and the base color.
Set `--neob-grain-size` to a CSS background size (for example, `140px`) to change
the scale. The default `auto` uses the tile's natural size.

Meter and slider fills, switch tracks, and segmented tab highlights reveal a
fixed gradient and grain instead of stretching them as the active area changes.
Loading bars keep their finish anchored at the bottom as they pulse. HoverInfo
clips its content finish as it expands instead of resizing it on each frame.

Set any layer to `none` to turn it off. For flat fills throughout the app, set all
three after importing the stylesheet:

```css
:root {
  --neob-surface-gradient: none;
  --neob-action-gradient: none;
  --neob-grain: none;
}
```

The same overrides work on a `neo-theme-root` wrapper. To change just one element,
set its `background-image` directly. Print and forced-colors modes skip the finish.

### Color overrides

All semantic roles, palette sources, and button roles are public CSS variables. Override any of them after importing neob. Use `light-dark(...)` for independent light and dark values:

```css
:root {
  --neob-accent: oklch(70% 0.14 250);
  --card: light-dark(oklch(99% 0.005 85), oklch(24% 0.005 85));
  --card-foreground: light-dark(oklch(23% 0.01 85), oklch(95% 0.005 85));
  --control: light-dark(oklch(99% 0.005 85), oklch(90% 0.005 85));
  --control-foreground: oklch(23% 0.01 85);
  --edge: light-dark(oklch(27% 0.01 85), oklch(8% 0.005 85));
  --shadow-ink: var(--edge);
}
```

Set app-wide overrides on `:root` so portaled dialogs and menus inherit them too.
For a scoped theme, put `neo-theme-root` on a wrapper and set `--neob-accent`
on that wrapper. Add `dark` to select dark mode. Portals outside that wrapper
inherit the app-wide theme. Set exact role overrides on the same theme boundary.
The seed's lightness is normalized for each role; hue and capped chroma carry
the brand without letting very light or dark seeds make controls illegible.
Dark page and card surfaces stay neutral as the accent changes. Actions and selected controls share an accent fill in both modes, with dark text, outlines, and shadows. Named color pills use the palette color directly rather than a pale tint. Recessed fields use `--edge` for their outlines; invalid controls pair their red outline with a red shadow.
For a different treatment, override `--button-face` and `--button-face-foreground`
together. `--button-edge` outlines light faces; `--button-dark-edge` outlines
explicitly dark buttons such as `color="zinc"`.
Use `color="gold"` when you mean gold regardless of the brand; override
`--palette-gold` to change that family and its derived shades. If you replace
role pairs or palette colors, check normal text at 4.5:1 and control boundaries
and focus indicators at 3:1 against their adjacent surfaces in both modes.

---

## §7 — Mount the global dialog backdrop once

Import and mount `<GlobalDialogBackdrop />` exactly once at the application
root:

```tsx
import { GlobalDialogBackdrop } from '@joyful.tools/neob';

<GlobalDialogBackdrop />;
```

Wrap independent React roots with `<DialogStackProvider>` only when their
dialog stacks must be isolated.

`preventClose` on `Dialog` disables pointer dismissal and hides the close
button. `AlertDialog` and `ConfirmDialog` remain modal by design.

---

## §8 — Use the published visual utilities

The stylesheet provides parameterized utilities for common visual treatments:

- `shadow-cel-*` supports `sm`, `md`, `lg`, and `xl` depths plus optional
  color modifiers such as `shadow-cel-md/red`.
- `shadow-cel-inset-*` provides pressed and inset treatments.
- `neo-focus-ring` and `neo-focus-ring-focus` provide offset focus rings.
- `underline-slide-*` provides an animated link underline.
- `neo-shake`, `neo-skew`, `neo-wave`, `appear`, and
  `animate-typing-indicator` provide reusable motion effects.

Popups open over 300ms and close over 160ms, with scale and movement directed
toward their trigger. Closing movement and opacity share a gentler ease-out curve
so dismissal responds immediately and finishes smoothly. DropdownMenu, Popover, Select, and Combobox use the shared
`neo-popup-motion` utility, which lets interrupted transitions reverse smoothly
and keeps closing content mounted until the exit finishes. CSS timings use
`--duration-overlay-in`, `--duration-overlay-out`, `--ease-overlay-in`, and
`--ease-overlay-out`. Dialogs, tooltips, and hover previews use matching Motion
timings. These transitions respect `prefers-reduced-motion`.

Tooltips stay open when their trigger runs an action. They include a subtly
rounded arrow that shares one continuous gradient and outline with the tooltip. The
outline follows its corner radii, including pill and elliptical shapes, and
updates when the tooltip resizes, flips, or shifts near an edge:

```tsx
<Tooltip content="Save your changes">
  <Button action={saveChanges}>Save</Button>
</Tooltip>
```

Pass `showArrow={false}` to hide the arrow.

Accordion, Collapsible, and HoverInfo use the same opening and closing timings.
Their height and content transitions stay in sync, and an interrupted close
resumes from the current frame when reopened.

Marquee, VirtualizedViewport, Table, Select, Combobox.List, DropMenu, and
DropdownMenu.Content fade clipped content at their scrolling edges by default.
Scroll fades grow with the amount of content hidden at each edge and shrink as
you scroll back, up to the configured maximum. They follow scrolling directly
without a timed transition. Marquee fades both ends of its travel axis.
Pass `edgeFade={false}` to the component to disable them.
Set `--edge-fade-size` on the component or an ancestor to customize the default
16px maximum fade. Fades blend with the surrounding surface,
and are disabled in forced colors mode.

Use `EdgeFade` for your own scroll containers. Give it a constrained height for
vertical scrolling or a constrained width for horizontal scrolling:

```tsx
import { EdgeFade } from '@joyful.tools/neob';
// Also available from '@joyful.tools/neob/edge-fade'.

<EdgeFade className="h-64" role="region" aria-label="Activity">
  {items.map((item) => (
    <div key={item.id}>{item.label}</div>
  ))}
</EdgeFade>;
```

`axis` accepts `"y"` (the default), `"x"`, or `"both"`. Set `size={32}` for a
32px maximum fade, `size="2rem"` for another CSS length, or `enabled={false}` to turn
the fades off while retaining scrolling. The component defaults to `tabIndex={0}`
for keyboard scrolling and forwards native attributes, events, styles, and `ref`.
Keep decorative borders and shadows on a parent when they should stay unfaded.

Use `render` to enhance an existing element or a custom component without adding
another wrapper. Custom components must pass the supplied props and ref to the
actual scrolling DOM element:

```tsx
<EdgeFade render={<section className="h-64" />} role="region" aria-label="Activity">
  {children}
</EdgeFade>
```

For integrations that already own the viewport's rendering, use the exported
`useEdgeFade` callback ref with the matching `edge-fade-y`, `edge-fade-x`, or
`edge-fade-both` class. The hook accepts `axis`, `enabled`, and an optional `ref`
to preserve access to the element:

```tsx
import { useEdgeFade } from '@joyful.tools/neob/edge-fade';

const fadeRef = useEdgeFade<HTMLDivElement>({ axis: 'y' });

<div ref={fadeRef} className="h-64 edge-fade-y overflow-y-auto" tabIndex={0}>
  {children}
</div>;
```

---

## §9 — Prefer granular imports for size-sensitive applications

Import components from the root package or through the per-component export
map:

```tsx
import { Button } from '@joyful.tools/neob/button';
```

React and React DOM are peer dependencies. Lazy-load heavier components when
they are not needed during initial rendering.

---

## §10 — Use Actions for mutations

Components that own a mutation expose `action`. The exported `Action<Arguments>`
type resolves with `void`, either synchronously or asynchronously.

```tsx
import { Pagination, Switch, type Action } from '@joyful.tools/neob';

const changeNotifications: Action<[checked: boolean]> = async (checked) => {
  setNotificationsEnabled(checked);
  await updatePreferences({ notificationsEnabled: checked });
};

<Switch checked={notificationsEnabled} action={changeNotifications} />;

<Pagination
  page={page}
  action={(nextPage) => {
    setPage(nextPage);
  }}
  perPage={25}
  totalCount={500}
/>;
```

Controlled Actions should normally update their controlled value synchronously.
If an update occurs after an `await`, use a nested `startTransition` for that
update. Uncontrolled controls commit only after a successful Action; rejected
Actions roll back optimistic state and render through the nearest Error Boundary.

Selection controls stay interactive while queued Actions run. Command controls,
including `Button`, disable themselves immediately. Buttons keep their label or
icon visible for the first 200 ms and only crossfade to a spinner if the Action is
still pending, so quick Actions and Suspense transitions do not flash a loading
indicator. This delay affects only visual feedback, not Action execution or
completion, and still applies when reduced motion disables the crossfade. A
submit Button also derives pending state from the nearest form Action. All
pending owners expose `data-pending` and `aria-busy` immediately.

Text entry and filtering stay urgent through `onChange` or `onInput`. `Slider`,
`NumericSlider`, and `ResizablePanel` use `onInput` for continuous feedback and
`action` for the pointer or keyboard commit.

`OTPField` reports the entered characters through `onValueChange` as a string,
without placeholders for empty slots. Clearing a digit leaves the other digits in
place. Backspace on an empty slot clears the previous digit. Typing replaces the
selected digit and advances, even when you type the same digit again. Pasting a
full code replaces all slots. A shorter paste starts at the focused slot and
leaves the other digits alone.

`action` runs once when a user edit results in a changed, complete code. Set
`autoSubmit` to submit the surrounding form as well. Retyping the same code or
setting `value` programmatically doesn't trigger either one.

Applications own Suspense and Error Boundary placement; neob does not insert
internal boundaries.

### Migration map

| Previous API                                          | Current API                    |
| ----------------------------------------------------- | ------------------------------ |
| `onValueChange`, `onCheckedChange`, `onPressedChange` | `action`                       |
| `onConfirm`, menu command callbacks                   | `action`                       |
| `Pagination.setPage`                                  | `Pagination.action`            |
| `DropZone.onFileDrop`, `OTPField.onComplete`          | `action`                       |
| `Button.isLoading`, confirmation loading props        | Derived from the Action        |
| Continuous-control change callback                    | `onInput` plus commit `action` |

---

## §11 — Place toasts above mobile navigation

Mount one `Toaster` near the application root and create notifications with `toast`:

```tsx
import { toast, Toaster } from '@joyful.tools/neob';

<Toaster />;

toast.success('Changes saved', {
  description: 'Your workspace is ready to share.',
  action: { label: 'View workspace', action: () => openWorkspace() },
});
```

At widths up to 600px, toasts fill the available width with 16px margins plus
device safe-area insets. Bottom toasts rise above the on-screen keyboard when
the browser exposes Visual Viewport geometry. Pinch zoom does not lift them;
browsers without that API retain the configured position. Desktop placement
defaults to bottom right.

Use `mobileOffset.bottom` to clear fixed navigation. For example, a 64px bottom
bar needs its height, a 16px gap, and the device inset:

```tsx
<Toaster mobileOffset={{ bottom: 'calc(80px + env(safe-area-inset-bottom, 0px))' }} />
```

Each explicit `mobileOffset` side replaces that side's default; unspecified
sides keep their safe-area spacing. A string or number replaces all four sides.
When the keyboard opens, bottom clearance is the greater of the configured
offset and the obscured viewport height plus 16px. The library does not measure
application navigation. `position` and desktop `offset` remain configurable.

---

## Consumer checklist

- [ ] Import `@joyful.tools/neob/dist/index.css` once.
- [ ] Configure Tailwind's `@source` for the shipped bundle.
- [ ] Apply `neo-theme-root` when the library should style the app shell.
- [ ] Mount one `GlobalDialogBackdrop` when using dialogs.
- [ ] Import compound parts through their parent namespace.
- [ ] Use control field props instead of wrapping controls manually.
- [ ] Update controlled values synchronously inside Actions.
- [ ] Place Suspense and Error Boundaries around mutation-driven content where needed.
