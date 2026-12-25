'use strict';

const crypto = require('node:crypto');

const IBAN_LENGTHS = {
  DE: 22, AT: 20, CH: 21, NL: 18, BE: 16, FR: 27, IT: 27, ES: 24,
  PT: 25, PL: 28, DK: 18, SE: 24, NO: 15, FI: 18, IE: 22, LU: 20,
  GB: 22, CZ: 24, SK: 24, HU: 28, RO: 24, BG: 22, GR: 27, HR: 21,
  SI: 19, EE: 20, LV: 21, LT: 20, LI: 21, MT: 31, CY: 28,
};

function toMod97Digits(str) {
  let out = '';
  for (let i = 0; i < str.length; i++) {
    const c = str.charCodeAt(i);
    if (c >= 48 && c <= 57) out += str[i];
    else if (c >= 65 && c <= 90) out += String(c - 55);
    else return null;
  }
  return out;
}

function validateIban(raw) {
  const norm = String(raw || '').replace(/\s+/g, '').toUpperCase();
  if (!/^[A-Z]{2}[0-9]{2}[A-Z0-9]{11,30}$/.test(norm)) {
    return { valid: false, reason: 'Invalid IBAN format.' };
  }
  const cc = norm.slice(0, 2);
  if (IBAN_LENGTHS[cc] && norm.length !== IBAN_LENGTHS[cc]) {
    return { valid: false, reason: `IBAN for ${cc} must be ${IBAN_LENGTHS[cc]} characters (got ${norm.length}).` };
  }
  const rearranged = norm.slice(4) + norm.slice(0, 4);
  const digits = toMod97Digits(rearranged);
  if (!digits || BigInt(digits) % 97n !== 1n) {
    return { valid: false, reason: 'IBAN ISO 13616 Mod-97 checksum failed.' };
  }
  return { valid: true, normalized: norm };
}

function validateBic(raw) {
  const norm = String(raw || '').replace(/\s+/g, '').toUpperCase();
  return /^[A-Z]{4}[A-Z]{2}[A-Z0-9]{2}(?:[A-Z0-9]{3})?$/.test(norm);
}

function validateLeitwegId(raw) {
  const trimmed = String(raw || '').trim();
  const m = /^([0-9]{2,12})(?:-([A-Za-z0-9]{1,30}))?-([0-9]{2})$/.exec(trimmed);
  if (!m) {
    return { isLeitweg: /^99\d/.test(trimmed) || /^\d{2,12}-/.test(trimmed), valid: false, reason: 'Malformed Leitweg-ID structure.' };
  }
  const [, grob, fein = '', check] = m;
  if (fein !== fein.toUpperCase()) {
    return { isLeitweg: true, valid: false, reason: 'Leitweg-ID Feinadressierung must be uppercase ASCII.' };
  }
  const all = toMod97Digits(grob + fein + check);
  const baseDigits = toMod97Digits(grob + fein);
  const expected = String(98n - (BigInt(baseDigits + '00') % 97n)).padStart(2, '0');
  const ok = all !== null && BigInt(all) % 97n === 1n && check === expected;
  return ok
    ? { isLeitweg: true, valid: true, expected }
    : { isLeitweg: true, valid: false, reason: `Leitweg-ID Mod 97-10 check digit mismatch (got ${check}, expected ${expected}).` };
}

function parseMinorUnits(raw) {
  const s = String(raw || '').trim();
  if (!/^[+-]?\d{1,12}(?:\.\d{1,2})?$/.test(s)) return null;
  const neg = s.startsWith('-');
  const clean = s.replace(/^[+-]/, '');
  const [whole, frac = ''] = clean.split('.');
  const cents = BigInt(whole) * 100n + BigInt(frac.padEnd(2, '0'));
  return neg ? -cents : cents;
}

function isValidIsoDate(raw) {
  const s = String(raw || '').trim();
  let y, m, d;
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
    [y, m, d] = s.split('-').map(Number);
  } else if (/^\d{8}$/.test(s)) {
    y = Number(s.slice(0, 4));
    m = Number(s.slice(4, 6));
    d = Number(s.slice(6, 8));
  } else {
    return false;
  }
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

function detectInvoiceSyntax(xml) {
  if (/<\s*(?:[a-zA-Z0-9_-]+:)?CrossIndustryInvoice\b/.test(xml)) return 'CII';
  if (/<\s*(?:[a-zA-Z0-9_-]+:)?(?:Invoice|CreditNote)\b/.test(xml)) {
    if (/urn:oasis:names:specification:ubl|cbc:|cac:/i.test(xml)) return 'UBL';
  }
  return null;
}

function lineOfIndex(xml, index) {
  if (index <= 0) return 1;
  let line = 1;
  for (let i = 0; i < index && i < xml.length; i++) {
    if (xml.charCodeAt(i) === 10) line++;
  }
  return line;
}

