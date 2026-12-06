#!/usr/bin/env python3
"""
Automated Project Integrity Verifier for Archivio Monumenti 3D.
Checks asset paths on disk, cropRect bounds, uncropped atlas usage in UI galleries/details
(both url: and imageUrl:), mirrorBackTexture: true on statues, night stained-glass emissive caps,
1:1 isotropic minimap scales, and common 3D builder / disposal pitfalls across src/.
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
ATLAS_URL_LINE_RE = re.compile(r"(?:imageUrl|url):\s*([^,\n]+)")
CYL4_RE = re.compile(r"CylinderGeometry\([^)]*,\s*4\s*[,)]")
MIRROR_BACK_TRUE_RE = re.compile(r"mirrorBackTexture:\s*true")
NIGHT_BLOCK_RE = re.compile(r"night:\s*\{([\s\S]*?)\}", re.MULTILINE)
NIGHT_GLASS_RE = re.compile(
    r"(westRoseEmissive|transeptRoseEmissive|lancetEmissive|glassEmissive|roseEmissive):\s*([0-9.]+)"
)

BACK_ATLAS_CALL_RE = re.compile(
    r"attachSculptureBackAtlas\([\s\S]*?,\s*\[\s*([0-9.]+)\s*,\s*([0-9.]+)\s*,\s*([0-9.]+)\s*,\s*([0-9.]+)\s*\]"
)

errors: list[str] = []
warnings: list[str] = []
crop_count = 0
back_atlas_count = 0
asset_refs = 0
referenced_assets: set[str] = set()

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
            referenced_assets.add(m.group(1))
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

        # 2b. Verify every attachSculptureBackAtlas(..., [sx, sy, sw, sh], ...) has valid bounds
        if fname == "textures.ts":
            local_back_calls = 0
            for m in BACK_ATLAS_CALL_RE.finditer(text):
                local_back_calls += 1
                back_atlas_count += 1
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
                        f"[INVALID BACK ATLAS CROP] {rel}: [{sx}, {sy}, {sw}, {sh}]"
                    )
            if rel in (
                "src/scene/textures.ts",
                "src/scene/sainteChapelle/textures.ts",
                "src/scene/firenze/textures.ts",
                "src/scene/chartres/textures.ts",
            ) and local_back_calls == 0:
                errors.append(
                    f"[MISSING 180-DEG REAR SCULPTURE ATLAS] {rel}: freestanding statues lack attachSculptureBackAtlas"
                )

        # 3. Inspect UI Tour / Details files for multi-panel atlas URLs missing cropRect (both url: and imageUrl:)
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
                        errors.append(
                            f"[UNCROPPED ATLAS IN UI] {rel}:{idx + 1} -> {url_expr.strip()}"
                        )

        # 4. Warn if 4-sided CylinderGeometry is used for a roof or mirrorBackTexture: true is set on sculptures
        if fname.endswith("Builder.ts"):
            for idx, line in enumerate(lines):
                if CYL4_RE.search(line) and re.search(
                    r"roof|tetto|padiglione",
                    "\n".join(lines[max(0, idx - 2) : idx + 3]),
                    re.IGNORECASE,
                ):
                    warnings.append(
                        f"[4-SIDED CYLINDER ROOF CHECK] {rel}:{idx + 1} — verify roof uses createHippedRoofGeometry and does not protrude as diamond"
                    )
                if MIRROR_BACK_TRUE_RE.search(line):
                    ctx_win = "\n".join(lines[max(0, idx - 10) : idx + 3]).lower()
                    if any(k in ctx_win for k in ("angel", "lion", "marzocco", "statu", "apost", "saint", "louis", "prophet")):
                        errors.append(
                            f"[MIRROR BACK ON FIGURATIVE STATUE] {rel}:{idx + 1} — use draperyBack: true, mirrorBackTexture: false"
                        )

        # 5. Ensure every Engine has dispose() and calibrated night glass emissive (<= 0.55)
        if fname.endswith("Engine.ts"):
            if "dispose(" not in text:
                errors.append(f"[MISSING DISPOSE] {rel}: 3D Engine lacks dispose() method")
            for nm in NIGHT_BLOCK_RE.finditer(text):
                block = nm.group(1)
                for gm in NIGHT_GLASS_RE.finditer(block):
                    prop_name, val_str = gm.groups()
                    val = float(val_str)
                    if val > 0.55:
                        errors.append(
                            f"[NIGHT GLASS OVEREXPOSED] {rel}: night.{prop_name} = {val} (> 0.55)"
                        )

        # 6. Verify 1:1 isotropic scaling in every *Minimap.tsx worldToMap()
        if fname.endswith("Minimap.tsx"):
            m_wtm = re.search(
                r"function worldToMap\([^)]*\)\s*\{([\s\S]*?)\}",
                text,
            )
            if m_wtm:
                body = m_wtm.group(1)
                mx_scale = re.search(r"mx:[^,\n]*\*\s*([A-Za-z0-9_.]+)", body)
                my_scale = re.search(r"my:[^,\n]*\*\s*([A-Za-z0-9_.]+)", body)
                if mx_scale and my_scale and mx_scale.group(1) != my_scale.group(1):
                    errors.append(
                        f"[ANISOTROPIC MINIMAP SCALE] {rel}: mx uses *{mx_scale.group(1)} vs my uses *{my_scale.group(1)}"
                    )

# 7. Verify every *_back_*.jpg studio rear atlas on disk is wired into src/
images_dir = os.path.join(SRC_DIR, "assets", "images")
if os.path.isdir(images_dir):
    for img_name in sorted(os.listdir(images_dir)):
        if "_back_" in img_name and img_name.endswith((".jpg", ".jpeg", ".png", ".webp")):
            expected_url = f"/src/assets/images/{img_name}"
            if expected_url not in referenced_assets:
                errors.append(
                    f"[UNREFERENCED REAR STATUE ATLAS] {expected_url} exists on disk but is not wired in src/"
                )

print(
    f"Scanned src/: {asset_refs} image refs, {crop_count} cropRects, {back_atlas_count} attachSculptureBackAtlas calls."
)
print(f"Errors: {len(errors)} | Warnings: {len(warnings)}")
for w in warnings:
    print("  WARN:", w)
for e in errors:
    print("  ERR :", e)

sys.exit(1 if errors else 0)

