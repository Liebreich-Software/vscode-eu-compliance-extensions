'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {
  validateIban,
  validateBic,
  validateLeitwegId,
  validateInvoiceXml,
  buildEvidenceReport,
} = require('../validator');

const VALID_UBL = `<?xml version="1.0" encoding="UTF-8"?>
<ubl:Invoice xmlns:ubl="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2"
  xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2"
  xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2">
  <cbc:CustomizationID>urn:cen.eu:en16931:2017#compliant#urn:xeinkauf.de:kosit:xrechnung_3.0</cbc:CustomizationID>
  <cbc:ID>RE-2026-001</cbc:ID>
  <cbc:IssueDate>2026-12-24</cbc:IssueDate>
  <cbc:InvoiceTypeCode>380</cbc:InvoiceTypeCode>
  <cbc:DocumentCurrencyCode>EUR</cbc:DocumentCurrencyCode>
  <cbc:BuyerReference>991-12345-64</cbc:BuyerReference>
  <cac:AccountingSupplierParty><cac:Party>
    <cac:PartyName><cbc:Name>Liebreich GmbH</cbc:Name></cac:PartyName>
    <cac:PartyTaxScheme><cbc:CompanyID>DE123456789</cbc:CompanyID></cac:PartyTaxScheme>
    <cac:Contact><cbc:Name>Max</cbc:Name><cbc:Telephone>+49 2553 1234</cbc:Telephone><cbc:ElectronicMail>billing@example.de</cbc:ElectronicMail></cac:Contact>
  </cac:Party></cac:AccountingSupplierParty>
  <cac:AccountingCustomerParty><cac:Party>
    <cac:PartyName><cbc:Name>Stadt Muster</cbc:Name></cac:PartyName>
  </cac:Party></cac:AccountingCustomerParty>
  <cac:PaymentMeans><cac:PayeeFinancialAccount>
    <cbc:ID>DE89370400440532013000</cbc:ID>
    <cac:FinancialInstitutionBranch><cbc:ID>COBADEFFXXX</cbc:ID></cac:FinancialInstitutionBranch>
  </cac:PayeeFinancialAccount></cac:PaymentMeans>
  <cac:TaxTotal><cbc:TaxAmount currencyID="EUR">19.00</cbc:TaxAmount></cac:TaxTotal>
  <cac:LegalMonetaryTotal>
    <cbc:LineExtensionAmount currencyID="EUR">100.00</cbc:LineExtensionAmount>
    <cbc:TaxExclusiveAmount currencyID="EUR">100.00</cbc:TaxExclusiveAmount>
    <cbc:TaxInclusiveAmount currencyID="EUR">119.00</cbc:TaxInclusiveAmount>
    <cbc:PayableAmount currencyID="EUR">119.00</cbc:PayableAmount>
  </cac:LegalMonetaryTotal>
  <cac:InvoiceLine><cbc:ID>1</cbc:ID><cbc:LineExtensionAmount currencyID="EUR">100.00</cbc:LineExtensionAmount></cac:InvoiceLine>
</ubl:Invoice>`;

test('IBAN and BIC validators pass valid and catch invalid', () => {
  assert.equal(validateIban('DE89 3704 0044 0532 0130 00').valid, true);
  assert.equal(validateIban('DE89370400440532013001').valid, false);
  assert.equal(validateBic('COBADEFFXXX'), true);
  assert.equal(validateBic('BAD'), false);
});

test('Leitweg-ID Mod 97-10 catches wrong check digits', () => {
  // Compute real valid check digit for 991-12345-XX
  const baseDigits = '9911234500';
  const expected = String(98n - (BigInt(baseDigits) % 97n)).padStart(2, '0');
  assert.equal(validateLeitwegId(`991-12345-${expected}`).valid, true);
  const wrong = expected === '02' ? '03' : '02';
  assert.equal(validateLeitwegId(`991-12345-${wrong}`).valid, false);
});

