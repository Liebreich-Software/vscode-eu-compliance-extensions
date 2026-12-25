#!/usr/bin/env bash
set -euo pipefail

# 1-Command VS Code Marketplace + Open VSX (Cursor / Windsurf / VSCodium) Publish Script
# Usage:
#   VSCE_PAT=<azure-devops-marketplace-manage-pat> bash publish_all.sh
#   VSCE_PAT=<pat> OVSX_PAT=<open-vsx-pat> bash publish_all.sh
#   OVSX_PAT=<open-vsx-pat> bash publish_all.sh
#
# One-time publisher creation:
#   - VS Code Marketplace: https://marketplace.visualstudio.com/manage/createpublisher (ID: liebreich-software)
#   - Open VSX Registry:   https://open-vsx.org/user-settings/namespaces (Namespace: liebreich-software)

if [[ -z "${VSCE_PAT:-}" && -z "${OVSX_PAT:-}" ]]; then
  echo "ERROR: Set VSCE_PAT=<Azure-DevOps-PAT> and/or OVSX_PAT=<Open-VSX-PAT> first." >&2
  exit 1
fi

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
VSIX_FILES=(
  "$DIR/xrechnung-zugferd-validator/xrechnung-zugferd-validator-1.0.2.vsix"
  "$DIR/bfsg-wcag-guard/bfsg-wcag-guard-1.0.2.vsix"
  "$DIR/nis2-dora-guard/nis2-dora-guard-1.0.2.vsix"
)

for ext in xrechnung-zugferd-validator bfsg-wcag-guard nis2-dora-guard; do
  if [[ ! -f "$DIR/$ext/$ext-1.0.2.vsix" ]]; then
    echo "[Package] Building $ext-1.0.2.vsix ..."
    (cd "$DIR/$ext" && npx --yes @vscode/vsce package --allow-missing-repository)
  fi
done

for vsix in "${VSIX_FILES[@]}"; do
  if [[ ! -f "$vsix" ]]; then
    echo "ERROR: Missing VSIX package: $vsix" >&2
    exit 1
  fi
done

if [[ -n "${VSCE_PAT:-}" ]]; then
  for vsix in "${VSIX_FILES[@]}"; do
    echo "[VS Code Marketplace] Publishing $vsix ..."
    npx --yes @vscode/vsce publish --packagePath "$vsix" -p "$VSCE_PAT"
  done
  echo "DONE: All 3 VS Code Marketplace extensions published!"
fi

if [[ -n "${OVSX_PAT:-}" ]]; then
  for vsix in "${VSIX_FILES[@]}"; do
    echo "[Open VSX Registry] Publishing $vsix ..."
    npx --yes ovsx publish "$vsix" -p "$OVSX_PAT"
  done
  echo "DONE: All 3 Open VSX extensions published (Cursor / Windsurf / VSCodium)!"
fi
