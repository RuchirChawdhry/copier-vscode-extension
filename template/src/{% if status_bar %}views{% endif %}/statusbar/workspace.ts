import * as vscode from "vscode";

export function renderWorkspace(item:vscode.StatusBarItem,compact=false):void {
  const count=vscode.workspace.workspaceFolders?.length??0;
  item.text=compact?"$(folder)":"$(folder) "+count+" workspace folders";
  item.accessibilityInformation={label:count+" workspace folders",role:"button"};
  item.tooltip=new vscode.MarkdownString("**Workspace** — "+count+" folders");
  item.backgroundColor=count?undefined:new vscode.ThemeColor("statusBarItem.warningBackground");
}
