#!/usr/bin/env python3
"""
Slice the 5 generated Chu-Han contact-sheet atlases into all 66 WebP illustrations
referenced by `src/game/tech.js` and `src/game/sim.js`, trimming 2.5% cell margins
to eliminate any edge bleed, resizing cleanly to 256x170 WebP.
"""
import os
import sys
from pathlib import Path
from PIL import Image

SCRATCH = Path(r"C:\Users\lkl65\.gemini\antigravity\brain\3d11f43a-bff8-4c01-8a23-7ec3b6b0e722")
ASSETS = Path(r"e:\soyo-github\chuhan-good-business\src\assets")

# (atlas_filename, cols, rows, ordered_keys_row_major)
MANIFEST = [
    (
        "atlas_1_logistics.png",
        4,
        3,
        [
            "rations", "med", "hospital", "evac",
            "airlift", "logistics", "robot", "autonomous",
            "decon", "repair", "foundry", None,
        ],
    ),
    (
        "atlas_2_weapons.png",
        4,
        4,
        [
            "rifle", "machine", "ap", "advanced",
            "optics", "smart", "drone", "swarm",
            "autogun", "laser", "arc", "rail",
            "railHeavy", None, None, None,
        ],
    ),
    (
        "atlas_3_armor.png",
        4,
        4,
        [
            "exo", "powered", "armored", "combat",
            "heavy", "adaptive", "suits", "nextgen",
            "sentry", "walker", "gunner", "titan",
            "escort", None, None, None,
        ],
    ),
    (
        "atlas_4_heavy.png",
        4,
        4,
        [
            "mortar", "heavyM", "howitzer", "himars",
            "swarm-carrier", "swarmAdvanced", "heli", "support",
            "hunter", "carrier", "saturation", "quad",
            "rolling", "ac130", None, None,
        ],
    ),
    (
        "atlas_5_defenses_upgrades.png",
        4,
        4,
        [
            "defense-ciws", "defense-dome", "defense-laser", "defense-patriot",
            "upgrade-wagon", "upgrade-axle", "upgrade-bulk", "upgrade-tongue",
            "upgrade-bonds", "upgrade-crate", "upgrade-mason", "upgrade-orders",
            "upgrade-plating", "upgrade-service", "upgrade-engineers", None,
        ],
    ),
]

TARGET_W, TARGET_H = 256, 170
TRIM_RATIO = 0.025  # 2.5% inset per edge to avoid any border/bleed

def find_atlas(name: str) -> Path:
    stem = Path(name).stem
    for ext in (".png", ".jpg", ".jpeg", ".webp"):
        p = SCRATCH / f"{stem}{ext}"
        if p.exists():
            return p
    # Also allow timestamped variants if generated with suffix
    matches = sorted(SCRATCH.glob(f"{stem}*"))
    if matches:
        return matches[-1]
    raise FileNotFoundError(f"Atlas not found in {SCRATCH}: {name}")

def main():
    produced = set()
    total_bytes = 0
    for filename, cols, rows, keys in MANIFEST:
        src = find_atlas(filename)
        im = Image.open(src).convert("RGB")
        w, h = im.size
        cw = w / cols
        ch = h / rows
        print(f"[atlas] {src.name}: {w}x{h} ({cols}x{rows}, cell={cw:.1f}x{ch:.1f})")
        for idx, key in enumerate(keys):
            if not key:
                continue
            r = idx // cols
            c = idx % cols
            x0 = c * cw + cw * TRIM_RATIO
            y0 = r * ch + ch * TRIM_RATIO
            x1 = (c + 1) * cw - cw * TRIM_RATIO
            y1 = (r + 1) * ch - ch * TRIM_RATIO
            crop = im.crop((int(round(x0)), int(round(y0)), int(round(x1)), int(round(y1))))
            # Center-crop to exact 256:170 aspect ratio before resize to avoid distortion
            target_aspect = TARGET_W / TARGET_H
            cur_w, cur_h = crop.size
            cur_aspect = cur_w / cur_h
            if cur_aspect > target_aspect:
                new_w = int(round(cur_h * target_aspect))
                left = (cur_w - new_w) // 2
                crop = crop.crop((left, 0, left + new_w, cur_h))
            elif cur_aspect < target_aspect:
                new_h = int(round(cur_w / target_aspect))
                top = (cur_h - new_h) // 2
                crop = crop.crop((0, top, cur_w, top + new_h))
            out_img = crop.resize((TARGET_W, TARGET_H), Image.Resampling.LANCZOS)
            out_path = ASSETS / f"{key}.webp"
            out_img.save(out_path, "WEBP", quality=86, method=6)
            sz = out_path.stat().st_size
            total_bytes += sz
            produced.add(f"{key}.webp")

    # Remove unused legacy WebP files so no modern military art remains in repo
    removed = []
    for p in sorted(ASSETS.glob("*.webp")):
        if p.name not in produced:
            p.unlink()
            removed.append(p.name)
    for txt in ("Artwork-Prompts.txt", "Cover-Prompt.txt"):
        tp = ASSETS / txt
        if tp.exists():
            tp.unlink()
            removed.append(txt)

    print(f"[done] Produced {len(produced)} Chu-Han WebP icons ({total_bytes / 1024:.1f} KB total, avg {total_bytes / 1024 / len(produced):.1f} KB)")
    if removed:
        print(f"[clean] Removed {len(removed)} unused legacy assets: {', '.join(removed)}")

if __name__ == "__main__":
    main()
