# Liebreich Software — Zero-Egress EU Compliance Extensions for VS Code, Cursor & Windsurf

**3 100% offline, zero-egress VS Code / Open VSX extensions** for German & EU B2B compliance — zero telemetry, zero cloud uploads, deterministic local diagnostics + SHA-256 audit evidence export.

| Extension | Version | Target Regulation / Mandate | Key Checks |
|---|---|---|---|
| [`xrechnung-zugferd-validator`](./xrechnung-zugferd-validator) | `1.0.0` | **German E-Rechnung `01.01.2027` / XRechnung 3.0.2 / ZUGFeRD / EN 16931** | BigInt cent reconciliation (`BR-CO-10/15/16`), Leitweg-ID Mod 97-10 (`BR-DE-15`), `BR-DE-2/16/17/21`, IBAN Mod-97, XXE guard |
| [`bfsg-wcag-guard`](./bfsg-wcag-guard) | `1.0.0` | **BFSG / BITV 2.0 / EN 301 549 / WCAG 2.2 AA** | 16 live HTML/JSX/TSX/Vue/Svelte/CSS checks, exact sRGB contrast math, `24×24px` SC 2.5.8 target size |
| [`nis2-dora-guard`](./nis2-dora-guard) | `1.0.0` | **EU NIS2 (2022/2555) & EU DORA (2022/2554)** | 11 YAML/JSON/CSV/Dockerfile/`security.txt`/SBOM checks + ISO 17442 LEI Mod 97-10 validation |

---

## Install Today (`.vsix` from GitHub Releases)

Download the pre-built `.vsix` from [Releases](https://github.com/Liebreich-Software/vscode-eu-compliance-extensions/releases/latest) and run:

```bash
code --install-extension xrechnung-zugferd-validator-1.0.0.vsix
code --install-extension bfsg-wcag-guard-1.0.0.vsix
code --install-extension nis2-dora-guard-1.0.0.vsix
```

Works in **VS Code**, **Cursor**, **Windsurf**, and **VSCodium**.

## Companion Tools by Liebreich Software
- **JetBrains IDE Plugins (5 Live):** [plugins.jetbrains.com/vendor/liebreich-software](https://plugins.jetbrains.com/vendor/liebreich-software)
- **Zero-Egress CI/CD GitHub Action:** [Liebreich-Software/xrechnung-en16931-action](https://github.com/Liebreich-Software/xrechnung-en16931-action)
- **Zero-Egress CLI (`npx`):** [Liebreich-Software/xrechnung-cli](https://github.com/Liebreich-Software/xrechnung-cli)
- **100% Browser-Local Offline E-Invoice Validator:** [liebreichsoftware.com/tools/de/xrechnung-zugferd-validator/](https://liebreichsoftware.com/tools/de/xrechnung-zugferd-validator/)
- **48h E-Invoice Export Fix Pack:** **390 €** (Endpreis nach § 19 UStG, keine USt.-Ausweisung) -> [Self-Serve Order](https://liebreichsoftware.com/de/fixpaket-48h.html?paket=erechnung-fix-390#rechnungskauf-anfrage)
