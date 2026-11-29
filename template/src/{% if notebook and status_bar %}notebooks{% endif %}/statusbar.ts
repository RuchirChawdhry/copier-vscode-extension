import * as vscode from "vscode";
import { id } from "../core";

export class CellStatus implements vscode.NotebookCellStatusBarItemProvider,vscode.Disposable {
  private readonly changes=new vscode.EventEmitter<void>();
  readonly onDidChangeCellStatusBarItems=this.changes.event;
  refresh():void{this.changes.fire();}
  provideCellStatusBarItems(cell:vscode.NotebookCell):vscode.NotebookCellStatusBarItem[]{
    if(!vscode.workspace.getConfiguration(id+".statusBar").get("enabled",true))return [];
    if(cell.kind!==vscode.NotebookCellKind.Code)return [];
    const summary=cell.executionSummary;
    const label=summary?.success===true?"$(check) Completed":summary?.success===false?"$(error) Failed":"$(play) Ready";
    const elapsed=summary?.timing?Math.max(0,summary.timing.endTime-summary.timing.startTime):undefined;
    const left=new vscode.NotebookCellStatusBarItem(label+(elapsed===undefined?"":" · "+elapsed+" ms"),vscode.NotebookCellStatusBarAlignment.Left);
    left.priority=100;left.tooltip="Inspect cell execution";left.accessibilityInformation={label:label.replace(/\$\([^)]+\)/g,"").trim(),role:"button"};
    left.command={command:id+".statusBar.cellInspect",title:"Inspect cell",arguments:[cell]};
    const right=new vscode.NotebookCellStatusBarItem("$(copy) Copy output",vscode.NotebookCellStatusBarAlignment.Right);
    right.priority=100;right.tooltip="Copy cell text output";right.accessibilityInformation={label:"Copy cell output",role:"button"};
    right.command={command:id+".statusBar.cellCopy",title:"Copy output",arguments:[cell]};
    return [left,right];
  }
  dispose():void{this.changes.dispose();}
}

export function register(context:vscode.ExtensionContext):void{
  const provider=new CellStatus();
  context.subscriptions.push(provider,vscode.notebooks.registerNotebookCellStatusBarItemProvider(id+".notebook",provider),
    vscode.workspace.onDidChangeConfiguration(event=>{if(event.affectsConfiguration(id+".statusBar"))provider.refresh();}),
    vscode.commands.registerCommand(id+".statusBar.cellInspect",(cell?:vscode.NotebookCell)=>{
      const selected=cell??vscode.window.activeNotebookEditor?.notebook.cellAt(vscode.window.activeNotebookEditor.selection.start);
      if(!selected)return;
      const result={index:selected.index,language:selected.document.languageId,execution:selected.executionSummary,outputs:selected.outputs.length};
      void vscode.window.showInformationMessage(JSON.stringify(result));return result;
    }),
    vscode.commands.registerCommand(id+".statusBar.cellCopy",async(cell?:vscode.NotebookCell)=>{
      const selected=cell??vscode.window.activeNotebookEditor?.notebook.cellAt(vscode.window.activeNotebookEditor.selection.start);
      if(!selected)return;
      const output=selected.outputs.flatMap(o=>o.items.filter(item=>item.mime.startsWith("text/")).map(item=>Buffer.from(item.data).toString("utf8"))).join("\n");
      await vscode.env.clipboard.writeText(output);return output;
    }));
}
