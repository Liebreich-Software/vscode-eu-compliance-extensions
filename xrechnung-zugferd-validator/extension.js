'use strict';

const vscode = require('vscode');
const { validateInvoiceXml, buildEvidenceReport } = require('./validator');

function activate(context) {
  const diagnostics = vscode.languages.createDiagnosticCollection('xrechnung-en16931');
  const statusBar = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
  statusBar.command = 'liebreichXrechnung.validateActive';
  context.subscriptions.push(diagnostics, statusBar);

  function checkDoc(doc) {
    if (!doc || doc.languageId !== 'xml') return null;
    const res = validateInvoiceXml(doc.fileName, doc.getText());
    if (!res.syntax) {
      diagnostics.delete(doc.uri);
      statusBar.hide();
      return res;
    }
    const diags = res.findings.map(f => {
      const lineIdx = Math.max(0, Math.min(f.line - 1, doc.lineCount - 1));
      const range = doc.lineAt(lineIdx).range;
      const sev = f.severity === 'WARNING'
        ? vscode.DiagnosticSeverity.Warning
        : vscode.DiagnosticSeverity.Error;
      const d = new vscode.Diagnostic(range, `[${f.ruleId}] ${f.message} Fix: ${f.remediation}`, sev);
      d.source = 'XRechnung/EN16931';
      d.code = f.ruleId;
      return d;
    });
    diagnostics.set(doc.uri, diags);
    statusBar.text = res.findings.length === 0
      ? `$(check) ${res.syntax}: OK`
      : `$(warning) ${res.syntax}: ${res.findings.length} issue(s)`;
    statusBar.tooltip = 'Liebreich XRechnung 3.0 & ZUGFeRD Validator (100% offline). Click to re-check.';
    statusBar.show();
    return res;
  }

  context.subscriptions.push(
    vscode.workspace.onDidOpenTextDocument(checkDoc),
    vscode.workspace.onDidChangeTextDocument(e => checkDoc(e.document)),
    vscode.workspace.onDidCloseTextDocument(doc => diagnostics.delete(doc.uri)),
    vscode.window.onDidChangeActiveTextEditor(ed => ed && checkDoc(ed.document)),
    vscode.commands.registerCommand('liebreichXrechnung.validateActive', () => {
      const ed = vscode.window.activeTextEditor;
      if (!ed) return vscode.window.showInformationMessage('Open an XRechnung / ZUGFeRD XML file first.');
      const res = checkDoc(ed.document);
      if (!res || !res.syntax) {
        return vscode.window.showInformationMessage('Current XML is not an EN 16931 UBL/CII e-invoice.');
      }
      vscode.window.showInformationMessage(
        `XRechnung (${res.syntax}): ${res.findings.length} finding(s).`
      );
    }),
    vscode.commands.registerCommand('liebreichXrechnung.exportEvidence', async () => {
      const ed = vscode.window.activeTextEditor;
      if (!ed) return;
      const res = validateInvoiceXml(ed.document.fileName, ed.document.getText());
      const md = buildEvidenceReport(ed.document.fileName, res);
      const doc = await vscode.workspace.openTextDocument({ language: 'markdown', content: md });
      await vscode.window.showTextDocument(doc, { preview: false });
    })
  );

  if (vscode.window.activeTextEditor) {
    checkDoc(vscode.window.activeTextEditor.document);
  }
}

function deactivate() {}

module.exports = { activate, deactivate };
