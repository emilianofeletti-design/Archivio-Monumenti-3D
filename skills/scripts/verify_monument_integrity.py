#!/usr/bin/env python3
"""
Automated Project Integrity Verifier for Archivio Monumenti 3D.
Checks asset paths on disk, cropRect bounds, uncropped atlas usage in UI galleries/details,
and common 3D builder / disposal pitfalls across src/.
"""

import os
import re
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
SRC_DIR = os.path.join(ROOT, "src")

ASSET_RE = re.compile(r"(/src/assets/images/[A-Za-z0-9_.-]+\.(?:jpg|jpeg|png|webp))")
CROP_RE = re.compile(
    r"cropRect:\s*\[\s*([0-9.]+)\s*,\s*([0-9.]+)\s*,\s*([0-9.]+)\s*,\s*([0-9.]+)\s*\]"
)
ATLAS_URL_LINE_RE = re.compile(r"url:\s*([^,\n]+)")
CYL4_RE = re.compile(r"CylinderGeometry\([^)]*,\s*4\s*[,)]")

errors: list[str] = []
warnings: list[str] = []
crop_count = 0
asset_refs = 0

for dirpath, _, filenames in os.walk(SRC_DIR):
    for fname in sorted(filenames):
        if not fname.endswith((".ts", ".tsx")):
            continue
        fpath = os.path.join(dirpath, fname)
        rel = os.path.relpath(fpath, ROOT)
        with open(fpath, encoding="utf-8") as fh:
            text = fh.read()
        lines = text.splitlines()

        # 1. Verify every referenced /src/assets/images/... exists on disk
        for m in ASSET_RE.finditer(text):
            asset_refs += 1
            disk_path = os.path.join(ROOT, m.group(1).lstrip("/"))
            if not os.path.exists(disk_path):
                errors.append(f"[MISSING ASSET] {rel}: {m.group(1)}")

        # 2. Verify every cropRect is strictly normalized
        for m in CROP_RE.finditer(text):
            crop_count += 1
            sx, sy, sw, sh = map(float, m.groups())
            if not (
                0.0 <= sx < 1.0
                and 0.0 <= sy < 1.0
                and sw > 0.0
                and sh > 0.0
                and sx + sw <= 1.005
                and sy + sh <= 1.005
            ):
                errors.append(
                    f"[INVALID CROPRECT] {rel}: [{sx}, {sy}, {sw}, {sh}]"
                )

        # 3. Inspect UI Tour / Details files for multi-panel atlas URLs missing cropRect
        if fname.endswith(("Tour.ts", "Details.ts")):
            for idx, line in enumerate(lines):
                m_url = ATLAS_URL_LINE_RE.search(line)
                if not m_url:
                    continue
                url_expr = m_url.group(1)
                if "atlas_" in url_expr or "ATLAS_URLS." in url_expr:
                    if "coverPlate" in url_expr:
                        continue
                    window = "\n".join(lines[idx : min(len(lines), idx + 9)])
                    if "cropRect:" not in window:
                        warnings.append(
                            f"[UNCROPPED ATLAS IN UI] {rel}:{idx + 1} -> {url_expr.strip()}"
                        )

        # 4. Warn if 4-sided CylinderGeometry is used for a roof (potential rotated diamond roof pitfall)
        if fname.endswith("Builder.ts"):
            for idx, line in enumerate(lines):
                if CYL4_RE.search(line) and re.search(r"roof|tetto|padiglione", "\n".join(lines[max(0, idx - 2) : idx + 3]), re.IGNORECASE):
                    warnings.append(
                        f"[4-SIDED CYLINDER ROOF CHECK] {rel}:{idx + 1} — verify roof uses createHippedRoofGeometry and does not protrude as diamond"
                    )

        # 5. Ensure every Engine has dispose()
        if fname.endswith("Engine.ts") and "dispose(" not in text:
            errors.append(f"[MISSING DISPOSE] {rel}: 3D Engine lacks dispose() method")

print(f"Scanned src/: {asset_refs} image refs, {crop_count} cropRects.")
print(f"Errors: {len(errors)} | Warnings: {len(warnings)}")
for w in warnings:
    print("  WARN:", w)
for e in errors:
    print("  ERR :", e)

sys.exit(1 if errors else 0)
