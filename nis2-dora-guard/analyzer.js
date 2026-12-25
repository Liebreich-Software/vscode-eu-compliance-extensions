'use strict';

const crypto = require('node:crypto');

function leiToDigits(str) {
  let out = '';
  for (let i = 0; i < str.length; i++) {
    const c = str.charCodeAt(i);
    if (c >= 48 && c <= 57) out += str[i];
    else if (c >= 65 && c <= 90) out += String(c - 55);
    else return null;
  }
  return out;
}

function computeLeiCheckDigits(base18) {
  const norm = String(base18 || '').trim().toUpperCase();
  if (!/^[0-9A-Z]{18}$/.test(norm)) throw new Error('LEI base must be 18 [0-9A-Z] chars');
  return String(98n - (BigInt(leiToDigits(norm) + '00') % 97n)).padStart(2, '0');
}

function validateLei(raw) {
  const norm = String(raw || '').trim().toUpperCase();
  if (!norm) return { valid: false, reason: 'LEI is empty.' };
  if (norm.length !== 20 || !/^[0-9A-Z]{18}[0-9]{2}$/.test(norm)) {
    return { valid: false, reason: `ISO 17442 LEI must be 18 [0-9A-Z] chars + 2 digits (got ${norm.length}).` };
  }
  const cd = Number(norm.slice(18, 20));
  if (cd < 2 || cd > 98) return { valid: false, reason: 'LEI check digits must be 02..98.' };
  const digits = leiToDigits(norm);
  if (!digits || BigInt(digits) % 97n !== 1n) {
    return { valid: false, reason: `ISO 17442 Mod 97-10 checksum failed (expected ${computeLeiCheckDigits(norm.slice(0, 18))}).` };
  }
  return { valid: true, normalized: norm };
}

const REQUIRED_ROI_KEYS = ['lei', 'critical', 'substitut', 'exit', 'residency', 'audit'];

