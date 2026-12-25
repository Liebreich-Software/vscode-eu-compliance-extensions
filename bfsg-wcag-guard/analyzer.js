'use strict';

const crypto = require('node:crypto');

const NAMED_COLORS = {
  black: [0, 0, 0], white: [255, 255, 255], red: [255, 0, 0], green: [0, 128, 0],
  lime: [0, 255, 0], blue: [0, 0, 255], yellow: [255, 255, 0], gray: [128, 128, 128],
  grey: [128, 128, 128], silver: [192, 192, 192], darkgray: [169, 169, 169],
  lightgray: [211, 211, 211], dimgray: [105, 105, 105], maroon: [128, 0, 0],
  purple: [128, 0, 128], navy: [0, 0, 128], teal: [0, 128, 128], orange: [255, 165, 0],
};

const VALID_ARIA_ROLES = new Set([
  'alert', 'alertdialog', 'application', 'article', 'banner', 'blockquote', 'button',
  'caption', 'cell', 'checkbox', 'code', 'columnheader', 'combobox', 'complementary',
  'contentinfo', 'definition', 'deletion', 'dialog', 'directory', 'document', 'emphasis',
  'feed', 'figure', 'form', 'generic', 'grid', 'gridcell', 'group', 'heading', 'img',
  'insertion', 'link', 'list', 'listbox', 'listitem', 'log', 'main', 'marquee', 'math',
  'menu', 'menubar', 'menuitem', 'menuitemcheckbox', 'menuitemradio', 'meter', 'navigation',
  'none', 'note', 'option', 'paragraph', 'presentation', 'progressbar', 'radio', 'radiogroup',
  'region', 'row', 'rowgroup', 'rowheader', 'scrollbar', 'search', 'searchbox', 'separator',
  'slider', 'spinbutton', 'status', 'strong', 'subscript', 'superscript', 'switch', 'tab',
  'table', 'tablist', 'tabpanel', 'term', 'textbox', 'time', 'timer', 'toolbar', 'tooltip',
  'tree', 'treegrid', 'treeitem',
]);

function parseColor(raw) {
  if (!raw) return null;
  const s = raw.trim().toLowerCase();
  if (NAMED_COLORS[s]) return NAMED_COLORS[s];
  if (s.startsWith('#')) {
    const h = s.slice(1);
    if (/^[0-9a-f]{3}$/.test(h)) {
      return [parseInt(h[0] + h[0], 16), parseInt(h[1] + h[1], 16), parseInt(h[2] + h[2], 16)];
    }
    if (/^[0-9a-f]{6}$/.test(h)) {
      return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
    }
    return null;
  }
  const m = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([0-9.]+))?\s*\)$/.exec(s);
  if (m) {
    if (m[4] !== undefined && Number(m[4]) < 1) return null; // skip translucent alpha
    return [Number(m[1]), Number(m[2]), Number(m[3])];
  }
  return null;
}

function relativeLuminance([r, g, b]) {
  const ch = v => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(b);
}

function contrastRatio(c1, c2) {
  const l1 = relativeLuminance(c1);
  const l2 = relativeLuminance(c2);
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return (hi + 0.05) / (lo + 0.05);
}

function lineOf(text, idx) {
  let line = 1;
  for (let i = 0; i < idx && i < text.length; i++) {
    if (text.charCodeAt(i) === 10) line++;
  }
  return line;
}

