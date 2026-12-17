# neob

For consumers, start with the [package README](./packages/neob-ui/README.md),
[component catalog](./packages/neob-ui/COMPONENTS.md), and
[usage guide](./packages/neob-ui/USAGE.md). The
[agent setup guide](./packages/neob-ui/AGENT_SETUP.md) configures component selection
in consuming projects using guidance from their installed release.

A React 19 component library with high-contrast styling and expressive motion.

neob provides accessible, design-system-compliant UI components built on [Base UI](https://base-ui.com/). It handles keyboard navigation, focus management, and ARIA attributes with high-contrast layouts, spring animations, and built-in dark/light mode support.

## Installation

Install `neob` from npm using your favorite package manager:

```bash
# Using bun (recommended)
bun add @joyful.tools/neob

# Using npm
npm install @joyful.tools/neob

# Using pnpm
pnpm add @joyful.tools/neob
```

The same release is also published to GitHub Packages as `@joyful-tools/neob`. Add the registry and a GitHub token with `read:packages` permission to your project or user `.npmrc`:

```ini
@joyful-tools:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GITHUB_PACKAGES_TOKEN}
```

Then install the GitHub Packages build:

```bash
bun add @joyful-tools/neob
```

### Peer Dependencies

Ensure the React peer dependencies are installed:

```bash
# Using bun
bun add react react-dom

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

Set `--neob-accent` on `:root` to recolor actions, selections, and focus rings in both modes. See the [package theming guide](./packages/neob-ui/README.md#set-your-brand-color) for an example.

Apply `neo-theme-root` to the application shell when you want `neob` to provide the page background, foreground, font rendering, and theme defaults. Apply `neo-app-shell` separately only when the application intentionally needs overscroll containment.

## Development & Documentation

To run the Storybook server locally for interactive documentation, testing, and component previews:

```bash
bun run storybook
```

Refer to the available package scripts for testing and linting:

```bash
bun run check        # Run Vite Plus checks, unit and browser tests, and the library build
bun run build        # Build the library bundle
```

### Storybook Worker

Use Node.js 22.22.1+, 24.11+, or 26+ alongside Bun (CI uses Node.js 24). `bun install --frozen-lockfile` installs Vite Plus and the private Storybook workspace's pinned Cloudflare CLI and Vite plugin. Bun remains the package manager; Vite Plus handles builds, tests, linting, formatting, type checking, and staged checks.

```bash
bun run storybook:build           # Build the static site, then cf Build Output
bun run storybook:deploy:dry-run  # Validate production deployment; upload nothing
bun run storybook:preview:dry-run # Validate a version upload; upload nothing
```

Deployment configuration lives in `packages/neob-storybook/cloudflare.config.ts`. Its `vite.config.ts` packages the already built `storybook-static/` directory through the Cloudflare Vite plugin v2. Generated `.cloudflare/` output is ignored.

Workspace linting, formatting, staged checks, test projects, and coverage reporting are configured in the root `vite.config.ts`. The UI package's `vite.config.ts` preserves ESM, CommonJS, declaration files, granular component imports, and the explicit `dist/index.css` stylesheet. The pre-commit hook in `.vite-hooks/` runs Vite Plus staged checks. Existing clones with Husky hooks can switch with `bun run vp hooks enable --replace-husky` after reviewing the migrated hook.

CI builds without Cloudflare credentials, then uses the private workspace's prebuilt output. Successful same-repository PRs upload an undeployed version with a `pr-<number>` alias; successful pushes to `main` deploy production. Existing GitHub environments and concurrency gates still apply. Tokens remain GitHub secrets scoped to the deployment step. Live deployment is separate from the local dry-run commands above.