function analyzeNis2Dora(filePath, text, refDateIso = new Date().toISOString().slice(0, 10)) {
  const findings = [];
  if (!text || !text.trim()) return findings;
  const normPath = String(filePath || '').replace(/\\/g, '/').toLowerCase();
  if (/\/(?:node_modules|\.git|dist|build)\/|package-lock\.json|yarn\.lock|pnpm-lock\.yaml/.test(normPath)) {
    return findings;
  }
  const base = normPath.includes('/') ? normPath.slice(normPath.lastIndexOf('/') + 1) : normPath;
  const lines = text.split(/\r?\n/);
  const refMs = Date.parse(refDateIso + 'T00:00:00Z');

  const push = (ruleId, regulation, article, severity, line, message, remediation) => {
    findings.push({ ruleId, regulation, article, severity, filePath, line: Math.max(1, line), message, remediation });
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();
    const ln = i + 1;
    if (!trimmed || line.includes('nis2-dora-ignore') || /^(?:#|\/\/|\/\*|\*)/.test(trimmed)) continue;

    if (/\b(?:audit[_-]?log(?:ging)?|skip[_-]?risk[_-]?assessment|enable[_-]?audit)\b["']?\s*[:=]\s*["']?(?:false|disabled|off|none|0)\b/i.test(line)
        || /\b(?:skip[_-]?risk[_-]?assessment|disable[_-]?audit)\b["']?\s*[:=]\s*["']?(?:true|yes|1)\b/i.test(line)) {
      push('NIS2-01', 'NIS2', 'Art. 21(2)(a)', 'ERROR', ln, 'Risk assessment or audit logging appears disabled.', 'Enable audit logging and formal risk assessment.');
    }
    const retM = /\b(?:audit[_-]?)?retention[_-]?days\b["']?\s*[:=]\s*["']?(\d+)\b/i.exec(line);
    if (retM && Number(retM[1]) < 365) {
      push('NIS2-01', 'NIS2', 'Art. 21(2)(a)', 'WARNING', ln, `Audit log retention (${retM[1]}d) is below 365-day baseline.`, 'Set retention >= 365 days.');
    }

    const slaM = /\b(early[_-]?warning[_-]?hours|incident[_-]?(?:notify|notification|report(?:ing)?)[_-]?hours|sla[_-]?hours)\b["']?\s*[:=]\s*["']?(\d+)\b/i.exec(line);
    if (slaM) {
      const maxH = slaM[1].toLowerCase().includes('early') ? 24 : 72;
      if (Number(slaM[2]) > maxH) {
        push('NIS2-02', 'NIS2', 'Art. 23', 'ERROR', ln, `Incident reporting SLA (${slaM[2]}h) exceeds NIS2 ${maxH}h limit.`, `Set early warning <= 24h, notification <= 72h.`);
      }
    }

    if (/\b(?:backups?[_-]?enabled|backup|backup[_-]?encryption|dr[_-]?enabled)\b["']?\s*[:=]\s*["']?(?:false|disabled|none|off)\b/i.test(line)) {
      push('NIS2-03', 'NIS2', 'Art. 21(2)(c)', 'ERROR', ln, 'Backups, encryption, or DR appears disabled.', 'Enable encrypted, immutable automated backups.');
    }
    const rtoM = /\b(rto[_-]?hours|rpo[_-]?hours)\b["']?\s*[:=]\s*["']?(\d+)\b/i.exec(line);
    if (rtoM && Number(rtoM[2]) > 24) {
      push('NIS2-03', 'NIS2', 'Art. 21(2)(c)', 'WARNING', ln, `${rtoM[1]} (${rtoM[2]}h) exceeds 24h resilience target.`, 'Target RTO/RPO <= 24h.');
    }

    const latestM = /^\s*(?:FROM|image\s*:)\s+['"]?([a-zA-Z0-9._\-/:]+):latest(?:\s|$|['"])/i.exec(line);
    if (latestM && (base.startsWith('dockerfile') || base.endsWith('.yml') || base.endsWith('.yaml'))) {
      push('NIS2-04', 'NIS2', 'Art. 21(2)(d)', 'WARNING', ln, `Unpinned container image '${latestM[1]}:latest'.`, 'Pin immutable tag and @sha256 digest.');
    }
    if (/\b(?:verify[_-]?signature|sbom[_-]?required)\b["']?\s*[:=]\s*["']?(?:false|0)\b|\ballow[_-]?unsigned\b["']?\s*[:=]\s*["']?(?:true|1)\b/i.test(line)) {
      push('NIS2-04', 'NIS2', 'Art. 21(2)(d)', 'ERROR', ln, 'Signature verification or SBOM enforcement disabled.', 'Require signed artifacts and CycloneDX/SPDX SBOM.');
    }

    if (/\b(?:TLSv1(?:\.[01])?(?!\.\d)|SSLv[23]|TLS_1_0|TLS_1_1)\b/i.test(line)) {
      push('NIS2-05', 'NIS2', 'Art. 21(2)(h)', 'ERROR', ln, 'Deprecated TLS/SSL protocol detected.', 'Enforce TLS 1.2+ / TLS 1.3.');
    }
    if (/\b(?:rejectUnauthorized|verify[_-]?ssl|ssl[_-]?verify|tls[_-]?verify)\b["']?\s*[:=]\s*["']?(?:false|0)\b|\bInsecureSkipVerify\s*[:=]\s*true\b/i.test(line)) {
      push('NIS2-05', 'NIS2', 'Art. 21(2)(h)', 'ERROR', ln, 'TLS certificate verification disabled (MITM risk).', 'Enable TLS verification with trusted CA.');
    }
    if (/\b(?:algorithm|cipher|hash[_-]?alg|digest|mode)\b["']?\s*[:=]\s*["']?(?:MD5|SHA-?1|RC4|DES|3DES|AES-\d+-ECB)\b/i.test(line)) {
      push('NIS2-05', 'NIS2', 'Art. 21(2)(h)', 'ERROR', ln, 'Weak crypto algorithm or ECB mode configured.', 'Use SHA-256+ and AES-256-GCM / ChaCha20-Poly1305.');
    }

    if (/\b(?:mfa|mfa[_-]?required|enforce[_-]?mfa|two[_-]?factor|rbac|rbac[_-]?enabled)\b["']?\s*[:=]\s*["']?(?:false|disabled|off|0)\b/i.test(line)) {
      push('NIS2-06', 'NIS2', 'Art. 21(2)(j)', 'ERROR', ln, 'MFA or RBAC appears disabled.', 'Enforce phishing-resistant MFA and RBAC.');
    }
    if (/\b(?:disable[_-]?auth|allow[_-]?anonymous|anonymous[_-]?access)\b["']?\s*[:=]\s*["']?(?:true|yes|1)\b|\bPermitRootLogin\s+yes\b/i.test(line)) {
      push('NIS2-06', 'NIS2', 'Art. 21(2)(j)', 'ERROR', ln, 'Auth bypass, anonymous access, or root SSH enabled.', 'Disable anonymous/root login and require MFA.');
    }

    const leiRe = /\b(?:provider[_-]?|entity[_-]?|vendor[_-]?|ict[_-]?)?lei(?:[_-]?code)?\b["']?\s*[:=]\s*["']?([0-9A-Za-z]{4,32})["']?/gi;
    let lm;
    while ((lm = leiRe.exec(line)) !== null) {
      const res = validateLei(lm[1]);
      if (!res.valid) {
        push('DORA-01', 'DORA', 'Art. 28(3)', 'ERROR', ln, `Invalid ISO 17442 LEI '${lm[1]}': ${res.reason}`, 'Replace with valid Mod 97-10 LEI.');
      }
    }

    const di = /\b(?:initial[_-]?notification[_-]?hours|dora[_-]?initial[_-]?hours)\b["']?\s*[:=]\s*["']?(\d+)\b/i.exec(line);
    if (di && Number(di[1]) > 4) {
      push('DORA-03', 'DORA', 'Art. 19(4)', 'ERROR', ln, `DORA initial notification (${di[1]}h) exceeds 4h target.`, 'Set <= 4h after major-incident classification.');
    }
    const dm = /\b(?:intermediate[_-]?report[_-]?hours|dora[_-]?intermediate[_-]?hours)\b["']?\s*[:=]\s*["']?(\d+)\b/i.exec(line);
    if (dm && Number(dm[1]) > 72) {
      push('DORA-03', 'DORA', 'Art. 19(4)', 'ERROR', ln, `DORA intermediate report (${dm[1]}h) exceeds 72h limit.`, 'Set <= 72h.');
    }

    if (/\b(?:penetration[_-]?test(?:ing)?|tlpt[_-]?enabled|resilience[_-]?testing)\b["']?\s*[:=]\s*["']?(?:false|disabled|off|none)\b/i.test(line)) {
      push('DORA-04', 'DORA', 'Art. 24-27', 'WARNING', ln, 'Resilience testing / TLPT disabled.', 'Schedule annual resilience tests.');
    }
    const td = /\b(?:last[_-]?(?:tlpt|pentest|resilience[_-]?test)[_-]?date)\b["']?\s*[:=]\s*["']?(\d{4}-\d{2}-\d{2})["']?/i.exec(line);
    if (td) {
      const tMs = Date.parse(td[1] + 'T00:00:00Z');
      if (!Number.isNaN(tMs) && (refMs - tMs) / 86400000 > 365) {
        push('DORA-04', 'DORA', 'Art. 24', 'WARNING', ln, `Last resilience test (${td[1]}) is older than 365 days.`, 'Run updated resilience/penetration test.');
      }
    }

    if (/\b(?:exit[_-]?(?:strategy|plan)(?:[_-]?status)?)\b["']?\s*[:=]\s*["']?(?:none|missing|tbd|null|n\/a|false)["']?(?:\s|,|$)/i.test(line)) {
      push('DORA-05', 'DORA', 'Art. 28(8)', 'ERROR', ln, 'ICT exit strategy missing or TBD.', 'Document tested exit/transition plan.');
    }
    if (/\b(?:single[_-]?vendor[_-]?lock[_-]?in|substitutability)\b["']?\s*[:=]\s*["']?(?:true|none|non[_-]?substitutable)["']?/i.test(line)) {
      push('DORA-05', 'DORA', 'Art. 29', 'WARNING', ln, 'Single-vendor concentration / non-substitutability flagged.', 'Assess fallback providers and concentration risk.');
    }
  }

  if (base === 'security.txt' && !text.includes('nis2-dora-ignore') && !/^\s*Contact\s*:\s*\S+/im.test(text)) {
    push('NIS2-02', 'NIS2', 'Art. 21(2)(e)', 'WARNING', 1, "security.txt missing 'Contact:' field.", 'Add Contact: mailto:security@domain.tld.');
  }

  if (base.endsWith('.csv') && lines.length > 0 && !text.includes('nis2-dora-ignore')) {
    const hLow = lines[0].toLowerCase();
    const looksRoi = (hLow.includes('lei') || hLow.includes('vendor') || hLow.includes('provider'))
      && (hLow.includes('ict') || hLow.includes('dora') || hLow.includes('roi') || hLow.includes('critical') || normPath.includes('roi') || normPath.includes('dora'));
    if (looksRoi) {
      const missing = REQUIRED_ROI_KEYS.filter(k => !hLow.includes(k));
      if (missing.length > 0) {
        push('DORA-02', 'DORA', 'Art. 28(3)', 'ERROR', 1, `DORA RoI CSV missing columns: ${missing.join(', ')}.`, 'Add LEI, criticality, substitutability, exit, residency, and audit columns.');
      }
      const cols = lines[0].split(/[,;]/).map(s => s.replace(/"/g, '').trim().toLowerCase());
      const leiCol = cols.findIndex(c => c === 'lei' || c.endsWith('_lei') || c.includes('lei_code'));
      if (leiCol >= 0) {
        for (let r = 1; r < lines.length; r++) {
          if (!lines[r].trim()) continue;
          const cells = lines[r].split(/[,;]/);
          const cell = (cells[leiCol] || '').replace(/"/g, '').trim();
          if (cell) {
            const res = validateLei(cell);
            if (!res.valid) push('DORA-01', 'DORA', 'Art. 28(3)', 'ERROR', r + 1, `Invalid LEI '${cell}': ${res.reason}`, 'Fix ISO 17442 LEI check digit.');
          }
        }
      }
    }
  }

  if (base.endsWith('.json') && (base.includes('sbom') || base.includes('bom')) && !text.includes('nis2-dora-ignore')) {
    if (!text.includes('"bomFormat"') && !text.includes('"spdxVersion"')) {
      push('NIS2-04', 'NIS2', 'Art. 21(2)(d)', 'WARNING', 1, 'SBOM JSON missing bomFormat (CycloneDX) or spdxVersion (SPDX).', 'Emit standards-compliant SBOM.');
    }
  }

  return findings;
}

function buildEvidenceReport(filePath, findings) {
  const seal = crypto.createHash('sha256').update(JSON.stringify({ filePath, findings })).digest('hex');
  return [
    '# NIS2 & DORA Compliance Evidence Report',
    `- File: \`${filePath}\``,
    `- Findings: \`${findings.length}\``,
    `- SHA-256 Seal: \`${seal}\``,
    '',
    '| Rule | Reg | Article | Severity | Line | Message |',
    '|---|---|---|---|---|---|',
    ...findings.map(f => `| ${f.ruleId} | ${f.regulation} | ${f.article} | ${f.severity} | ${f.line} | ${f.message.replace(/\|/g, '\\|')} |`),
  ].join('\n') + '\n';
}

module.exports = { computeLeiCheckDigits, validateLei, analyzeNis2Dora, buildEvidenceReport };
