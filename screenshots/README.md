# Workbench screenshots

The gallery is refreshed only by manually running [Workbench screenshots](https://github.com/RuchirChawdhry/copier-vscode-extension/actions/workflows/screenshots.yml). Capture uses Microsoft WinApp CLI v0.8.0 and the VS Code 1.148.0 development host HWND, not a desktop capture. CI uses the pinned public tickets-editor checkout and generated fixtures; no changes are pushed to tickets-editor.

The 44 original screenshots are preserved; 12 additional Status Bar scenarios are declared for the next manual capture. The capture report and gallery inventory are machine-readable. Routine Ubuntu CI and releases validate the last successful capture without starting Windows capture. Newly added scenarios can be released before a manual capture; the gallery represents the last successful capture, not necessarily the current revision. To add scenarios, update gallery.json and the harness together. The next manual run must capture all declared scenarios before publication.

## Workbench

- [overview](workbench/01-overview.png)
- [editor toolbar](workbench/06-editor-toolbar.png)
- [settings](workbench/07-settings.png)
- [high contrast](workbench/44-high-contrast.png)

## Views

- [activity bar](views/02-activity-bar.png)
- [bottom panel](views/16-bottom-panel.png)
- [tree hierarchy](views/29-tree-hierarchy.png)
- [tree checkboxes](views/30-tree-checkboxes.png)
- [tree drag drop](views/31-tree-drag-drop.png)
- [secondary sidebar](views/36-secondary-sidebar.png)
- [welcome view](views/43-welcome-view.png)

## Quick input

- [command palette](quick-input/03-command-palette.png)
- [quick pick](quick-input/04-quick-pick.png)
- [quick pick multiple](quick-input/32-quick-pick-multiple.png)
- [quick pick wizard](quick-input/33-quick-pick-wizard.png)
- [quick pick actions](quick-input/34-quick-pick-actions.png)
- [input validation](quick-input/35-input-validation.png)

## Context menus

- [context menu](context-menus/05-context-menu.png)
- [context editor](context-menus/19-context-editor.png)
- [context editor tab](context-menus/20-context-editor-tab.png)
- [context editor line](context-menus/21-context-editor-line.png)
- [context terminal](context-menus/22-context-terminal.png)
- [context terminal tab](context-menus/23-context-terminal-tab.png)
- [context tree](context-menus/24-context-tree.png)
- [context webview](context-menus/25-context-webview.png)
- [context testing](context-menus/26-context-testing.png)
- [context submenu](context-menus/27-context-submenu.png)
- [context multiselect](context-menus/28-context-multiselect.png)

## Webviews

- [webview dark](webviews/08-webview-dark.png)
- [webview light](webviews/09-webview-light.png)

## Editors

- [custom editor](editors/10-custom-editor.png)
- [language features](editors/11-language-features.png)
- [diff editor](editors/40-diff-editor.png)
- [editor decorations](editors/42-editor-decorations.png)

## Terminal tasks

- [terminal](terminal-tasks/12-terminal.png)
- [task provider](terminal-tasks/13-task-provider.png)

## Notebooks

- [notebook](notebooks/14-notebook.png)

## Testing

- [testing](testing/15-testing.png)

## Filesystem

- [virtual filesystem](filesystem/17-virtual-filesystem.png)
- [file decorations](filesystem/41-file-decorations.png)

## Onboarding

- [walkthrough](onboarding/18-walkthrough.png)

## Statusbar

- [status bar](statusbar/37-status-bar.png)

Pending next manual capture:
- `statusbar/45-statusbar-alignment.png`
- `statusbar/46-statusbar-compact.png`
- `statusbar/47-statusbar-tooltip.png`
- `statusbar/48-statusbar-launcher.png`
- `statusbar/49-statusbar-progress.png`
- `statusbar/50-statusbar-warning.png`
- `statusbar/51-statusbar-error.png`
- `statusbar/52-statusbar-message.png`
- `statusbar/53-statusbar-visibility.png`
- `statusbar/54-statusbar-settings.png`
- `statusbar/55-statusbar-notebook.png`
- `statusbar/56-statusbar-light.png`

## Notifications

- [notification actions](notifications/38-notification-actions.png)
- [progress](notifications/39-progress.png)
