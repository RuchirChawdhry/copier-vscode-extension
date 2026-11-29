# Development instructions

- Prefer modular implementations and explicit TypeScript types.
- Use stable VS Code APIs. Do not access the workbench DOM.
- Register disposables with the extension context.
- Use native UI before adding webviews.
- Check workspace trust before executing workspace commands.
- Use existing Taskfile tasks and pnpm.
- Avoid unnecessary defensive code, nested conditionals and premature abstractions.
- Update manifest contributions with corresponding command registrations.
- Run task typecheck, task lint, task test:all and task package before completion.
- Do not claim visual or host verification without evidence.
- Follow ASD-STE100 documentation style.

- For native context menus, declare commands and menu entries in package.json. Use when clauses and command enablement. Keep context-specific handlers small and return testable results.
- When context menus are enabled, see docs/context-menus.md. Do not use workbench internals in extension runtime code. Screenshot automation is test-only.

- Native UI examples: see docs/native-ui.md when native_ui is enabled. Keep native views, commands, decorations and theme modules separate. Do not add application business logic to the template.

- Status Bar: when status_bar is enabled, use docs/statusbar.md. Keep items small, use stable IDs, dispose resources, prefer native events and explicitly allowlist tooltip commands. Never trigger Windows screenshots from ordinary CI.
