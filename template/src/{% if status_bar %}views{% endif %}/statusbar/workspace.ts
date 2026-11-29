import * as vscode from "vscode";
import { id } from "../../core";

export function renderWorkspace(item:vscode.StatusBarItem,compact=false):void {
  const count=vscode.workspace.workspaceFolders?.length??0;
  item.text=compact?"$(folder)":"$(folder) "+count+" workspace folders";
  item.accessibilityInformation={label:count+" workspace folders",role:"button"};
  const tooltip=new vscode.MarkdownString("$(folder) **Workspace status**",true);
  tooltip.appendMarkdown("\n\n---\n\n");
  tooltip.appendText(count+" workspace folders");
  for(const folder of vscode.workspace.workspaceFolders??[]){tooltip.appendMarkdown("\n\n");tooltip.appendText(folder.name);}
  const inspect=id+".statusBar.inspect",settings=id+".statusBar.settings";
  tooltip.isTrusted={enabledCommands:[inspect,settings]};
  tooltip.appendMarkdown("\n\n[Inspect](command:"+inspect+"?"+encodeURIComponent(JSON.stringify(["workspace"]))+") · [Settings](command:"+settings+")");
  item.tooltip=tooltip;
  item.backgroundColor=count?undefined:new vscode.ThemeColor("statusBarItem.warningBackground");
}
