# NIS2 & DORA Live Compliance Guard (EU 2022/2555 & 2022/2554)

**100% offline, zero-egress** compliance checker for **NIS2** and **DORA** directly inside VS Code.

## 11 Deterministic Checks
- **NIS2-01..06:** Audit logging & 365d retention, Art. 23 24h/72h SLAs & `security.txt`, backups/RTO/RPO, unpinned `:latest` images & SBOM headers, weak TLS/crypto & TLS-verify bypasses, MFA/RBAC/root SSH.
- **DORA-01..05:** Mathematical **ISO 17442 LEI Mod 97-10** validation, Register of Information (RoI) CSV completeness, Art. 19 4h/72h incident timelines, TLPT/resilience test freshness, exit strategy & concentration risk.

Supports inline `nis2-dora-ignore` suppressions and **SHA-256 Markdown audit report export**.

## Online Checker, JetBrains Plugin & Support
- **Free Online NIS2 Supplier Check:** https://liebreichsoftware.com/tools/de/nis2-lieferanten-check/
- **JetBrains IDE Team Plugin (30-day trial):** https://plugins.jetbrains.com/plugin/37721-nis2--dora-live-compliance-guard
- **JetBrains IDE Suite:** https://plugins.jetbrains.com/vendor/liebreich-software
- **Support:** https://liebreichsoftware.com/support.html · `support@liebreichsoftware.com`
