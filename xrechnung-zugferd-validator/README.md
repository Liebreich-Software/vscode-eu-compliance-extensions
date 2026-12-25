# XRechnung 3.0.2, ZUGFeRD 2.3 & E-Rechnung Live Validator (EN 16931)

**100% offline, zero-egress** E-Rechnung validation directly inside VS Code, Cursor & Windsurf ahead of Germany's **01.01.2027** B2B e-invoicing mandate.

![Liebreich XRechnung 3.0.2 & ZUGFeRD Online Validator](https://raw.githubusercontent.com/Liebreich-Software/vscode-eu-compliance-extensions/main/docs/screens/xrechnung-desktop-above.png)

## Key Features
- **UBL 2.1 (Invoice/CreditNote) & UN/CEFACT CII (ZUGFeRD 2.x / Factur-X)** auto-detection — skips `pom.xml`, `plugin.xml`, `web.xml`, and config XML cleanly.
- **XXE / DTD Guard (`SEC-XXE`):** flags dangerous `<!DOCTYPE>` / `<!ENTITY>` declarations immediately.
- **Exact BigInt-Cent Reconciliation (`BR-CO-10`, `BR-CO-15`, `BR-CO-16`):** zero floating-point drift.
- **German XRechnung 3.0.2 Checks:** `BR-DE-2`, `BR-DE-15` (**ISO 7064 Mod 97-10 Leitweg-ID**), `BR-DE-16` (USt-IdNr), `BR-DE-17`, `BR-DE-21`.
- **ISO 13616 Mod-97 IBAN & SWIFT/BIC verification** across 31 European country lengths.
- **SHA-256 Audit Report Export** (`XRechnung / E-Rechnung: Export SHA-256 Audit Report`).

## Privacy & Data Processing Boundary
- **Local IDE Extension (this package):** 100% offline deterministic rule engine inside VS Code, Cursor & Windsurf — zero network calls, zero telemetry, zero cloud uploads. Confidential B2B/B2G invoices never leave your machine.
- **Optional Online Open-Source KoSIT v1.6.3 Validation (`liebreichsoftware.com`):** Processed strictly in RAM (zero disk storage) on our German server; no invoice XML is persisted.

## Production CI Gate & 2027 E-Invoicing Resources

- **Zero-Storage CI Regression Gate (`<= 16 KB` metadata, `0` XML uploads):** [E-Rechnung Release Gate (`99 €` / `199 €` / month, final price per § 19 UStG)](https://liebreichsoftware.com/de/e-rechnung-release-gate/)
- **Free Online Validator + Open-Source KoSIT v1.6.3 Report (`3` Runs · RAM-Only · Ed25519 Seal):** **19 € final price per § 19 UStG** (no VAT charged; 100% credited toward the 48h fix if `REJECTED`) -> [liebreichsoftware.com/tools/de/xrechnung-zugferd-pruefen/](https://liebreichsoftware.com/tools/de/xrechnung-zugferd-pruefen/)
- **Rejected 2027 ERP Exports (`48h` Diagnosis & Fix — `390 €` final price per § 19 UStG):** [DE 48h Export Fix](https://liebreichsoftware.com/de/e-rechnung-48h-fix/) · [EN 2027 E-Invoicing Fix](https://liebreichsoftware.com/en/germany-einvoicing-2027-xrechnung-fix/) · [ERP Partner Program](https://liebreichsoftware.com/partner/#erp-partner)
- **JetBrains Marketplace IDE Suite (`v2027.1.0` · 7 Live · 100% Offline, Zero Egress):**
  - [XRechnung Lite (#37588)](https://plugins.jetbrains.com/plugin/37588-xrechnung-3-0--zugferd-validator-lite) · [XRechnung Pro (#37131)](https://plugins.jetbrains.com/plugin/37131-xrechnung-3-0--zugferd-en-16931-live-validator) · [ZeroLeak Lite (#37739)](https://plugins.jetbrains.com/plugin/37739-zeroleak-secret--pii-guard-lite) · [ZeroLeak Pro (#37129)](https://plugins.jetbrains.com/plugin/37129-zeroleak-secret--pii-guard) · [BFSG Lite (#37740)](https://plugins.jetbrains.com/plugin/37740-bfsg--wcag-2-2-aa-guard-lite) · [BFSG Pro (#37130)](https://plugins.jetbrains.com/plugin/37130-bfsg--wcag-2-2-aa-live-guard) · [NIS2 & DORA (#37721)](https://plugins.jetbrains.com/plugin/37721-nis2--dora-live-compliance-guard)
- **Atlassian `Runs on Atlassian` Connect-EOS `31.01.2027` Suite (`19/19` Live Zero-Egress Forge Apps):**
  - [Connect-EOS `31.01.2027` Migration Hub](https://liebreichsoftware.com/atlassian-connect-eos-migration/) · [20% DACH Solution Partner Hub](https://liebreichsoftware.com/de/partner/atlassian/) · [Zero-Egress Trust Center](https://liebreichsoftware.com/trust/) · [DORA Resilience Copilot](https://liebreichsoftware.com/apps/dora-resilience/)
- **Support:** [liebreichsoftware.com/support.html](https://liebreichsoftware.com/support.html) · `support@liebreichsoftware.com`
