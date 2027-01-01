# neob

A React 19 component library with high-contrast styling and expressive motion.

neob provides accessible, design-system-compliant UI components built on [Base UI](https://base-ui.com/). It handles keyboard navigation, focus management, and ARIA attributes with high-contrast layouts, spring animations, and built-in dark/light mode support.

Use the [component catalog](./COMPONENTS.md) to choose a component by use case and
[USAGE.md](./USAGE.md) for setup and composition. Both ship with the installed
package, together with the canonical Storybook examples and public declarations.

### Coding agents

After installation, run this in your application to add neob project instructions
and the reusable `build-ui-with-neob` skill:

```bash
pnpm exec neob-agent-setup
```

The skill reads guidance from the installed dependency after upgrades. See
[agent setup](./AGENT_SETUP.md) for manual installation, verification, and
component-selection evaluation prompts.

## Installation

Install `neob` from npm using your favorite package manager:

```bash
# Using pnpm (recommended)
pnpm add @joyful.tools/neob

# Using npm
npm install @joyful.tools/neob

# Using Vite+
vp add @joyful.tools/neob
```

The same release is also published to GitHub Packages as `@joyful-tools/neob`. Add the registry and a GitHub token with `read:packages` permission to your project or user `.npmrc`:

```ini
@joyful-tools:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GITHUB_PACKAGES_TOKEN}
```

Then install the GitHub Packages build:

```bash
pnpm add @joyful-tools/neob
```

### Peer Dependencies

Ensure the React peer dependencies are installed:

```bash
# Using pnpm
pnpm add react react-dom

# Using npm
npm install react react-dom
```

## Usage

Import components and the global stylesheet directly at the root of your application. The stylesheet is always an explicit import, regardless of whether components use root or granular imports:

```tsx
import { Button, Card, Dialog } from '@joyful.tools/neob';
import '@joyful.tools/neob/dist/index.css';
```

### Granular Imports (Tree-Shaking)

To reduce your bundle size, you can import components individually. The global stylesheet is still required once at the application root:

```tsx
import '@joyful.tools/neob/dist/index.css';
import { Button } from '@joyful.tools/neob/button';
import { Card } from '@joyful.tools/neob/card';
```

### Edge fades for custom scroll containers

`EdgeFade` adds fades wherever scrolling hides content. It supports vertical,
horizontal, and two dimensional scrolling, custom fade sizes, and composition
with existing elements through `render`:

```tsx
import { EdgeFade } from '@joyful.tools/neob/edge-fade';

<EdgeFade className="h-64" role="region" aria-label="Activity">
  {children}
</EdgeFade>;
```

See [USAGE.md](./USAGE.md) for configuration
and the `useEdgeFade` hook for custom viewport integrations.

### React Actions and optimistic controls

Mutation-capable components expose one `action` prop. Selection controls render the proposed value immediately, queue rapid Actions in order, and commit uncontrolled state only after success. Command buttons disable themselves and expose `data-pending` and `aria-busy` while their Action runs.

```tsx
import { Button, Checkbox, type Action } from '@joyful.tools/neob';

const savePreference: Action<[checked: boolean]> = async (checked) => {
  setChecked(checked); // Keep controlled state synchronized before awaiting.
  await savePreferenceToServer(checked);
};

<Checkbox checked={checked} action={savePreference} />;
<Button action={saveChanges}>Save changes</Button>;
```

Legacy mutation callbacks and loading flags were removed. Migrate `onValueChange`, `onCheckedChange`, `onPressedChange`, `onConfirm`, `setPage`, and upload/complete callbacks to `action`; replace `Button.isLoading` with an async Button or form Action. Text input remains urgent through DOM-style callbacks such as `onChange` and `onInput`.

When a controlled update must happen after an `await`, wrap that update in a nested `startTransition`, because React does not currently retain the async transition context. Rejected Actions propagate to the nearest Error Boundary. Suspense fallback placement remains under application control.

### Tailwind CSS v4 Configuration

`neob` leverages Tailwind CSS v4 for styling. To make custom `neob` CSS classes and themes available in your application, configure Tailwind to inspect the package:

```css
@import 'tailwindcss';

/* Ensure Tailwind compiles neob classes from node_modules */
@source "../node_modules/@joyful.tools/neob/dist/**/*.{js,cjs}";
```

## Dark & Light Mode

`neob` supports dynamic dark mode out-of-the-box. The dark mode theme is class-based and will activate when the `.dark` class is applied to any parent element (e.g., `<html>` or `<body>`):

```js
// Enable dark mode
document.documentElement.classList.add('dark');

// Disable dark mode
document.documentElement.classList.remove('dark');
```

When active, color tokens automatically shift to their dark variant.

Apply `neo-theme-root` to the application shell when you want `neob` to provide the page background, foreground, font rendering, and theme defaults. Apply `neo-app-shell` separately only when the application intentionally needs overscroll containment.

### Set your brand color

Set `--neob-accent` on `:root` after importing the stylesheet. neob derives coordinated action fills, selected states, and focus colors in both modes. An explicitly gold button or a destructive action keeps its meaning.

```css
:root {
  --neob-accent: oklch(58% 0.13 185);
}
```

The default pairs a neutral gunmetal and brushed titanium accent with crisp light and dark surfaces, unified secondary controls, and soft corners. In **Compositions → Color Theme**, toggle gradients and grain independently, try your own accent, and switch between light and dark using the toolbar. **Compositions → Project Settings** shows the theme on a complete screen. See [USAGE.md](./USAGE.md#6--prefer-public-variants-and-tokens) for scoped themes, corner rounding, and flat fills.

## Development & Documentation

To run the Storybook server locally for interactive documentation, testing, and component previews:

```bash
vp run storybook
```

Refer to the available package scripts for testing and linting:

```bash
vp run check        # Run linting, typechecking, and storybook tests
vp run build        # Build the library bundle
```
