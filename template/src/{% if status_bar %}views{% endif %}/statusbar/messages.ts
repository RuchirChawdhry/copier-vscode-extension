import * as vscode from "vscode";
import { id } from "../../core";

export function registerMessages(context:vscode.ExtensionContext):void{
  let current:vscode.Disposable|undefined;
  function clear():void{current?.dispose();current=undefined;}
  const enabled=()=>vscode.workspace.getConfiguration(id+".statusBar").get("enabled",true);
  context.subscriptions.push(vscode.workspace.onDidChangeConfiguration(event=>{if(event.affectsConfiguration(id+".statusBar.enabled")&&!enabled())clear();}));
  context.subscriptions.push({dispose:clear},
    vscode.commands.registerCommand(id+".statusBar.message",()=>{
      clear();if(!enabled())return;
      const duration=vscode.workspace.getConfiguration(id+".statusBar").get<number>("messageDuration",3000);
      current=vscode.window.setStatusBarMessage("$(check) Example completed",duration);
    }),
    vscode.commands.registerCommand(id+".statusBar.promiseMessage",async()=>{
      clear();if(!enabled())return;
      const work=new Promise<void>(resolve=>setTimeout(resolve,2000));
      current=vscode.window.setStatusBarMessage("$(loading~spin) Waiting for operation",work);
      await work;
    }),
    vscode.commands.registerCommand(id+".statusBar.persistentMessage",()=>{clear();if(!enabled())return;current=vscode.window.setStatusBarMessage("$(info) Temporary message");}),
    vscode.commands.registerCommand(id+".statusBar.clearMessage",clear));
}
