'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { parseColor, contrastRatio, analyzeBfsg, buildEvidenceReport } = require('../analyzer');

test('sRGB contrast math is exact', () => {
  assert.ok(Math.abs(contrastRatio(parseColor('#000000'), parseColor('#ffffff')) - 21) < 0.01);
  assert.ok(contrastRatio(parseColor('#999999'), parseColor('#aaaaaa')) < 2.0);
});

test('Detects broken BFSG/WCAG 2.2 HTML & CSS fixtures', () => {
  const html = `<!DOCTYPE html>
<html><head><meta name="viewport" content="width=device-width, user-scalable=no">
<style>.btn { outline: none; color: #999; background: #fff; width: 16px; height: 16px; }</style>
</head><body>
  <h1>A</h1><h3>Skip</h3>
  <img src="logo.png">
  <img src="photo.jpg" alt="photo.jpg">
  <button></button>
  <a href="/x"></a>
  <div onclick="go()">Click</div>
  <span tabindex="5">Bad</span>
  <input id="email" type="text">
  <iframe src="https://example.com"></iframe>
  <video autoplay src="v.mp4"></video>
  <div role="bogusrole">X</div>
  <button aria-hidden="true">Hidden</button>
</body></html>`;
  const ids = new Set(analyzeBfsg('page.html', html).map(f => f.ruleId));
  for (const r of [
    'BFSG-DOC-LANG', 'BFSG-DOC-TITLE', 'BFSG-VIEWPORT-ZOOM', 'BFSG-HEADING-SKIP',
    'BFSG-IMG-ALT', 'BFSG-EMPTY-BUTTON', 'BFSG-EMPTY-LINK', 'BFSG-CLICKABLE-DIV',
    'BFSG-POSITIVE-TABINDEX', 'BFSG-FORM-LABEL', 'BFSG-IFRAME-TITLE',
    'BFSG-AUTOPLAY-MEDIA', 'BFSG-ARIA-INVALID-ROLE', 'BFSG-OUTLINE-NONE',
    'BFSG-LOW-CONTRAST', 'BFSG-TARGET-SIZE',
  ]) {
    assert.ok(ids.has(r), `Missing ${r}, got ${[...ids]}`);
  }
});

test('Clean accessible HTML & CSS produces 0 findings', () => {
  const clean = `<!DOCTYPE html>
<html lang="de"><head><title>Startseite</title>
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<style>.btn { outline: none; box-shadow: 0 0 0 2px #000; color: #111; background: #fff; min-width: 44px; min-height: 44px; }</style>
</head><body>
  <h1>Titel</h1><h2>Untertitel</h2>
  <img src="logo.png" alt="Liebreich Logo">
  <button>Absenden</button>
  <a href="/hilfe">Hilfe</a>
  <label for="mail">E-Mail</label><input id="mail" type="email">
  <iframe src="https://example.com" title="Karte"></iframe>
  <video autoplay muted controls src="v.mp4"></video>
  <div role="status">OK</div>
</body></html>`;
  assert.deepEqual(analyzeBfsg('clean.html', clean), []);
});

test('Inline bfsg-ignore suppresses line finding and report includes SHA-256', () => {
  assert.deepEqual(analyzeBfsg('a.html', '<img src="x.png"> <!-- bfsg-ignore -->'), []);
  const md = buildEvidenceReport('a.html', analyzeBfsg('a.html', '<img src="x.png">'));
  assert.ok(md.includes('SHA-256 Seal:'));
});
