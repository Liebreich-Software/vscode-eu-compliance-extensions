'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { computeLeiCheckDigits, validateLei, analyzeNis2Dora, buildEvidenceReport } = require('../analyzer');

test('ISO 17442 LEI Mod 97-10 exact validation', () => {
  const base = '529900T8BM49AURSDO';
  const cd = computeLeiCheckDigits(base);
  assert.equal(cd, '55');
  assert.equal(validateLei(base + cd).valid, true);
  assert.equal(validateLei(base + '00').valid, false);
  assert.equal(validateLei('SHORT').valid, false);
});

test('Detects all 11 NIS2 & DORA rule IDs', () => {
  const yaml = `
audit_logging: false
audit_retention_days: 90
early_warning_hours: 48
backups_enabled: false
rto_hours: 72
image: ghcr.io/acme/app:latest
verify_signature: false
tls_version: TLSv1.0
rejectUnauthorized: false
cipher: RC4
mfa_required: false
PermitRootLogin yes
provider_lei: "529900T8BM49AURSDO00"
initial_notification_hours: 12
intermediate_report_hours: 96
penetration_test: false
last_tlpt_date: "2024-01-01"
exit_strategy: none
single_vendor_lock_in: true
`;
  const ids = new Set(analyzeNis2Dora('docker-compose.yml', yaml, '2026-12-24').map(f => f.ruleId));
  for (const r of ['NIS2-01', 'NIS2-02', 'NIS2-03', 'NIS2-04', 'NIS2-05', 'NIS2-06', 'DORA-01', 'DORA-03', 'DORA-04', 'DORA-05']) {
    assert.ok(ids.has(r), `Missing ${r}, got ${[...ids]}`);
  }
  const csv = 'vendor_name,ict_service,lei\nAcme,Core,529900T8BM49AURSDO00\n';
  const csvIds = new Set(analyzeNis2Dora('dora_roi.csv', csv).map(f => f.ruleId));
  assert.ok(csvIds.has('DORA-02') && csvIds.has('DORA-01'));
  assert.ok(analyzeNis2Dora('security.txt', 'Expires: 2027-01-01').some(f => f.ruleId === 'NIS2-02'));
  assert.ok(analyzeNis2Dora('sbom.json', '{"components":[]}').some(f => f.ruleId === 'NIS2-04'));
});

test('Clean compliant config yields 0 findings', () => {
  const clean = `
audit_logging: true
audit_retention_days: 730
early_warning_hours: 12
backups_enabled: true
rto_hours: 4
image: ghcr.io/acme/app@sha256:abcdef
verify_signature: true
tls_version: TLSv1.3
rejectUnauthorized: true
cipher: AES-256-GCM
mfa_required: true
provider_lei: "529900T8BM49AURSDO55"
initial_notification_hours: 2
intermediate_report_hours: 48
penetration_test: true
last_tlpt_date: "2026-10-01"
exit_strategy: tested
`;
  assert.deepEqual(analyzeNis2Dora('config.yaml', clean, '2026-12-24'), []);
  const cleanCsv = 'vendor_name,ict_service,lei,critical_function,substitutability,exit_strategy,data_residency,audit_rights\nAcme,Core,529900T8BM49AURSDO55,Pay,COMPLEX,TESTED,EU,YES\n';
  assert.deepEqual(analyzeNis2Dora('dora_roi.csv', cleanCsv), []);
});

test('Suppression and SHA-256 evidence report work', () => {
  assert.deepEqual(analyzeNis2Dora('a.ts', 'rejectUnauthorized: false // nis2-dora-ignore'), []);
  assert.ok(buildEvidenceReport('a.yml', analyzeNis2Dora('a.yml', 'mfa: false')).includes('SHA-256 Seal:'));
});
