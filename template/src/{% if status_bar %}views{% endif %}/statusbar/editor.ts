import * as vscode from "vscode";

export function renderEditor(item:vscode.StatusBarItem,compact=false):void {
  const editor=vscode.window.activeTextEditor;
  const errors=editor?vscode.languages.getDiagnostics(editor.document.uri).filter(d=>d.severity===vscode.DiagnosticSeverity.Error).length:0;
  item.text=editor?"$(symbol-text) "+editor.document.languageId+" · "+(editor.selection.active.line+1):"$(info) No active editor";
  if(compact)item.text="$(symbol-text)";
  item.accessibilityInformation={label:editor?editor.document.languageId+", line "+(editor.selection.active.line+1):"No active editor",role:"button"};
  item.tooltip=errors+" editor errors";
  item.backgroundColor=errors?new vscode.ThemeColor("statusBarItem.errorBackground"):undefined;
}
