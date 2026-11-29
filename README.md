# Copier VS Code Extension

Generate desktop VS Code extensions using TypeScript, pnpm, esbuild and optional Svelte.

## Generate

```sh
uvx copier copy --vcs-ref=main gh:RuchirChawdhry/copier-vscode-extension my-extension
cd my-extension
task setup
task build
task package
```

Open the project in VS Code and press F5 to launch the Extension Development Host.

Presets: minimal, native, visual, developer, full. Override individual capabilities with Copier answers.

Run `task doctor:json` for environment diagnostics and `task capabilities` for the manifest inventory.
Run `task test:all` for unit and extension-host tests.

The first dependency installation creates the project lockfile. Commit it before subsequent frozen installs.
Use the full showcase as a reference, not as a requirement for minimal projects.

Release: v0.2.0 candidate; publication is gated on validation. Check GitHub Releases and Actions for publication and validation evidence.
