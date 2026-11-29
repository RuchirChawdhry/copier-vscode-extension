import * as vscode from "vscode";
import { id } from "../../core";

export function renderWorkspace(item:vscode.StatusBarItem,compact=false):void {
  const count=vscode.workspace.workspaceFolders?.length??0;
  const restricted=!vscode.workspace.isTrusted;
  const remote=vscode.env.remoteName;
  item.text=compact?"$(folder)":"$(folder) "+count+" workspace folders";
  if(!compact&&remote)item.text+=" · "+remote;
  if(restricted)item.text+=" $(shield)";
  item.accessibilityInformation={label:count+" workspace folders"+(restricted?", restricted":"")+(remote?", remote "+remote:", local"),role:"button"};
  const tooltip=new vscode.MarkdownString("$(folder) **Workspace status**",true);
  tooltip.appendMarkdown("\n\n---\n\n");
  tooltip.appendText(count+" workspace folders");
  tooltip.appendMarkdown("\n\n");tooltip.appendText((restricted?"Restricted workspace":"Trusted workspace")+" · "+(remote??"Local environment"));
  for(const folder of vscode.workspace.workspaceFolders??[]){tooltip.appendMarkdown("\n\n");tooltip.appendText(folder.name);}
  const inspect=id+".statusBar.inspect",settings=id+".statusBar.settings";
  tooltip.isTrusted={enabledCommands:[inspect,settings]};
  tooltip.appendMarkdown("\n\n[Inspect](command:"+inspect+"?"+encodeURIComponent(JSON.stringify(["workspace"]))+") · [Settings](command:"+settings+")");
  item.tooltip=tooltip;
  item.backgroundColor=count&&!restricted?undefined:new vscode.ThemeColor("statusBarItem.warningBackground");
}
