# Copier VS Code Extension

Generate desktop VS Code extensions using TypeScript, pnpm, esbuild and optional Svelte.

## Documentation

[GitHub Wiki](https://github.com/RuchirChawdhry/copier-vscode-extension/wiki/Home) · [Documentation site](https://ruchirchawdhry.github.io/copier-vscode-extension/) · [Wiki source](wiki/Home.md) · [Releases](https://github.com/RuchirChawdhry/copier-vscode-extension/releases)

- [Capability recipes](https://github.com/RuchirChawdhry/copier-vscode-extension/wiki/Capability-recipes)
- [Native context menus](https://github.com/RuchirChawdhry/copier-vscode-extension/wiki/Context-menus)
- [Native UI](https://github.com/RuchirChawdhry/copier-vscode-extension/wiki/Native-UI)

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

See [GitHub Releases](https://github.com/RuchirChawdhry/copier-vscode-extension/releases) for published versions.

[Status Bar recipes](https://github.com/RuchirChawdhry/copier-vscode-extension/wiki/Status-Bar) · [Screenshot gallery](screenshots/README.md)
