import * as vscode from "vscode";
import { id } from "../../core";

export function registerMessages(context:vscode.ExtensionContext):void{
  let current:vscode.Disposable|undefined;
  function clear():void{current?.dispose();current=undefined;}
  context.subscriptions.push({dispose:clear},
    vscode.commands.registerCommand(id+".statusBar.message",()=>{
      clear();
      const duration=vscode.workspace.getConfiguration(id+".statusBar").get<number>("messageDuration",3000);
      current=vscode.window.setStatusBarMessage("$(check) Example completed",duration);
    }),
    vscode.commands.registerCommand(id+".statusBar.promiseMessage",async()=>{
      clear();
      const work=new Promise<void>(resolve=>setTimeout(resolve,2000));
      current=vscode.window.setStatusBarMessage("$(loading~spin) Waiting for operation",work);
      await work;
    }),
    vscode.commands.registerCommand(id+".statusBar.persistentMessage",()=>{clear();current=vscode.window.setStatusBarMessage("$(info) Temporary message");}),
    vscode.commands.registerCommand(id+".statusBar.clearMessage",clear));
}
