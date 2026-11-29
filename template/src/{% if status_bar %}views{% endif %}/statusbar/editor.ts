import * as vscode from "vscode";

export function renderEditor(item:vscode.StatusBarItem,compact=false):void {
  const editor=vscode.window.activeTextEditor;
  const errors=editor?vscode.languages.getDiagnostics(editor.document.uri).filter(d=>d.severity===vscode.DiagnosticSeverity.Error).length:0;
  const selected=editor?.document.getText(editor.selection).length??0;
  item.text=editor?"$(symbol-text) "+editor.document.languageId+(editor.document.isDirty?" *":"")+" · "+(selected?selected+" selected":"Ln "+(editor.selection.active.line+1)):"$(info) No active editor";
  if(compact)item.text="$(symbol-text)";
  item.accessibilityInformation={label:editor?editor.document.languageId+", line "+(editor.selection.active.line+1):"No active editor",role:"button"};
  const warnings=editor?vscode.languages.getDiagnostics(editor.document.uri).filter(d=>d.severity===vscode.DiagnosticSeverity.Warning).length:0;
  item.tooltip=errors+" editor errors · "+warnings+" warnings · "+selected+" selected characters";
  item.backgroundColor=errors?new vscode.ThemeColor("statusBarItem.errorBackground"):warnings?new vscode.ThemeColor("statusBarItem.warningBackground"):undefined;
}
