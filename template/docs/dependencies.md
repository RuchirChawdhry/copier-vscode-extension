# Dependency policy

The extension targets VS Code 1.146 or later. Node.js 24 matches the extension host in that release. Use Node.js 24 types, not Node.js 26 types, so the editor does not suggest APIs unavailable in the target host.

TypeScript 7 runs the type checker. The TypeScript 6 compatibility package provides the JavaScript compiler API required by typescript-eslint 8.74.0. Remove that alias when the linter supports TypeScript 7 natively.

Use exact package pins and a frozen lockfile after setup. Approve only required package build scripts.
