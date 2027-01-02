# Liebreich Software — Zero-Egress EU Compliance Extensions for VS Code, Cursor & Windsurf

**3 100% offline, zero-egress VS Code / Cursor / Windsurf / VSCodium (`.vsix`) extensions** for German & EU B2B compliance — zero telemetry, zero cloud uploads, deterministic local diagnostics + SHA-256 audit evidence export (Open VSX listing pending).

| Extension | Version | Target Regulation / Mandate | Key Checks |
|---|---|---|---|
| [`xrechnung-zugferd-validator`](./xrechnung-zugferd-validator) | `1.0.3` | **German E-Rechnung `01.01.2027` / XRechnung 3.0.2 / ZUGFeRD / EN 16931** | BigInt cent reconciliation (`BR-CO-10/15/16`), Leitweg-ID Mod 97-10 (`BR-DE-15`), `BR-DE-2/16/17/21`, IBAN Mod-97, XXE guard |
| [`bfsg-wcag-guard`](./bfsg-wcag-guard) | `1.0.3` | **BFSG / BITV 2.0 / EN 301 549 / WCAG 2.2 AA** | 16 live HTML/JSX/TSX/Vue/Svelte/CSS checks, exact sRGB contrast math, `24×24px` SC 2.5.8 target size |
| [`nis2-dora-guard`](./nis2-dora-guard) | `1.0.3` | **EU NIS2 (2022/2555) & EU DORA (2022/2554)** | 11 YAML/JSON/CSV/Dockerfile/`security.txt`/SBOM checks + ISO 17442 LEI Mod 97-10 validation |

![XRechnung 3.0.2 & ZUGFeRD Validator](docs/screens/xrechnung-desktop-above.png)

---

## Install Today (`.vsix` from GitHub Releases)

Download the pre-built `.vsix` from [Releases](https://github.com/Liebreich-Software/vscode-eu-compliance-extensions/releases/latest) and run:

```bash
code --install-extension xrechnung-zugferd-validator-1.0.3.vsix
code --install-extension bfsg-wcag-guard-1.0.3.vsix
code --install-extension nis2-dora-guard-1.0.3.vsix
```

Works in **VS Code**, **Cursor**, **Windsurf**, and **VSCodium**.

## Production CI Gate & 2027 E-Invoicing Resources
- **Zero-Storage CI Regression Gate (`<= 16 KB` metadata, `0` XML uploads):** [E-Rechnung Release Gate (`99 €` / `199 €` / month, final price per § 19 UStG)](https://liebreichsoftware.com/de/e-rechnung-release-gate/)
- **Free Online XRechnung & ZUGFeRD Validator + Open-Source KoSIT v1.6.3 Report (3 Runs · RAM-Only · Zero-Storage · Ed25519 Seal):** **19 € final price per § 19 UStG** (no VAT charged) -> [liebreichsoftware.com/tools/de/xrechnung-zugferd-pruefen/](https://liebreichsoftware.com/tools/de/xrechnung-zugferd-pruefen/)
- **48h E-Invoice Export Fix (`390 €` final price per § 19 UStG):** [DE 48h Export Fix](https://liebreichsoftware.com/de/e-rechnung-48h-fix/) · [EN 2027 E-Invoicing Fix](https://liebreichsoftware.com/en/germany-einvoicing-2027-xrechnung-fix/) · [ERP Partner Program](https://liebreichsoftware.com/partner/#erp-partner)
- **Zero-Egress CI/CD GitHub Action & CLI:** [xrechnung-en16931-action](https://github.com/Liebreich-Software/xrechnung-en16931-action) · [xrechnung-cli](https://github.com/Liebreich-Software/xrechnung-cli)
- **JetBrains Marketplace IDE Plugins (`v2027.2.x` Pro / `v1.0.x` Lite · 8 Live · 100% Offline, Zero Egress):**
  - [XRechnung Lite (#37588)](https://plugins.jetbrains.com/plugin/37588-xrechnung-3-0--zugferd-validator-lite) · [XRechnung Pro (#37131)](https://plugins.jetbrains.com/plugin/37131-xrechnung-3-0--zugferd-en-16931-live-validator) · [ZeroLeak Lite (#37739)](https://plugins.jetbrains.com/plugin/37739-zeroleak-secret--pii-guard-lite) · [ZeroLeak Pro (#37129)](https://plugins.jetbrains.com/plugin/37129-zeroleak-secret--pii-guard) · [BFSG Lite (#37740)](https://plugins.jetbrains.com/plugin/37740-bfsg--wcag-2-2-aa-guard-lite) · [BFSG Pro (#37130)](https://plugins.jetbrains.com/plugin/37130-bfsg--wcag-2-2-aa-live-guard) · [NIS2 & DORA (#37721)](https://plugins.jetbrains.com/plugin/37721-nis2--dora-live-compliance-guard) · [dbt Studio (#37929)](https://plugins.jetbrains.com/plugin/37929-dbt-studio)
- **Atlassian `Runs on Atlassian` Suite — Connect EOS `31.01.2027` Ready (`19/19` Live Zero-Egress Forge Apps):**
  - [Atlassian Connect EOS (`31.01.2027`) Migration Hub](https://liebreichsoftware.com/atlassian-connect-eos-migration/) · [20% DACH Atlassian Solution Partner Hub](https://liebreichsoftware.com/de/partner/atlassian/) · [Zero-Egress Trust Center](https://liebreichsoftware.com/trust/) · [DORA Resilience Copilot](https://liebreichsoftware.com/apps/dora-resilience/)

---

## Enterprise Security, Zero-Egress Trust Pack & B2B Partner Kit

- **Security & Disclosure Policy:** [SECURITY.md](SECURITY.md) (`support@liebreichsoftware.com` · `<= 24h` acknowledgment / `<= 72h` triage SLA)
- **Art. 28 GDPR AVV & Zero-Egress Security Pack (PDF):** [liebreich-zero-egress-security-avv-2027.pdf](https://liebreichsoftware.com/assets/docs/liebreich-zero-egress-security-avv-2027.pdf)
- **Enterprise CAIQ-Lite v4.0.3 Security Questionnaire (PDF):** [liebreich-enterprise-caiq-lite-2027.pdf](https://liebreichsoftware.com/assets/docs/liebreich-enterprise-caiq-lite-2027.pdf)
- **CycloneDX 1.5 Portfolio SBOM Index (JSON):** [liebreich-sbom-index-2027.json](https://liebreichsoftware.com/assets/docs/liebreich-sbom-index-2027.json)
- **B2B2B Agency, Steuerberater & ERP White-Label Partner Kit (PDF):** [liebreich-b2b2b-agency-api-partner-kit-2027.pdf](https://liebreichsoftware.com/assets/docs/liebreich-b2b2b-agency-api-partner-kit-2027.pdf)
- **Trust Center & Pricing:** [liebreichsoftware.com/trust/](https://liebreichsoftware.com/trust/) · [liebreichsoftware.com/pricing/](https://liebreichsoftware.com/pricing/)

© 2027 Liebreich Software. All rights reserved.
