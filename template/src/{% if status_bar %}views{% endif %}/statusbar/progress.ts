import * as vscode from "vscode";
import { id } from "../../core";

export type State = "ready" | "working" | "success" | "warning" | "error" | "inactive";

export class StatusOperation implements vscode.Disposable {
  readonly item=vscode.window.createStatusBarItem(id+".statusBar.operation",vscode.StatusBarAlignment.Left,49);
  private cancellation?:vscode.CancellationTokenSource;
  private visible=true;
  private state:State="ready";
  constructor(){this.item.name=id+": Operation";this.render("ready");}
  setVisible(visible:boolean):void{
    this.visible=visible;
    if(visible&&this.state!=="ready")this.item.show();else this.item.hide();
  }
  render(state:State,percent=0):void{
    this.state=state;
    this.item.text=state==="working"?"$(loading~spin) Processing "+percent+"%":"$(check) Ready";
    this.item.tooltip=state;
    this.item.command=id+".statusBar."+(state==="working"?"cancel":"start");
    this.item.accessibilityInformation={label:state,role:"button"};
    this.setVisible(this.visible);
  }
  async start(steps=20,interval=250):Promise<State>{
    if(this.cancellation)return this.state;
    const token=new vscode.CancellationTokenSource();
    this.cancellation=token;
    this.render("working");
    try{
      for(let step=1;step<=steps;step++){
        await new Promise(resolve=>setTimeout(resolve,interval));
        if(token.token.isCancellationRequested){this.render("ready");return this.state;}
        this.render("working",Math.round(step/steps*100));
      }
      this.render("success");return this.state;
    }finally{token.dispose();this.cancellation=undefined;}
  }
  cancel():void{this.cancellation?.cancel();}
  snapshot(){return {state:this.state,text:this.item.text,command:this.item.command,background:this.item.backgroundColor?.id};}
  dispose():void{this.cancel();this.item.dispose();}
}

export function registerOperation(context:vscode.ExtensionContext):StatusOperation{
  const operation=new StatusOperation();
  context.subscriptions.push(operation,
    vscode.commands.registerCommand(id+".statusBar.start",()=>operation.start()),
    vscode.commands.registerCommand(id+".statusBar.cancel",()=>operation.cancel()));
  return operation;
}
