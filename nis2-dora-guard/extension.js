'use strict';

const vscode = require('vscode');
const { analyzeNis2Dora, buildEvidenceReport } = require('./analyzer');

const LANGS = new Set(['yaml', 'json', 'jsonc', 'toml', 'dockerfile', 'plaintext', 'csv', 'xml', 'properties', 'ini', 'typescript', 'javascript', 'python', 'go', 'java', 'csharp', 'markdown']);

function activate(context) {
  const diagnostics = vscode.languages.createDiagnosticCollection('nis2-dora-guard');
  context.subscriptions.push(diagnostics);

  function checkDoc(doc) {
    if (!doc || !LANGS.has(doc.languageId)) return [];
    const findings = analyzeNis2Dora(doc.fileName, doc.getText());
    const diags = findings.map(f => {
      const idx = Math.max(0, Math.min(f.line - 1, doc.lineCount - 1));
      const sev = f.severity === 'ERROR' ? vscode.DiagnosticSeverity.Error : vscode.DiagnosticSeverity.Warning;
      const d = new vscode.Diagnostic(doc.lineAt(idx).range, `[${f.ruleId} | ${f.regulation} ${f.article}] ${f.message} Fix: ${f.remediation}`, sev);
      d.source = 'NIS2/DORA';
      d.code = f.ruleId;
      return d;
    });
    diagnostics.set(doc.uri, diags);
    return findings;
  }

  context.subscriptions.push(
    vscode.workspace.onDidOpenTextDocument(checkDoc),
    vscode.workspace.onDidChangeTextDocument(e => checkDoc(e.document)),
    vscode.workspace.onDidCloseTextDocument(doc => diagnostics.delete(doc.uri)),
    vscode.window.onDidChangeActiveTextEditor(ed => ed && checkDoc(ed.document)),
    vscode.commands.registerCommand('liebreichNis2Dora.scanActive', () => {
      const ed = vscode.window.activeTextEditor;
      if (!ed) return;
      const findings = checkDoc(ed.document);
      vscode.window.showInformationMessage(`NIS2/DORA Guard: ${findings.length} finding(s).`);
    }),
    vscode.commands.registerCommand('liebreichNis2Dora.exportEvidence', async () => {
      const ed = vscode.window.activeTextEditor;
      if (!ed) return;
      const findings = analyzeNis2Dora(ed.document.fileName, ed.document.getText());
      const doc = await vscode.workspace.openTextDocument({ language: 'markdown', content: buildEvidenceReport(ed.document.fileName, findings) });
      await vscode.window.showTextDocument(doc, { preview: false });
    })
  );

  if (vscode.window.activeTextEditor) checkDoc(vscode.window.activeTextEditor.document);
}

function deactivate() {}

module.exports = { activate, deactivate };
