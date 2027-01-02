#!/usr/bin/env bash
set -euo pipefail

# 1-Command VS Code Marketplace + Open VSX (Cursor / Windsurf / VSCodium) Publish Script
# Usage:
#   VSCE_PAT=<azure-devops-marketplace-manage-pat> bash publish_all.sh
#   VSCE_PAT=<pat> OVSX_PAT=<open-vsx-pat> bash publish_all.sh
#   OVSX_PAT=<open-vsx-pat> bash publish_all.sh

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

verify_vsix_opc() {
  local vsix="$1"
  python3 - "$vsix" <<'PY'
import pathlib, sys, xml.etree.ElementTree as ET, zipfile
p = pathlib.Path(sys.argv[1])
with zipfile.ZipFile(p) as z:
    assert z.testzip() is None, f"Corrupt ZIP: {p}"
    names = set(z.namelist())
    assert "extension/LICENSE.txt" in names, f"Missing extension/LICENSE.txt in {p}"
    ct = ET.fromstring(z.read("[Content_Types].xml"))
    exts = {("." + el.attrib["Extension"].lstrip(".")).lower() for el in ct if "Extension" in el.attrib}
    parts = {el.attrib["PartName"].lstrip("/") for el in ct if "PartName" in el.attrib}
    unmapped = [
        nm for nm in sorted(names)
        if nm != "[Content_Types].xml"
        and not nm.endswith("/")
        and pathlib.Path(nm).suffix.lower() not in exts
        and nm not in parts
    ]
    assert not unmapped, f"Unmapped OPC parts in {p}: {unmapped}"
    vm = z.read("extension.vsixmanifest").decode("utf-8")
    assert "<License>extension/LICENSE.txt</License>" in vm, f"Manifest missing LICENSE.txt in {p}"
print(f"OPC_PASS {p.name} ({len(names)} parts, 0 unmapped)")
PY
}

for ext in xrechnung-zugferd-validator bfsg-wcag-guard nis2-dora-guard; do
  if [[ -f "$DIR/$ext/LICENSE" && ! -f "$DIR/$ext/LICENSE.txt" ]]; then
    cp "$DIR/$ext/LICENSE" "$DIR/$ext/LICENSE.txt"
  fi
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
  verify_vsix_opc "$vsix"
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
