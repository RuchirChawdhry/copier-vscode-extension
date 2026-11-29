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
