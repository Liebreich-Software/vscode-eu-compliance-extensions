# BFSG, BITV 2.0 & WCAG 2.2 AA Live Guard

**100% offline, zero-egress** static accessibility linter for **BFSG (Barrierefreiheitsstärkungsgesetz)**, **BITV 2.0**, **EN 301 549**, and **WCAG 2.2 AA** inside VS Code, Cursor & Windsurf.

![Liebreich Zero-Egress EU Compliance Suite](https://raw.githubusercontent.com/Liebreich-Software/vscode-eu-compliance-extensions/main/docs/screens/xrechnung-desktop-above.png)

## Verified Rule Coverage
- Document & Zoom: `BFSG-DOC-LANG`, `BFSG-DOC-TITLE`, `BFSG-VIEWPORT-ZOOM`, `BFSG-HEADING-SKIP`, `BFSG-IFRAME-TITLE`
- Media & Images: `BFSG-IMG-ALT` (catches missing & raw-filename alt), `BFSG-AUTOPLAY-MEDIA`
- Keyboard & Forms: `BFSG-EMPTY-BUTTON`, `BFSG-EMPTY-LINK`, `BFSG-CLICKABLE-DIV`, `BFSG-POSITIVE-TABINDEX`, `BFSG-FORM-LABEL`, `BFSG-ARIA-INVALID-ROLE`
- CSS & WCAG 2.2 AA: `BFSG-OUTLINE-NONE`, `BFSG-LOW-CONTRAST` (exact sRGB luminance), `BFSG-TARGET-SIZE` (`24×24px` SC 2.5.8)

Supports inline `bfsg-ignore` suppressions and **SHA-256 Markdown audit report export**.
- **Free Online BFSG & Website Checker:** https://liebreichsoftware.com/tools/de/website-rechtssicherheit-check/ · **BFSG Index:** https://liebreichsoftware.com/bfsg-index/

## Production CI Gate & 2027 E-Invoicing Resources

- **Zero-Storage CI Regression Gate (`<= 16 KB` metadata, `0` XML uploads):** [E-Rechnung Release Gate (`99 €` / `199 €` / month, final price per § 19 UStG)](https://liebreichsoftware.com/de/e-rechnung-release-gate/)
- **Free Online Validator + Open-Source KoSIT v1.6.3 Report (`3` Runs · RAM-Only · Ed25519 Seal):** **19 € final price per § 19 UStG** -> [liebreichsoftware.com/tools/de/xrechnung-zugferd-pruefen/](https://liebreichsoftware.com/tools/de/xrechnung-zugferd-pruefen/) · [48h Export Fix (`390 €`, § 19 UStG)](https://liebreichsoftware.com/de/e-rechnung-48h-fix/) · [ERP Partner Program](https://liebreichsoftware.com/partner/#erp-partner)
- **JetBrains Marketplace IDE Suite (`v2027.1.0` · 7 Live · 100% Offline, Zero Egress):**
  - [XRechnung Lite (#37588)](https://plugins.jetbrains.com/plugin/37588-xrechnung-3-0--zugferd-validator-lite) · [XRechnung Pro (#37131)](https://plugins.jetbrains.com/plugin/37131-xrechnung-3-0--zugferd-en-16931-live-validator) · [ZeroLeak Lite (#37739)](https://plugins.jetbrains.com/plugin/37739-zeroleak-secret--pii-guard-lite) · [ZeroLeak Pro (#37129)](https://plugins.jetbrains.com/plugin/37129-zeroleak-secret--pii-guard) · [BFSG Lite (#37740)](https://plugins.jetbrains.com/plugin/37740-bfsg--wcag-2-2-aa-guard-lite) · [BFSG Pro (#37130)](https://plugins.jetbrains.com/plugin/37130-bfsg--wcag-2-2-aa-live-guard) · [NIS2 & DORA (#37721)](https://plugins.jetbrains.com/plugin/37721-nis2--dora-live-compliance-guard)
- **Atlassian `Runs on Atlassian` Connect-EOS `31.01.2027` Suite (`19/19` Live Zero-Egress Forge Apps):**
  - [Connect-EOS `31.01.2027` Migration Hub](https://liebreichsoftware.com/atlassian-connect-eos-migration/) · [20% DACH Solution Partner Hub](https://liebreichsoftware.com/de/partner/atlassian/) · [Zero-Egress Trust Center](https://liebreichsoftware.com/trust/) · [DORA Resilience Copilot](https://liebreichsoftware.com/apps/dora-resilience/)
- **Support:** [liebreichsoftware.com/support.html](https://liebreichsoftware.com/support.html) · `support@liebreichsoftware.com`
