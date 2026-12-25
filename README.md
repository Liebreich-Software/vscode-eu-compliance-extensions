# Liebreich Software — Zero-Egress EU Compliance Extensions for VS Code, Cursor & Windsurf

**3 100% offline, zero-egress VS Code / Open VSX extensions** for German & EU B2B compliance — zero telemetry, zero cloud uploads, deterministic local diagnostics + SHA-256 audit evidence export.

| Extension | Version | Target Regulation / Mandate | Key Checks |
|---|---|---|---|
| [`xrechnung-zugferd-validator`](./xrechnung-zugferd-validator) | `1.0.1` | **German E-Rechnung `01.01.2027` / XRechnung 3.0.2 / ZUGFeRD / EN 16931** | BigInt cent reconciliation (`BR-CO-10/15/16`), Leitweg-ID Mod 97-10 (`BR-DE-15`), `BR-DE-2/16/17/21`, IBAN Mod-97, XXE guard |
| [`bfsg-wcag-guard`](./bfsg-wcag-guard) | `1.0.1` | **BFSG / BITV 2.0 / EN 301 549 / WCAG 2.2 AA** | 16 live HTML/JSX/TSX/Vue/Svelte/CSS checks, exact sRGB contrast math, `24×24px` SC 2.5.8 target size |
| [`nis2-dora-guard`](./nis2-dora-guard) | `1.0.1` | **EU NIS2 (2022/2555) & EU DORA (2022/2554)** | 11 YAML/JSON/CSV/Dockerfile/`security.txt`/SBOM checks + ISO 17442 LEI Mod 97-10 validation |

![XRechnung 3.0.2 & ZUGFeRD Validator](docs/screens/xrechnung-desktop-above.png)

---

## Install Today (`.vsix` from GitHub Releases)

Download the pre-built `.vsix` from [Releases](https://github.com/Liebreich-Software/vscode-eu-compliance-extensions/releases/latest) and run:

```bash
code --install-extension xrechnung-zugferd-validator-1.0.1.vsix
code --install-extension bfsg-wcag-guard-1.0.1.vsix
code --install-extension nis2-dora-guard-1.0.1.vsix
```

Works in **VS Code**, **Cursor**, **Windsurf**, and **VSCodium**.

## Companion Tools & KoSIT Validator Report by Liebreich Software
- **Free Online XRechnung & ZUGFeRD Validator + KoSIT Validator Report (`XRechnung 3.0.2`, Open-Source KoSIT Validator) (3 Runs · Zero-Storage):** **19 € Endpreis** (§ 19 UStG, keine USt.-Ausweisung) -> [liebreichsoftware.com/tools/de/xrechnung-zugferd-pruefen/](https://liebreichsoftware.com/tools/de/xrechnung-zugferd-pruefen/) ([Direct Checkout](https://liebreichsoftware.com/tools/de/audit-beauftragen/?paket=kosit-pruefbericht-19))
- **100% Browser-Local Offline E-Invoice Validator:** [liebreichsoftware.com/tools/de/xrechnung-zugferd-validator/](https://liebreichsoftware.com/tools/de/xrechnung-zugferd-validator/)
- **48h E-Invoice Export Fix Pack:** **390 € Endpreis** (§ 19 UStG, keine USt.-Ausweisung) -> [Self-Serve Order](https://liebreichsoftware.com/de/fixpaket-48h.html?paket=erechnung-fix-390#rechnungskauf-anfrage)
- **Zero-Egress CI/CD GitHub Action & CLI:** [xrechnung-en16931-action](https://github.com/Liebreich-Software/xrechnung-en16931-action) · [xrechnung-cli](https://github.com/Liebreich-Software/xrechnung-cli)

## KoSIT Validator Report (XRechnung 3.0.2), JetBrains IDEs & Atlassian Cloud

- **Free Online XRechnung & ZUGFeRD Validator + KoSIT Validator Report (`XRechnung 3.0.2`, Open-Source KoSIT Validator) (3 Runs · RAM-Only · Ed25519 Seal):** Validate XML/PDF directly in RAM or generate an Open-Source KoSIT v1.6.3 Validator report (**19 € final price per § 19 UStG, no VAT charged**, zero storage, 100% credited toward the 390 € 48h fix if `REJECTED`) -> [liebreichsoftware.com/tools/de/xrechnung-zugferd-pruefen/](https://liebreichsoftware.com/tools/de/xrechnung-zugferd-pruefen/) ([Direct 19 € Report Checkout](https://liebreichsoftware.com/tools/de/audit-beauftragen/?paket=kosit-pruefbericht-19))
- **JetBrains Marketplace IDE Plugins (`v2027.1.0` · 5 Live · 100% Offline, Zero Egress — IntelliJ / PhpStorm / WebStorm / Rider / PyCharm):**
  - [XRechnung 3.0 & ZUGFeRD Validator Lite (FREE · #37588)](https://plugins.jetbrains.com/plugin/37588-xrechnung-3-0--zugferd-validator-lite) · [XRechnung 3.0 Pro (#37131)](https://plugins.jetbrains.com/plugin/37131-xrechnung-3-0--zugferd-en-16931-live-validator) · [ZeroLeak Secret & PII Guard (#37129)](https://plugins.jetbrains.com/plugin/37129-zeroleak-secret--pii-guard) · [BFSG & WCAG 2.2 AA Live Guard (#37130)](https://plugins.jetbrains.com/plugin/37130-bfsg--wcag-2-2-aa-live-guard) · [NIS2 & DORA Live Guard (#37721)](https://plugins.jetbrains.com/plugin/37721-nis2--dora-live-compliance-guard) · [All IDE Plugins](https://liebreichsoftware.com/apps/#jetbrains-marketplace)
- **Atlassian `Runs on Atlassian` Suite — Connect EOS `31.01.2027` Ready (`19/19` Live Zero-Egress Forge Apps):**
  - [Atlassian Connect EOS (`31.01.2027`) Migration Hub](https://liebreichsoftware.com/atlassian-connect-eos-migration/) · [20% DACH Atlassian Solution Partner Hub (Free 1–10u Sandbox)](https://liebreichsoftware.com/de/partner/atlassian/) · [Zero-Egress Trust Center](https://liebreichsoftware.com/trust/) · [DORA Resilience Copilot](https://liebreichsoftware.com/apps/dora-resilience/)
