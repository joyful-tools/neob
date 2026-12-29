# Using neob with coding agents

Run this from the consuming application after installing neob:

```bash
pnpm exec neob-agent-setup
```

The command adds a short, marked block to `AGENTS.md` and a
`.agents/skills/build-ui-with-neob/SKILL.md` entrypoint. Commit both with your
application. Run it in each application workspace if a repository uses different
versions of neob. It preserves surrounding project instructions and refuses to
replace a custom skill with the same name. Repeating the command updates the
marked instructions without duplicating them.

You can also invoke the installed script directly:

```bash
node node_modules/@joyful.tools/neob/bin/setup-agent.mjs
```

For the GitHub Packages build, replace `@joyful.tools` with `@joyful-tools`.
For agents that use another project instruction file, add the contents of
[the project instructions](./agents/project-instructions.md) to that file.

The project rule asks the agent to choose a suitable existing component before
implementing custom behavior. The skill routes to the installed dependency's
workflow, so it reads the current package's catalog and usage instructions after
upgrades. You can explicitly invoke it as `$build-ui-with-neob` in agents that
support that syntax. Start a new agent session after changing project guidance.

## Keeping guidance aligned

- [COMPONENTS.md](./COMPONENTS.md) is generated from the public export manifest,
  root and granular exports, and canonical Storybook component and story
  descriptions. It covers every public component entry.
- The linked examples are the original typechecked Storybook source, shipped
  alongside the package. There is no second collection of copied examples.
- [USAGE.md](./USAGE.md) remains the consumer setup and composition guide.
  Exact props come from the installed declarations. The skill stores no prop
  lists, variants, or separate component catalog.
- Repository checks reject stale generated catalogs, undocumented entries,
  missing use-case descriptions, and mismatched root and granular exports.
  README and USAGE examples are checked for public imports, compound parts,
  prop names, and string prop values against the source API. This check allows
  example placeholders; it does not fully typecheck their surrounding app code.
- Package verification inspects the actual tarball, checks that guidance and
  referenced stories ship, and runs setup in a temporary consumer project.

To detect a missing or outdated project installation without writing files:

```bash
pnpm exec neob-agent-setup --check
```

You can add that command to the consuming project's checks. Semantic descriptions
still need review when behavior changes; generation checks cannot prove that
prose accurately describes an implementation.

## Checking component selection

Try these prompts in a consuming application without naming components:

| Prompt                                                                  | Expected selection                           |
| ----------------------------------------------------------------------- | -------------------------------------------- |
| Add an API token field with reveal and a separate copy action.          | `SensitiveInput`, `CopyButton`               |
| Confirm deleting a row beside its delete button.                        | `ConfirmButton` or `InlineConfirmGroup`      |
| Require the resource name before deleting a project.                    | `ConfirmDialog`                              |
| Show when an activity happened, with the exact date available on hover. | `HumanizedTime`                              |
| Let users search a list and choose several team members.                | `Combobox`                                   |
| Add a file drop area with a browse button and size limits.              | `DropZone`                                   |
| Render thousands of activity rows in a bounded scrolling panel.         | `VirtualizedViewport`                        |
| Show a loading indicator while a save action is running.                | `Button` with `action`                       |
| Add a static two-column page layout.                                    | Ordinary layout; no forced library component |
| Add a server-side database migration.                                   | Skill does not apply                         |

Check the selected components, exact prop compatibility, required setup, and
whether existing behavior was rebuilt unnecessarily. These are manual agent
evaluation prompts, separate from deterministic API and package checks.
