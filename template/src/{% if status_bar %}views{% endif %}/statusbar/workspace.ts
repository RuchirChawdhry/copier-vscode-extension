import * as vscode from "vscode";

export function renderWorkspace(item:vscode.StatusBarItem):void {
  const count=vscode.workspace.workspaceFolders?.length??0;
  item.text="$(folder) "+count+" workspace folders";
  item.tooltip=new vscode.MarkdownString("**Workspace** — "+count+" folders");
  item.backgroundColor=count?undefined:new vscode.ThemeColor("statusBarItem.warningBackground");
}
