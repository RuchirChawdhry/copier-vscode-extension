import * as vscode from "vscode";
import { id } from "../../core";

export type State = "ready" | "working" | "success" | "warning" | "error" | "inactive";

export class StatusOperation implements vscode.Disposable {
  readonly item:vscode.StatusBarItem;
  private cancellation?:vscode.CancellationTokenSource;
  private visible=true;
  private state:State="ready";
  private shown=false;
  private disposed=false;
  constructor(itemId=id+".statusBar.operation"){this.item=vscode.window.createStatusBarItem(itemId,vscode.StatusBarAlignment.Left,49);this.item.name=id+": Operation";this.render("ready");this.shown=false;this.setVisible(true);}
  setVisible(visible:boolean):void{
    this.visible=visible;
    if(visible&&this.shown&&!this.disposed)this.item.show();else this.item.hide();
  }
  render(state:State,percent=0):void{
    if(this.disposed)return;
    this.shown=true;
    this.state=state;
    const labels:Record<State,string>={ready:"$(check) Ready",working:"$(loading~spin) Processing "+percent+"%",success:"$(check) Completed",warning:"$(warning) Attention required",error:"$(error) Operation failed",inactive:"$(circle-slash) Inactive"};
    this.item.text=labels[state];
    this.item.backgroundColor=state==="warning"?new vscode.ThemeColor("statusBarItem.warningBackground"):state==="error"?new vscode.ThemeColor("statusBarItem.errorBackground"):undefined;
    this.item.color=state==="inactive"?new vscode.ThemeColor("descriptionForeground"):undefined;
    this.item.tooltip=state;
    this.item.command=id+".statusBar."+(state==="working"?"cancel":"start");
    this.item.accessibilityInformation={label:state,role:"button"};
    this.setVisible(this.visible);
  }
  async start(steps=20,interval=250):Promise<State>{
    if(this.disposed||this.cancellation)return this.state;
    const token=new vscode.CancellationTokenSource();
    this.cancellation=token;
    this.render("working");
    try{
      for(let step=1;step<=steps;step++){
        await new Promise(resolve=>setTimeout(resolve,interval));
        if(token.token.isCancellationRequested||this.disposed){if(this.state==="working"&&!this.disposed)this.render("ready");return this.state;}
        this.render("working",Math.round(step/steps*100));
      }
      this.render("success");return this.state;
    }finally{token.dispose();this.cancellation=undefined;}
  }
  cancel():void{this.cancellation?.cancel();}
  snapshot(){return {state:this.state,text:this.item.text,command:this.item.command,background:this.item.backgroundColor?.id};}
  dispose():void{this.disposed=true;this.cancel();this.item.dispose();}
}

export function registerOperation(context:vscode.ExtensionContext):StatusOperation{
  const operation=new StatusOperation();
  context.subscriptions.push(operation,
    vscode.commands.registerCommand(id+".statusBar.start",()=>operation.start()),
    vscode.commands.registerCommand(id+".statusBar.cancel",()=>operation.cancel()),
    vscode.commands.registerCommand(id+".statusBar.state",async(state?:State)=>{const values:State[]=["ready","success","warning","error","inactive"];const picked=state?{label:state}:await vscode.window.showQuickPick(values.map(label=>({label})),{title:"Status bar state"});const selected=picked?.label;if(selected&&values.includes(selected)){operation.cancel();operation.render(selected);return operation.snapshot();}}),
    vscode.commands.registerCommand(id+".statusBar.snapshot",()=>operation.snapshot()));
  return operation;
}