function findTag(xml, localName) {
  const re = new RegExp(`<(?:[A-Za-z0-9_-]+:)?${localName}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/(?:[A-Za-z0-9_-]+:)?${localName}>`, 'i');
  const m = re.exec(xml);
  return m ? { value: m[1].trim(), index: m.index, line: lineOfIndex(xml, m.index) } : null;
}

function findAllTags(xml, localName) {
  const re = new RegExp(`<(?:[A-Za-z0-9_-]+:)?${localName}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/(?:[A-Za-z0-9_-]+:)?${localName}>`, 'gi');
  const out = [];
  let m;
  while ((m = re.exec(xml)) !== null) {
    out.push({ value: m[1].trim(), index: m.index, line: lineOfIndex(xml, m.index) });
  }
  return out;
}

function extractBlock(xml, localName) {
  const t = findTag(xml, localName);
  return t ? t.value : '';
}

function stripXmlCommentsPreservingLines(xml) {
  return String(xml || '').replace(/<!--[\s\S]*?-->/g, (m) => m.replace(/[^\n]/g, ' '));
}

function validateInvoiceXml(filePath, rawXml) {
  const findings = [];
  if (!rawXml || !rawXml.trim()) return { syntax: null, findings };
  const xml = stripXmlCommentsPreservingLines(rawXml);

  const syntax = detectInvoiceSyntax(xml);
  if (!syntax) return { syntax: null, findings };

  const push = (ruleId, severity, line, message, remediation) => {
    findings.push({ ruleId, severity, filePath, line: Math.max(1, line || 1), message, remediation });
  };

  // XXE / Entity Expansion safety guard
  const dtdMatch = /<!(?:DOCTYPE|ENTITY)\b/i.exec(xml);
  if (dtdMatch) {
    push('SEC-XXE', 'CRITICAL', lineOfIndex(xml, dtdMatch.index),
      'DTD / ENTITY declaration detected inside invoice XML (XXE / Billion-Laughs risk).',
      'Remove <!DOCTYPE> and <!ENTITY> declarations from e-invoice XML.');
  }

  if (syntax === 'UBL') {
    const cust = findTag(xml, 'CustomizationID');
    if (!cust || !cust.value) {
      push('BR-01', 'ERROR', 1, 'Missing cbc:CustomizationID (BT-24 specification identifier).',
        'Add urn:cen.eu:en16931:2017#compliant#urn:xeinkauf.de:kosit:xrechnung_3.0.');
    } else if (!/en16931|xrechnung|peppol|factur-x|zugferd/i.test(cust.value)) {
      push('BR-DE-21', 'WARNING', cust.line, `Unrecognized CustomizationID '${cust.value}'.`,
        'Use EN 16931 / XRechnung 3.0 / Peppol BIS 3.0 profile URI.');
    }

    const id = findTag(xml, 'ID');
    if (!id || !id.value) push('BR-02', 'ERROR', 1, 'Missing invoice number (cbc:ID / BT-1).', 'Provide a unique invoice ID.');

    const issueDate = findTag(xml, 'IssueDate');
    if (!issueDate || !isValidIsoDate(issueDate.value)) {
      push('BR-03', 'ERROR', issueDate ? issueDate.line : 1,
        'Missing or invalid IssueDate (BT-2); expected strict YYYY-MM-DD.', 'Format IssueDate as ISO-8601 YYYY-MM-DD.');
    }

    const currency = findTag(xml, 'DocumentCurrencyCode');
    if (!currency || !/^[A-Z]{3}$/.test(currency.value)) {
      push('BR-05', 'ERROR', currency ? currency.line : 1, 'Missing or invalid DocumentCurrencyCode (ISO 4217).', 'Set e.g. EUR.');
    }

    const typeCode = findTag(xml, 'InvoiceTypeCode') || findTag(xml, 'CreditNoteTypeCode');
    if (!typeCode || !/^\d{3}$/.test(typeCode.value)) {
      push('BR-DE-17', 'WARNING', typeCode ? typeCode.line : 1, 'Missing or non-3-digit InvoiceTypeCode (BT-3).', 'Use e.g. 380 (Invoice) or 381 (CreditNote).');
    }

    const buyerRef = findTag(xml, 'BuyerReference');
    if (!buyerRef || !buyerRef.value) {
      push('BR-DE-15', 'ERROR', 1, 'Missing cbc:BuyerReference (BT-10 / Leitweg-ID required for XRechnung).',
        'Add valid Leitweg-ID or buyer reference.');
    } else {
      const lw = validateLeitwegId(buyerRef.value);
      if (lw.isLeitweg && !lw.valid) {
        push('BR-DE-15', 'ERROR', buyerRef.line, `Invalid Leitweg-ID '${buyerRef.value}': ${lw.reason}`,
          'Fix ISO 7064 Mod 97-10 check digit.');
      }
    }

    const sellerBlock = extractBlock(xml, 'AccountingSupplierParty');
    if (!sellerBlock || !findTag(sellerBlock, 'Name')) {
      push('BR-06', 'ERROR', 1, 'Missing Seller Name (AccountingSupplierParty / BT-27).', 'Provide legal seller name.');
    }
    const sellerTaxBlock = sellerBlock ? extractBlock(sellerBlock, 'PartyTaxScheme') : '';
    const sellerVat = sellerTaxBlock ? findTag(sellerTaxBlock, 'CompanyID') : null;
    if (!sellerVat || !sellerVat.value) {
      push('BR-DE-16', 'ERROR', 1, 'Missing Seller VAT/Tax identifier (BT-31 / BT-32).', 'Provide DE + 9 digits USt-IdNr or Steuernummer.');
    } else if (/^DE/.test(sellerVat.value) && !/^DE\d{9}$/.test(sellerVat.value)) {
      push('BR-DE-16', 'ERROR', sellerVat.line || 1, `Invalid German USt-IdNr '${sellerVat.value}' (expected DE + 9 digits).`, 'Correct seller VAT ID.');
    }
    const contact = sellerBlock ? extractBlock(sellerBlock, 'Contact') : '';
    if (!contact || !findTag(contact, 'ElectronicMail') || !findTag(contact, 'Telephone')) {
      push('BR-DE-2', 'WARNING', 1, 'Seller Contact incomplete (XRechnung BR-DE-2/5/6/7 requires name, phone, and email).',
        'Add cbc:Name, cbc:Telephone, and cbc:ElectronicMail under cac:Contact.');
    }

    const buyerBlock = extractBlock(xml, 'AccountingCustomerParty');
    if (!buyerBlock || !findTag(buyerBlock, 'Name')) {
      push('BR-07', 'ERROR', 1, 'Missing Buyer Name (AccountingCustomerParty / BT-44).', 'Provide legal buyer name.');
    }

    const lines = findAllTags(xml, 'InvoiceLine');
    const cnLines = findAllTags(xml, 'CreditNoteLine');
    if (lines.length === 0 && cnLines.length === 0) {
      push('BR-16', 'ERROR', 1, 'Invoice contains zero InvoiceLine / CreditNoteLine items.', 'Add at least one invoice line.');
    }

    // Payment IBAN & BIC validation
    const payee = extractBlock(xml, 'PayeeFinancialAccount');
    if (payee) {
      const iban = findTag(payee, 'ID');
      if (iban && iban.value) {
        const res = validateIban(iban.value);
        if (!res.valid) {
          push('IBAN-MOD97', 'ERROR', iban.line, `Invalid Payee IBAN '${iban.value}': ${res.reason}`, 'Fix IBAN check digits.');
        }
      }
      const fin = extractBlock(payee, 'FinancialInstitutionBranch');
      const bic = fin ? findTag(fin, 'ID') : null;
      if (bic && bic.value && !validateBic(bic.value)) {
        push('BIC-FMT', 'WARNING', bic.line, `Invalid SWIFT/BIC format '${bic.value}'.`, 'Use 8 or 11 character BIC.');
      }
    }

    // Exact cent arithmetic (BR-CO-10/13/14/15/16)
    const lmt = extractBlock(xml, 'LegalMonetaryTotal');
    const lineExt = lmt ? parseMinorUnits((findTag(lmt, 'LineExtensionAmount') || {}).value) : null;
    const taxExcl = lmt ? parseMinorUnits((findTag(lmt, 'TaxExclusiveAmount') || {}).value) : null;
    const taxIncl = lmt ? parseMinorUnits((findTag(lmt, 'TaxInclusiveAmount') || {}).value) : null;
    const payable = lmt ? parseMinorUnits((findTag(lmt, 'PayableAmount') || {}).value) : null;
    const taxTotalBlock = extractBlock(xml, 'TaxTotal');
    const taxAmt = taxTotalBlock ? parseMinorUnits((findTag(taxTotalBlock, 'TaxAmount') || {}).value) : null;

    if (lines.length > 0 && lineExt !== null) {
      let sum = 0n;
      let allOk = true;
      for (const ln of lines) {
        const ext = findTag(ln.value, 'LineExtensionAmount');
        const cents = ext ? parseMinorUnits(ext.value) : null;
        if (cents === null) allOk = false;
        else sum += cents;
      }
      if (allOk && sum !== lineExt) {
        push('BR-CO-10', 'ERROR', (findTag(xml, 'LineExtensionAmount') || {}).line || 1,
          `LineExtensionAmount mismatch: header ${lineExt} cents != sum of lines ${sum} cents.`,
          'Recompute LegalMonetaryTotal/LineExtensionAmount to match exact line sums.');
      }
    }
    if (taxExcl !== null && taxAmt !== null && taxIncl !== null && taxExcl + taxAmt !== taxIncl) {
      push('BR-CO-15', 'ERROR', (findTag(xml, 'TaxInclusiveAmount') || {}).line || 1,
        `TaxInclusiveAmount mismatch: ${taxExcl} + ${taxAmt} != ${taxIncl} cents.`,
        'Ensure TaxInclusiveAmount = TaxExclusiveAmount + TaxAmount exactly.');
    }
    if (taxIncl !== null && payable !== null && payable !== taxIncl && !lmt.includes('PrepaidAmount')) {
      push('BR-CO-16', 'ERROR', (findTag(xml, 'PayableAmount') || {}).line || 1,
        `PayableAmount (${payable} cents) != TaxInclusiveAmount (${taxIncl} cents) without PrepaidAmount.`,
        'Set PayableAmount equal to TaxInclusiveAmount (minus PrepaidAmount).');
    }
  } else if (syntax === 'CII') {
    const id = findTag(xml, 'ID');
    if (!id || !id.value) push('BR-02', 'ERROR', 1, 'Missing CII invoice ID (ExchangedDocument/ID).', 'Provide invoice number.');
    const d102 = findTag(xml, 'DateTimeString');
    if (!d102 || !isValidIsoDate(d102.value)) {
      push('BR-03', 'ERROR', d102 ? d102.line : 1, 'Missing or invalid CII DateTimeString (YYYYMMDD).', 'Use valid format 102 date.');
    }
    const curr = findTag(xml, 'InvoiceCurrencyCode');
    if (!curr || !/^[A-Z]{3}$/.test(curr.value)) {
      push('BR-05', 'ERROR', curr ? curr.line : 1, 'Missing or invalid InvoiceCurrencyCode.', 'Set ISO 4217 code e.g. EUR.');
    }
    const ref = findTag(xml, 'BuyerReference');
    if (!ref || !ref.value) {
      push('BR-DE-15', 'ERROR', 1, 'Missing BuyerReference (BT-10 / Leitweg-ID).', 'Add BuyerReference for XRechnung/ZUGFeRD.');
    } else {
      const lw = validateLeitwegId(ref.value);
      if (lw.isLeitweg && !lw.valid) {
        push('BR-DE-15', 'ERROR', ref.line, `Invalid Leitweg-ID '${ref.value}': ${lw.reason}`, 'Fix check digit.');
      }
    }
    const iban = findTag(xml, 'IBANID');
    if (iban && iban.value) {
      const res = validateIban(iban.value);
      if (!res.valid) push('IBAN-MOD97', 'ERROR', iban.line, `Invalid CII IBAN '${iban.value}': ${res.reason}`, 'Fix IBAN check digits.');
    }
    const taxBasis = parseMinorUnits((findTag(xml, 'TaxBasisTotalAmount') || {}).value);
    const taxTotal = parseMinorUnits((findTag(xml, 'TaxTotalAmount') || {}).value);
    const grandTotal = parseMinorUnits((findTag(xml, 'GrandTotalAmount') || {}).value);
    if (taxBasis !== null && taxTotal !== null && grandTotal !== null && taxBasis + taxTotal !== grandTotal) {
      push('BR-CO-15', 'ERROR', (findTag(xml, 'GrandTotalAmount') || {}).line || 1,
        `CII GrandTotalAmount mismatch: ${taxBasis} + ${taxTotal} != ${grandTotal} cents.`,
        'Reconcile TaxBasisTotalAmount + TaxTotalAmount = GrandTotalAmount.');
    }
  }

  return { syntax, findings };
}

function buildEvidenceReport(filePath, result) {
  const payload = JSON.stringify({ filePath, syntax: result.syntax, findings: result.findings });
  const seal = crypto.createHash('sha256').update(payload).digest('hex');
  const lines = [
    '# XRechnung / E-Rechnung Audit Report',
    `- File: \`${filePath}\``,
    `- Detected Syntax: \`${result.syntax || 'non-invoice'}\``,
    `- Findings: \`${result.findings.length}\``,
    `- SHA-256 Seal: \`${seal}\``,
    '',
    '| Rule | Severity | Line | Message |',
    '|---|---|---|---|',
    ...result.findings.map(f => `| ${f.ruleId} | ${f.severity} | ${f.line} | ${f.message.replace(/\|/g, '\\|')} |`),
  ];
  return lines.join('\n') + '\n';
}

module.exports = {
  stripXmlCommentsPreservingLines,
  detectInvoiceSyntax,
  validateIban,
  validateBic,
  validateLeitwegId,
  validateInvoiceXml,
  buildEvidenceReport,
};
