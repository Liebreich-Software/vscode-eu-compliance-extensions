# XRechnung 3.0, ZUGFeRD & E-Rechnung Live Validator (EN 16931)

**100% offline, zero-egress** E-Rechnung validation directly inside VS Code ahead of Germany's **01.01.2027** B2B e-invoicing deadline.

## Key Features
- **UBL 2.1 (Invoice/CreditNote) & UN/CEFACT CII (ZUGFeRD 2.x / Factur-X)** auto-detection — skips `pom.xml`, `plugin.xml`, `web.xml`, and config XML cleanly.
- **XXE / DTD Guard (`SEC-XXE`):** flags dangerous `<!DOCTYPE>` / `<!ENTITY>` declarations immediately.
- **Exact BigInt-Cent Reconciliation (`BR-CO-10`, `BR-CO-15`, `BR-CO-16`):** zero floating-point drift.
- **German XRechnung 3.0.2 Checks:** `BR-DE-2`, `BR-DE-15` (**ISO 7064 Mod 97-10 Leitweg-ID**), `BR-DE-16` (USt-IdNr), `BR-DE-17`, `BR-DE-21`.
- **ISO 13616 Mod-97 IBAN & SWIFT/BIC verification** across 31 European country lengths.
- **SHA-256 Audit Report Export** (`XRechnung / E-Rechnung: Export SHA-256 Audit Report`).

## Privacy Guarantee
Zero network calls, zero telemetry, zero cloud uploads — confidential B2B/B2G invoices never leave your machine.

## Online Validator, JetBrains Plugin & Support
- **Free Online Validator (zero cookies, zero storage):** https://liebreichsoftware.com/tools/de/xrechnung-zugferd-pruefen/
- **JetBrains IDE Team Plugin (30-day trial):** https://plugins.jetbrains.com/plugin/37131-xrechnung-3-0--zugferd-en-16931-live-validator
- **Support:** https://liebreichsoftware.com/support.html · `support@liebreichsoftware.com`