function analyzeBfsg(filePath, text) {
  const findings = [];
  if (!text || !text.trim()) return findings;
  const lowerPath = String(filePath || '').toLowerCase();
  const isCss = lowerPath.endsWith('.css') || lowerPath.endsWith('.scss');
  const lines = text.split(/\r?\n/);

  const push = (ruleId, severity, line, wcag, message, remediation) => {
    const lineText = lines[Math.max(0, line - 1)] || '';
    if (lineText.includes('bfsg-ignore')) return;
    findings.push({ ruleId, severity, filePath, line: Math.max(1, line), wcag, message, remediation });
  };

  if (!isCss) {
    // Document-level HTML checks
    const isFullDoc = /<!doctype\s+html|<html\b/i.test(text);
    if (isFullDoc) {
      const htmlTag = /<html\b([^>]*)>/i.exec(text);
      if (htmlTag && !/\blang\s*=\s*["'][a-zA-Z]{2,}(?:-[a-zA-Z0-9]+)*["']/i.test(htmlTag[1])) {
        push('BFSG-DOC-LANG', 'ERROR', lineOf(text, htmlTag.index), 'WCAG 3.1.1 (A)',
          '<html> element missing valid BCP-47 lang attribute.', 'Add lang="de" or lang="en".');
      }
      if (!/<title\b[^>]*>\s*\S[\s\S]*?<\/title>/i.test(text)) {
        push('BFSG-DOC-TITLE', 'ERROR', 1, 'WCAG 2.4.2 (A)',
          'Document missing non-empty <title> element.', 'Add a descriptive <title> inside <head>.');
      }
      const metaVp = /<meta\b[^>]*name\s*=\s*["']viewport["'][^>]*>/i.exec(text);
      if (metaVp && (/user-scalable\s*=\s*(?:no|0)/i.test(metaVp[0]) || /maximum-scale\s*=\s*(?:1(?:\.0)?|0\.\d+)/i.test(metaVp[0]))) {
        push('BFSG-VIEWPORT-ZOOM', 'ERROR', lineOf(text, metaVp.index), 'WCAG 1.4.4 (AA)',
          'Viewport meta disables pinch-to-zoom (user-scalable=no or maximum-scale<=1).',
          'Remove user-scalable=no and allow scaling >= 2.0.');
      }
    }

    // 1. img alt check
    const imgRe = /<img\b([^>]*)>/gi;
    let m;
    while ((m = imgRe.exec(text)) !== null) {
      const attrs = m[1];
      const altMatch = /\balt\s*=\s*["']([^"']*)["']/i.exec(attrs);
      if (!altMatch && !/\balt\s*=\s*\{/.test(attrs)) {
        push('BFSG-IMG-ALT', 'ERROR', lineOf(text, m.index), 'WCAG 1.1.1 (A)',
          '<img> missing alt attribute.', 'Add descriptive alt text (or alt="" for decorative images).');
      } else if (altMatch && /\.(?:png|jpe?g|gif|webp|svg)$/i.test(altMatch[1].trim())) {
        push('BFSG-IMG-ALT', 'WARNING', lineOf(text, m.index), 'WCAG 1.1.1 (A)',
          `<img> alt text looks like a raw filename ('${altMatch[1]}').`, 'Replace with meaningful description.');
      }
    }

    // 2. Empty buttons
    const btnRe = /<button\b([^>]*)>([\s\S]*?)<\/button>/gi;
    while ((m = btnRe.exec(text)) !== null) {
      const attrs = m[1];
      const inner = m[2].replace(/<[^>]+>/g, '').trim();
      const hasName = /\baria-label\s*=|\baria-labelledby\s*=|\btitle\s*=/i.test(attrs) || inner.length > 0;
      if (!hasName) {
        push('BFSG-EMPTY-BUTTON', 'ERROR', lineOf(text, m.index), 'WCAG 4.1.2 (A)',
          '<button> has no accessible text or aria-label.', 'Add visible text or aria-label.');
      }
    }

    // 3. Empty links
    const aRe = /<a\b([^>]*)>([\s\S]*?)<\/a>/gi;
    while ((m = aRe.exec(text)) !== null) {
      const attrs = m[1];
      const inner = m[2].replace(/<[^>]+>/g, '').trim();
      const hasImgAlt = /<img\b[^>]*alt\s*=\s*["'][^"']+["']/i.test(m[2]);
      const hasName = /\baria-label\s*=|\baria-labelledby\s*=|\btitle\s*=/i.test(attrs) || inner.length > 0 || hasImgAlt;
      if (!hasName) {
        push('BFSG-EMPTY-LINK', 'ERROR', lineOf(text, m.index), 'WCAG 2.4.4 (A)',
          '<a> link has no accessible text or aria-label.', 'Add descriptive link text or aria-label.');
      }
    }

    // 4. Clickable div/span
    const clickRe = /<(div|span)\b([^>]*\b(?:onclick|onClick)\s*=[^>]*)>/gi;
    while ((m = clickRe.exec(text)) !== null) {
      const attrs = m[2];
      const hasRole = /\brole\s*=\s*["'](?:button|link|menuitem|tab)["']/i.test(attrs);
      const hasKey = /\b(?:onkeydown|onKeyDown|onkeyup|onKeyUp|onkeypress)\s*=/i.test(attrs);
      if (!hasRole || !hasKey) {
        push('BFSG-CLICKABLE-DIV', 'WARNING', lineOf(text, m.index), 'WCAG 2.1.1 (A)',
          `Clickable <${m[1]}> lacks semantic role and/or keyboard handler.`, 'Use <button> or add role, tabindex="0", and onKeyDown.');
      }
    }

    // 5. Positive tabindex
    const tabRe = /\btabindex\s*=\s*["']?([1-9]\d*)["']?/gi;
    while ((m = tabRe.exec(text)) !== null) {
      push('BFSG-POSITIVE-TABINDEX', 'WARNING', lineOf(text, m.index), 'WCAG 2.4.3 (A)',
        `Positive tabindex="${m[1]}" breaks natural keyboard focus order.`, 'Use tabindex="0" or remove tabindex.');
    }

    // 6. Form controls without label
    const labelFors = new Set();
    const lfRe = /<label\b[^>]*\b(?:for|htmlFor)\s*=\s*["']([^"']+)["']/gi;
    while ((m = lfRe.exec(text)) !== null) labelFors.add(m[1]);
    const inputRe = /<(input|select|textarea)\b([^>]*)>/gi;
    while ((m = inputRe.exec(text)) !== null) {
      const attrs = m[2];
      if (/\btype\s*=\s*["'](?:hidden|submit|button|reset|image)["']/i.test(attrs)) continue;
      if (/\baria-label\s*=|\baria-labelledby\s*=|\btitle\s*=/i.test(attrs)) continue;
      const idM = /\bid\s*=\s*["']([^"']+)["']/i.exec(attrs);
      if (idM && labelFors.has(idM[1])) continue;
      push('BFSG-FORM-LABEL', 'ERROR', lineOf(text, m.index), 'WCAG 1.3.1 / 3.3.2 (A)',
        `<${m[1]}> control is missing an associated <label>, aria-label, or aria-labelledby.`,
        'Connect <label for="id"> or add aria-label (placeholder is not a label).');
    }

    // 7. Heading hierarchy & multiple h1
    const hRe = /<h([1-6])\b[^>]*>/gi;
    let prevH = 0;
    let h1Count = 0;
    while ((m = hRe.exec(text)) !== null) {
      const lvl = Number(m[1]);
      if (lvl === 1) {
        h1Count++;
        if (h1Count > 1 && isFullDoc) {
          push('BFSG-HEADING-SKIP', 'WARNING', lineOf(text, m.index), 'WCAG 1.3.1 (A)',
            'Multiple <h1> headings detected in the same document.', 'Use a single primary <h1> per page.');
        }
      }
      if (prevH > 0 && lvl > prevH + 1) {
        push('BFSG-HEADING-SKIP', 'WARNING', lineOf(text, m.index), 'WCAG 1.3.1 (A)',
          `Heading level skipped from <h${prevH}> to <h${lvl}>.`, `Use <h${prevH + 1}> to preserve logical outline.`);
      }
      prevH = lvl;
    }

    // 8. iframe missing title
    const ifRe = /<iframe\b([^>]*)>/gi;
    while ((m = ifRe.exec(text)) !== null) {
      if (!/\btitle\s*=\s*["'][^"']+["']|\baria-label\s*=\s*["'][^"']+["']/i.test(m[1])) {
        push('BFSG-IFRAME-TITLE', 'WARNING', lineOf(text, m.index), 'WCAG 4.1.2 (A)',
          '<iframe> is missing a non-empty title attribute.', 'Add title="Descriptive embed name".');
      }
    }

    // 9. autoplay media without muted
    const mediaRe = /<(video|audio)\b([^>]*\bautoplay\b[^>]*)>/gi;
    while ((m = mediaRe.exec(text)) !== null) {
      if (!/\bmuted\b/i.test(m[2])) {
        push('BFSG-AUTOPLAY-MEDIA', 'WARNING', lineOf(text, m.index), 'WCAG 1.4.2 (A)',
          `<${m[1]} autoplay> is missing muted attribute.`, 'Add muted (and controls) or remove autoplay.');
      }
    }

    // 10. Invalid ARIA role / aria-hidden on focusable element
    const roleRe = /\brole\s*=\s*["']([a-zA-Z0-9_-]+)["']/gi;
    while ((m = roleRe.exec(text)) !== null) {
      if (!VALID_ARIA_ROLES.has(m[1].toLowerCase())) {
        push('BFSG-ARIA-INVALID-ROLE', 'ERROR', lineOf(text, m.index), 'WCAG 4.1.2 (A)',
          `Invalid ARIA role="${m[1]}".`, 'Use a valid WAI-ARIA role name.');
      }
    }
    const hidRe = /<(button|a|input|select|textarea)\b([^>]*\baria-hidden\s*=\s*["']true["'][^>]*)>/gi;
    while ((m = hidRe.exec(text)) !== null) {
      push('BFSG-ARIA-INVALID-ROLE', 'ERROR', lineOf(text, m.index), 'WCAG 4.1.2 (A)',
        `Focusable <${m[1]}> has aria-hidden="true".`, 'Remove aria-hidden or set tabindex="-1".');
    }
  }

  // CSS rules (also scanned in inline <style> blocks)
  const cssBlockRe = isCss ? /([^{}]+)\{([^{}]+)\}/g : /<style[^>]*>([\s\S]*?)<\/style>/gi;
  const parseCssRules = (css, baseOffset) => {
    const ruleRe = /([^{}]+)\{([^{}]+)\}/g;
    let rm;
    while ((rm = ruleRe.exec(css)) !== null) {
      const sel = rm[1].trim();
      const body = rm[2];
      const line = lineOf(text, baseOffset + rm.index);

      // outline: none without replacement
      if (/outline\s*:\s*(?:none|0)\b/i.test(body) && !/box-shadow|border(?:-color)?\s*:/i.test(body)) {
        push('BFSG-OUTLINE-NONE', 'WARNING', line, 'WCAG 2.4.7 (AA)',
          `Selector '${sel}' removes focus outline without visible replacement.`,
          'Add :focus-visible outline, border, or box-shadow indicator.');
      }

      // Contrast check
      const fgM = /(?:^|;)\s*color\s*:\s*([^;!}]+)/i.exec(body);
      const bgM = /background(?:-color)?\s*:\s*([^;!}]+)/i.exec(body);
      if (fgM && bgM) {
        const fg = parseColor(fgM[1]);
        const bg = parseColor(bgM[1]);
        if (fg && bg) {
          const ratio = contrastRatio(fg, bg);
          const isLarge = /font-size\s*:\s*(?:2[4-9]|[3-9]\d)px/i.test(body);
          const minR = isLarge ? 3.0 : 4.5;
          if (ratio < minR) {
            push('BFSG-LOW-CONTRAST', 'WARNING', line, 'WCAG 1.4.3 (AA)',
              `Color contrast ${ratio.toFixed(2)}:1 in '${sel}' is below WCAG 2.2 AA minimum (${minR}:1).`,
              'Darken foreground or lighten background to reach >= 4.5:1.');
          }
        }
      }

      // Target size < 24x24px on interactive controls
      if (/button|btn|input|a\b|link|icon-btn/i.test(sel)) {
        const wM = /(?:^|;)\s*(?:min-)?width\s*:\s*(\d+)px/i.exec(body);
        const hM = /(?:^|;)\s*(?:min-)?height\s*:\s*(\d+)px/i.exec(body);
        if ((wM && Number(wM[1]) < 24) || (hM && Number(hM[1]) < 24)) {
          push('BFSG-TARGET-SIZE', 'WARNING', line, 'WCAG 2.5.8 (AA)',
            `Interactive selector '${sel}' specifies hit area below 24x24px minimum.`,
            'Increase width/height or padding to at least 24x24 CSS px.');
        }
      }
    }
  };

  if (isCss) {
    parseCssRules(text, 0);
  } else {
    let sm;
    while ((sm = cssBlockRe.exec(text)) !== null) {
      parseCssRules(sm[1], sm.index);
    }
  }

  return findings;
}

function buildEvidenceReport(filePath, findings) {
  const seal = crypto.createHash('sha256').update(JSON.stringify({ filePath, findings })).digest('hex');
  return [
    '# BFSG / WCAG 2.2 AA Audit Report',
    `- File: \`${filePath}\``,
    `- Findings: \`${findings.length}\``,
    `- SHA-256 Seal: \`${seal}\``,
    '',
    '| Rule | WCAG | Severity | Line | Message |',
    '|---|---|---|---|---|',
    ...findings.map(f => `| ${f.ruleId} | ${f.wcag} | ${f.severity} | ${f.line} | ${f.message.replace(/\|/g, '\\|')} |`),
  ].join('\n') + '\n';
}

module.exports = { parseColor, contrastRatio, analyzeBfsg, buildEvidenceReport };
