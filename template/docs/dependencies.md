# Dependency policy

The extension targets VS Code 1.148 or later. Node.js 24 matches the extension host in that release. The current published @types/vscode release is 1.146.0; update the type declarations when 1.148 is available. Use Node.js 24 types, not Node.js 26 types, so the editor does not suggest APIs unavailable in the target host.

Use TypeScript 6.0.3, the stable compiler supported by typescript-eslint 8.74.0. Upgrade to TypeScript 7 only after stable linter support. Use the latest supported stable versions rather than forcing incompatible major upgrades.

Use exact package pins and a frozen lockfile after setup. Approve only required package build scripts.