test('Valid UBL invoice produces 0 findings', () => {
  const baseDigits = '9911234500';
  const expected = String(98n - (BigInt(baseDigits) % 97n)).padStart(2, '0');
  const xml = VALID_UBL.replace('991-12345-64', `991-12345-${expected}`);
  const res = validateInvoiceXml('inv.xml', xml);
  assert.equal(res.syntax, 'UBL');
  assert.deepEqual(res.findings, []);
});

test('Broken UBL invoice catches XXE, math mismatch, bad IBAN, bad VAT, bad Leitweg-ID', () => {
  const bad = `<!DOCTYPE foo [<!ENTITY xxe SYSTEM "file:///etc/passwd">]>\n` + VALID_UBL
    .replace('991-12345-64', '991-12345-00')
    .replace('DE123456789', 'DE12345')
    .replace('DE89370400440532013000', 'DE89370400440532013001')
    .replace('119.00', '120.00');
  const res = validateInvoiceXml('bad.xml', bad);
  const ids = new Set(res.findings.map(f => f.ruleId));
  for (const req of ['SEC-XXE', 'BR-DE-15', 'BR-DE-16', 'IBAN-MOD97', 'BR-CO-15']) {
    assert.ok(ids.has(req), `Missing ${req}, got ${[...ids]}`);
  }
});

test('Non-invoice XML is ignored silently', () => {
  const res = validateInvoiceXml('pom.xml', '<project><modelVersion>4.0.0</modelVersion></project>');
  assert.equal(res.syntax, null);
  assert.equal(res.findings.length, 0);
});

test('Evidence report contains SHA-256 seal and zero promo links', () => {
  const res = validateInvoiceXml('bad.xml', '<ubl:Invoice xmlns:ubl="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2"></ubl:Invoice>');
  const md = buildEvidenceReport('bad.xml', res);
  assert.ok(md.includes('SHA-256 Seal:'));
  assert.ok(!md.includes('fixpaket-48h.html'));
});

test('PartyLegalEntity CompanyID does NOT satisfy BR-DE-16 VAT requirement', () => {
  const xml = VALID_UBL
    .replace('<cac:PartyTaxScheme><cbc:CompanyID>DE123456789</cbc:CompanyID></cac:PartyTaxScheme>',
             '<cac:PartyLegalEntity><cbc:CompanyID>HRB 12345</cbc:CompanyID></cac:PartyLegalEntity>');
  const res = validateInvoiceXml('hrb.xml', xml);
  assert.ok(res.findings.some(f => f.ruleId === 'BR-DE-16'), 'Expected BR-DE-16 when PartyTaxScheme/CompanyID is missing');
});

test('XML comments are stripped without shifting line numbers (no comment-spoofed BuyerReference or false XXE)', () => {
  const baseDigits = '9911234500';
  const expected = String(98n - (BigInt(baseDigits) % 97n)).padStart(2, '0');
  const commentedOutRef = VALID_UBL
    .replace('<cbc:BuyerReference>991-12345-64</cbc:BuyerReference>',
             `<!-- <cbc:BuyerReference>991-12345-${expected}</cbc:BuyerReference>\n     still commented -->`);
  const res1 = validateInvoiceXml('cmt.xml', commentedOutRef);
  assert.ok(res1.findings.some(f => f.ruleId === 'BR-DE-15'), 'Commented-out BuyerReference must trigger BR-DE-15');

  const harmlessDtdComment = VALID_UBL
    .replace('991-12345-64', `991-12345-${expected}`)
    .replace('<?xml version="1.0" encoding="UTF-8"?>',
             '<?xml version="1.0" encoding="UTF-8"?>\n<!-- <!DOCTYPE note> example comment -->');
  const res2 = validateInvoiceXml('cmt2.xml', harmlessDtdComment);
  assert.ok(!res2.findings.some(f => f.ruleId === 'SEC-XXE'), 'Commented-out DOCTYPE must not false-positive SEC-XXE');
});
