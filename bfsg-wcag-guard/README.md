# BFSG, BITV 2.0 & WCAG 2.2 AA Live Guard

**100% offline, zero-egress** static accessibility linter for **BFSG (Barrierefreiheitsstärkungsgesetz)**, **BITV 2.0**, **EN 301 549**, and **WCAG 2.2 AA**.

## Verified Rule Coverage
- Document & Zoom: `BFSG-DOC-LANG`, `BFSG-DOC-TITLE`, `BFSG-VIEWPORT-ZOOM`, `BFSG-HEADING-SKIP`, `BFSG-IFRAME-TITLE`
- Media & Images: `BFSG-IMG-ALT` (catches missing & raw-filename alt), `BFSG-AUTOPLAY-MEDIA`
- Keyboard & Forms: `BFSG-EMPTY-BUTTON`, `BFSG-EMPTY-LINK`, `BFSG-CLICKABLE-DIV`, `BFSG-POSITIVE-TABINDEX`, `BFSG-FORM-LABEL`, `BFSG-ARIA-INVALID-ROLE`
- CSS & WCAG 2.2 AA: `BFSG-OUTLINE-NONE`, `BFSG-LOW-CONTRAST` (exact sRGB luminance), `BFSG-TARGET-SIZE` (`24×24px` SC 2.5.8)

Supports inline `bfsg-ignore` suppressions and **SHA-256 Markdown audit report export**.

## Online Checker, JetBrains Plugin & Support
- **Free Online BFSG & Website Checker:** https://liebreichsoftware.com/tools/de/website-rechtssicherheit-check/
- **JetBrains IDE Team Plugin (30-day trial):** https://plugins.jetbrains.com/plugin/37130-bfsg--wcag-2-2-aa-live-guard
- **BFSG Index:** https://liebreichsoftware.com/bfsg-index/
- **Support:** https://liebreichsoftware.com/support.html · `support@liebreichsoftware.com`
