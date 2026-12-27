#!/usr/bin/env node
/**
 * Procedural Low-Poly Chu-Han 3D GLB Generator
 * Generates all 25 vertex-colored ancient Chinese models in `forge/lod/*.glb`
 * with exact rig node names, pivot coordinates, +X forward orientation, and
 * team-tinting/lamp vertex color conventions required by `scripts/roster-build.cjs`.
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const OUT_DIR = path.resolve(__dirname, '../forge/lod');
const PI = Math.PI;

// Convert 0xRRGGBB hex to linear RGB [0..1] (matches roster-build.cjs sqrt encoding)
function hex(h) {
  const r = ((h >> 16) & 255) / 255;
  const g = ((h >> 8) & 255) / 255;
  const b = (h & 255) / 255;
  return [Math.pow(r, 2.2), Math.pow(g, 2.2), Math.pow(b, 2.2)];
}

// Color palette tuned for Chu-Han lacquer, bronze, iron, timber, hemp & team panels
// Note: roster-build flags `red` (r>.1 & r>g*4 & r>b*5) or `blue` (b>.08 & b>r*3.5 & b>g*2) as team-tinted `panel`.
// `lamp`: !panel && r>.84 && g>.37 && b>.12
const PAL = {
  TEAM_RED: [0.95, 0.03, 0.02],   // triggers team panel tint
  TEAM_BLUE: [0.02, 0.03, 0.95],  // triggers team panel tint
  LAMP: [1.0, 0.65, 0.22],        // triggers warm emissive lantern/fire glow
  FIRE: [0.96, 0.45, 0.16],       // emissive ember
  SKIN: hex(0xd4a67e),
  WOOD_DARK: hex(0x4a311f),
  WOOD: hex(0x734d2e),
  WOOD_LIGHT: hex(0x9d7348),
  BAMBOO: hex(0xb59c5b),
  CANVAS: hex(0xd8ccb0),
  HEMP: hex(0xb49664),
  IRON_DARK: hex(0x282b30),
  IRON: hex(0x4a5058),
  STEEL: hex(0x798188),
  BRONZE: hex(0x9a7838),
  GOLD: hex(0xd8a848),
  LACQUER: hex(0x241c1a),
  CRIMSON: hex(0x8c3b2c),         // safe non-panel dark red-brown lacquer (g high enough to not trigger panel)
  ROBE_CHU: hex(0x3a2c29),
  ROBE_HAN: hex(0x2e353d),
  HORSE_BAY: hex(0x6e4228),
  HORSE_DARK: hex(0x3c2518),
  HORSE_MANE: hex(0x1f1714),
  STONE: hex(0x7d7669),
  JADE: hex(0x3f8f72),
  WHITE_CLOTH: hex(0xe2dac8),
};

class PartBuilder {
  constructor() {
    this.pos = [];
    this.norm = [];
    this.col = [];
    this.idx = [];
    this.c = PAL.WOOD;
    this.tx = (p) => p;
  }

  color(c) {
    this.c = Array.isArray(c) ? c : hex(c);
    return this;
  }

  resetTx() {
    this.tx = (p) => p;
    return this;
  }

  // Transform: scale -> rotX -> rotY -> rotZ -> translate
  at(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
    const cx = Math.cos(rx), sxr = Math.sin(rx);
    const cy = Math.cos(ry), syr = Math.sin(ry);
    const cz = Math.cos(rz), szr = Math.sin(rz);
    this.tx = ([px, py, pz]) => {
      let a = px * sx, b = py * sy, c = pz * sz;
      // rotX
      let y1 = b * cx - c * sxr, z1 = b * sxr + c * cx;
      b = y1; c = z1;
      // rotY
      let x2 = a * cy + c * syr, z2 = -a * syr + c * cy;
      a = x2; c = z2;
      // rotZ
      let x3 = a * cz - b * szr, y3 = a * szr + b * cz;
      return [x3 + x, y3 + y, c + z];
    };
    return this;
  }

  tri(a, b, c) {
    const p0 = this.tx(a), p1 = this.tx(b), p2 = this.tx(c);
    const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
    const vx = p2[0] - p0[0], vy = p2[1] - p0[1], vz = p2[2] - p0[2];
    let nx = uy * vz - uz * vy;
    let ny = uz * vx - ux * vz;
    let nz = ux * vy - uy * vx;
    const len = Math.hypot(nx, ny, nz) || 1;
    nx /= len; ny /= len; nz /= len;
    const base = this.pos.length / 3;
    for (const p of [p0, p1, p2]) {
      this.pos.push(p[0], p[1], p[2]);
      this.norm.push(nx, ny, nz);
      this.col.push(this.c[0], this.c[1], this.c[2]);
    }
    this.idx.push(base, base + 1, base + 2);
    return this;
  }

  quad(a, b, c, d) {
    return this.tri(a, b, c).tri(a, c, d);
  }

  // Tapered box centered at (cx, cy, cz) in X/Z, starting at y=cy to y=cy+h
  box(cx, cy, cz, w, h, d, tx = 1, tz = tx) {
    const hw = w / 2, hd = d / 2, tw = hw * tx, td = hd * tz;
    const v = [
      [cx - hw, cy, cz - hd],
      [cx + hw, cy, cz - hd],
      [cx + hw, cy, cz + hd],
      [cx - hw, cy, cz + hd],
      [cx - tw, cy + h, cz - td],
      [cx + tw, cy + h, cz - td],
      [cx + tw, cy + h, cz + td],
      [cx - tw, cy + h, cz + td],
    ];
    this.quad(v[3], v[2], v[6], v[7]);
    this.quad(v[1], v[0], v[4], v[5]);
    this.quad(v[2], v[1], v[5], v[6]);
    this.quad(v[0], v[3], v[7], v[4]);
    this.quad(v[7], v[6], v[5], v[4]);
    this.quad(v[0], v[1], v[2], v[3]);
    return this;
  }

  // Centered box on all 3 axes
  cbox(cx, cy, cz, w, h, d, tx = 1, tz = tx) {
    return this.box(cx, cy - h / 2, cz, w, h, d, tx, tz);
  }

  // Cylinder along Y from y=cy to y=cy+h
  cyl(cx, cy, cz, r0, h, seg = 10, r1 = r0) {
    const bot = [], top = [];
    for (let i = 0; i < seg; i++) {
      const a = (i / seg) * PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      bot.push([cx + ca * r0, cy, cz + sa * r0]);
      top.push([cx + ca * r1, cy + h, cz + sa * r1]);
    }
    const bc = [cx, cy, cz], tc = [cx, cy + h, cz];
    for (let i = 0; i < seg; i++) {
      const j = (i + 1) % seg;
      if (r0 > 1e-4 && r1 > 1e-4) this.quad(bot[j], bot[i], top[i], top[j]);
      else if (r0 > 1e-4) this.tri(bot[j], bot[i], tc);
      else if (r1 > 1e-4) this.tri(bc, top[i], top[j]);
      if (r0 > 1e-4) this.tri(bc, bot[i], bot[j]);
      if (r1 > 1e-4) this.tri(tc, top[j], top[i]);
    }
    return this;
  }

  // Cylinder along X from x=cx to x=cx+len
  cylX(cx, cy, cz, r0, len, seg = 10, r1 = r0) {
    const bot = [], top = [];
    for (let i = 0; i < seg; i++) {
      const a = (i / seg) * PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      bot.push([cx, cy + ca * r0, cz + sa * r0]);
      top.push([cx + len, cy + ca * r1, cz + sa * r1]);
    }
    const bc = [cx, cy, cz], tc = [cx + len, cy, cz];
    for (let i = 0; i < seg; i++) {
      const j = (i + 1) % seg;
      if (r0 > 1e-4 && r1 > 1e-4) this.quad(bot[i], bot[j], top[j], top[i]);
      else if (r0 > 1e-4) this.tri(bot[i], bot[j], tc);
      else if (r1 > 1e-4) this.tri(bc, top[j], top[i]);
      if (r0 > 1e-4) this.tri(bc, bot[j], bot[i]);
      if (r1 > 1e-4) this.tri(tc, top[i], top[j]);
    }
    return this;
  }

  // Cylinder along Z (for wheels! centered at cz, width w)
  cylZ(cx, cy, cz, r, w, seg = 12) {
    const z0 = cz - w / 2, z1 = cz + w / 2;
    const f = [], b = [];
    for (let i = 0; i < seg; i++) {
      const a = (i / seg) * PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      b.push([cx + ca * r, cy + sa * r, z0]);
      f.push([cx + ca * r, cy + sa * r, z1]);
    }
    const bc = [cx, cy, z0], fc = [cx, cy, z1];
    for (let i = 0; i < seg; i++) {
      const j = (i + 1) % seg;
      this.quad(b[j], b[i], f[i], f[j]);
      this.tri(bc, b[i], b[j]);
      this.tri(fc, f[j], f[i]);
    }
    return this;
  }

  // Ancient Chinese spoked wooden wheel along Z axis (centered at 0,0,0)
  spokedWheel(r, width = 0.22, spokes = 8, rimColor = PAL.IRON_DARK, woodColor = PAL.WOOD) {
    // Outer iron tire + wood rim
    this.color(rimColor).cylZ(0, 0, 0, r, width, 14);
    this.color(woodColor).cylZ(0, 0, 0, r * 0.84, width * 1.06, 14);
    this.color(PAL.WOOD_DARK).cylZ(0, 0, 0, r * 0.64, width * 0.52, 12);
    // Bronze hub
    this.color(PAL.BRONZE).cylZ(0, 0, 0, r * 0.26, width * 1.38, 10);
    // Spokes
    this.color(PAL.WOOD_LIGHT);
    for (let i = 0; i < spokes / 2; i++) {
      const a = (i / (spokes / 2)) * PI;
      this.at(0, 0, 0, 0, 0, a).cbox(0, 0, 0, r * 1.72, r * 0.14, width * 0.92).resetTx();
    }
    return this;
  }

  // Sphere / ellipsoid approximation
  ball(cx, cy, cz, rx, ry = rx, rz = rx, seg = 8, rings = 5) {
    const grid = [];
    for (let r = 0; r <= rings; r++) {
      const phi = (r / rings) * PI;
      const sp = Math.sin(phi), cp = Math.cos(phi);
      const row = [];
      for (let s = 0; s < seg; s++) {
        const th = (s / seg) * PI * 2;
        row.push([cx + rx * sp * Math.cos(th), cy + ry * cp, cz + rz * sp * Math.sin(th)]);
      }
      grid.push(row);
    }
    for (let r = 0; r < rings; r++) {
      for (let s = 0; s < seg; s++) {
        const ns = (s + 1) % seg;
        if (r === 0) this.tri(grid[0][s], grid[1][ns], grid[1][s]);
        else if (r === rings - 1) this.tri(grid[r][s], grid[r][ns], grid[rings][s]);
        else this.quad(grid[r][s], grid[r][ns], grid[r + 1][ns], grid[r + 1][s]);
      }
    }
    return this;
  }

  // Bowed ancient Chinese curved roof cap
  eaveRoof(cx, cy, cz, w, h, d, tileCol = PAL.IRON_DARK, ridgeCol = PAL.GOLD) {
    this.color(tileCol).box(cx, cy, cz, w * 1.15, h * 0.22, d * 1.15, 0.96, 0.96);
    this.color(tileCol).box(cx, cy + h * 0.2, cz, w * 1.02, h * 0.65, d * 1.02, 0.22, 0.62);
    this.color(ridgeCol).box(cx, cy + h * 0.84, cz, w * 0.28, h * 0.22, d * 0.72);
    return this;
  }
}

/**
 * Pure-Node GLB 2.0 writer.
 * Input: parts = [{ name, pivot: [x,y,z], build: PartBuilder }]
 * Each part becomes a named parent node at `pivot` with one child Mesh node at (0,0,0),
 * matching `m.parent.name` and `bind.getWorldPosition()` in `scripts/roster-build.cjs`.
 */
function writeGLB(filePath, rootName, parts) {
  const nodes = [];
  const meshes = [];
  const accessors = [];
  const bufferViews = [];
  const chunks = [];
  let byteOffset = 0;

  function appendBuffer(typedArray, target) {
    const buf = Buffer.from(typedArray.buffer, typedArray.byteOffset, typedArray.byteLength);
    const pad = (4 - (buf.length % 4)) % 4;
    const viewIndex = bufferViews.length;
    bufferViews.push({
      buffer: 0,
      byteOffset,
      byteLength: buf.length,
      ...(target ? { target } : {}),
    });
    chunks.push(buf);
    if (pad) chunks.push(Buffer.alloc(pad));
    byteOffset += buf.length + pad;
    return viewIndex;
  }

  const rootChildren = [];
  for (const part of parts) {
    const b = part.build;
    if (!b.idx.length) throw new Error(`Empty geometry for ${rootName}/${part.name}`);
    const posArr = new Float32Array(b.pos);
    const normArr = new Float32Array(b.norm);
    const colArr = new Float32Array(b.col);
    const idxArr = new Uint16Array(b.idx);

    const min = [Infinity, Infinity, Infinity];
    const max = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < posArr.length; i += 3) {
      for (let k = 0; k < 3; k++) {
        if (posArr[i + k] < min[k]) min[k] = posArr[i + k];
        if (posArr[i + k] > max[k]) max[k] = posArr[i + k];
      }
    }

    const posView = appendBuffer(posArr, 34962);
    const normView = appendBuffer(normArr, 34962);
    const colView = appendBuffer(colArr, 34962);
    const idxView = appendBuffer(idxArr, 34963);

    const vCount = posArr.length / 3;
    const posAcc = accessors.length;
    accessors.push({ bufferView: posView, componentType: 5126, count: vCount, type: 'VEC3', min, max });
    const normAcc = accessors.length;
    accessors.push({ bufferView: normView, componentType: 5126, count: vCount, type: 'VEC3' });
    const colAcc = accessors.length;
    accessors.push({ bufferView: colView, componentType: 5126, count: vCount, type: 'VEC3' });
    const idxAcc = accessors.length;
    accessors.push({ bufferView: idxView, componentType: 5123, count: idxArr.length, type: 'SCALAR' });

    const meshIndex = meshes.length;
    meshes.push({
      name: part.name + '_mesh',
      primitives: [
        {
          attributes: { POSITION: posAcc, NORMAL: normAcc, COLOR_0: colAcc },
          indices: idxAcc,
          material: 0,
        },
      ],
    });

    const meshNodeIdx = nodes.length;
    nodes.push({ name: part.name + '_geo', mesh: meshIndex });

    const groupNodeIdx = nodes.length;
    const [px, py, pz] = part.pivot;
    nodes.push({
      name: part.name,
      translation: [px, py, pz],
      children: [meshNodeIdx],
    });
    rootChildren.push(groupNodeIdx);
  }

  const rootNodeIdx = nodes.length;
  nodes.push({ name: rootName, children: rootChildren });

  const binBuf = Buffer.concat(chunks);
  const gltf = {
    asset: { version: '2.0', generator: 'chuhan-procedural-forge' },
    scene: 0,
    scenes: [{ nodes: [rootNodeIdx] }],
    nodes,
    meshes,
    materials: [{ name: 'VertexColorMat', pbrMetallicRoughness: { metallicFactor: 0.1, roughnessFactor: 0.85 } }],
    accessors,
    bufferViews,
    buffers: [{ byteLength: binBuf.length }],
  };

  let jsonBuf = Buffer.from(JSON.stringify(gltf), 'utf8');
  const jsonPad = (4 - (jsonBuf.length % 4)) % 4;
  if (jsonPad) jsonBuf = Buffer.concat([jsonBuf, Buffer.from(' '.repeat(jsonPad))]);

  const totalLen = 12 + 8 + jsonBuf.length + 8 + binBuf.length;
  const header = Buffer.alloc(12);
  header.writeUInt32LE(0x46546c67, 0); // 'glTF'
  header.writeUInt32LE(2, 4);
  header.writeUInt32LE(totalLen, 8);

  const jsonHdr = Buffer.alloc(8);
  jsonHdr.writeUInt32LE(jsonBuf.length, 0);
  jsonHdr.writeUInt32LE(0x4e4f534a, 4); // 'JSON'

  const binHdr = Buffer.alloc(8);
  binHdr.writeUInt32LE(binBuf.length, 0);
  binHdr.writeUInt32LE(0x004e4942, 4); // 'BIN\0'

  fs.writeFileSync(filePath, Buffer.concat([header, jsonHdr, jsonBuf, binHdr, binBuf]));
}

// ============================================================================
// 1. INFANTRY (6 models: Chu / Han x 3 armor tiers)
// ============================================================================
function buildSoldier(side, tier) {
  // side: 'east' (Chu) or 'west' (Han); tier: 'rifle' | 'powered' | 'suit'
  const isWest = side === 'west';
  const mir = isWest ? -1 : 1; // west mirrors Z arm/rifle positions just like original
  const team = isWest ? PAL.TEAM_BLUE : PAL.TEAM_RED;
  const robe = isWest ? PAL.ROBE_HAN : PAL.ROBE_CHU;
  const armorCol = tier === 'rifle' ? (isWest ? PAL.WOOD_DARK : PAL.LACQUER)
    : tier === 'powered' ? PAL.IRON
    : PAL.IRON_DARK;
  const trimCol = tier === 'suit' ? PAL.GOLD : PAL.BRONZE;
  const bulk = tier === 'suit' ? 1.22 : tier === 'powered' ? 1.12 : 1.0;

  const part = (name, pivot, fn) => {
    const b = new PartBuilder();
    fn(b);
    return { name, pivot, build: b };
  };

  // Leg & arm pivots match original GLBs exactly for walk/aim animation
  const legF = isWest ? 'legR' : 'legL';
  const shinF = isWest ? 'shinR' : 'shinL';
  const shoeF = isWest ? 'shoeR' : 'shoeL';
  const legB = isWest ? 'legL' : 'legR';
  const shinB = isWest ? 'shinL' : 'shinR';
  const shoeB = isWest ? 'shoeL' : 'shoeR';
  const armGun = isWest ? 'armL' : 'armR';
  const foreGun = isWest ? 'forearmL' : 'forearmR';
  const armSupp = isWest ? 'armR' : 'armL';
  const foreSupp = isWest ? 'forearmR' : 'forearmL';

  const zF = -0.11 * mir, zB = 0.11 * mir;
  const zShinF = -0.18 * mir, zShinB = 0.18 * mir;
  const zShoeF = -0.25 * mir, zShoeB = 0.25 * mir;

  return [
    part(legB, [-0.01, 0.88, zB], (b) => {
      b.color(robe).box(0, -0.34, 0, 0.19 * bulk, 0.36, 0.19 * bulk, 1.1);
      if (tier !== 'rifle') b.color(armorCol).box(0.02, -0.28, 0, 0.2 * bulk, 0.25, 0.21 * bulk);
    }),
    part(shinB, [0.0, 0.54, zShinB], (b) => {
      b.color(tier === 'rifle' ? PAL.HEMP : armorCol).cyl(0, -0.38, 0, 0.085 * bulk, 0.39, 8, 0.095 * bulk);
      b.color(trimCol).cyl(0, -0.06, 0, 0.098 * bulk, 0.06, 8);
    }),
    part(shoeB, [-0.14, 0.15, zShoeB], (b) => {
      b.color(PAL.LACQUER).box(0.05, -0.15, 0, 0.26, 0.15, 0.14 * bulk, 0.85);
      b.color(trimCol).box(0.14, -0.15, 0, 0.09, 0.08, 0.13);
    }),
    part(legF, [-0.01, 0.88, zF], (b) => {
      b.color(robe).box(0.05, -0.34, 0, 0.19 * bulk, 0.36, 0.19 * bulk, 1.1);
      if (tier !== 'rifle') b.color(armorCol).box(0.07, -0.28, 0, 0.2 * bulk, 0.25, 0.21 * bulk);
    }),
    part(shinF, [0.11, 0.54, zShinF], (b) => {
      b.color(tier === 'rifle' ? PAL.HEMP : armorCol).cyl(0, -0.38, 0, 0.085 * bulk, 0.39, 8, 0.095 * bulk);
      b.color(trimCol).cyl(0, -0.06, 0, 0.098 * bulk, 0.06, 8);
    }),
    part(shoeF, [0.1, 0.15, zShoeF], (b) => {
      b.color(PAL.LACQUER).box(0.05, -0.15, 0, 0.26, 0.15, 0.14 * bulk, 0.85);
      b.color(trimCol).box(0.14, -0.15, 0, 0.09, 0.08, 0.13);
    }),
    part('torso', [0.0, 0.98, 0.0], (b) => {
      // Bold ancient Chu-Han lamellar armor + wide battle cloak + tall war back-banner (靠旗) for unmistakable top-down silhouette!
      b.color(robe).box(0, -0.2, 0, 0.34 * bulk, 0.32, 0.54 * bulk, 0.88);
      b.color(team).box(0, 0.04, 0, 0.36 * bulk, 0.14, 0.56 * bulk);
      // Chest lamellar cuirass
      b.color(armorCol).box(0, 0.14, 0, 0.38 * bulk, 0.48, 0.54 * bulk, 1.08);
      // Gleaming bronze chest mirror guard
      b.color(PAL.GOLD).box(0.19 * bulk, 0.28, 0, 0.08, 0.22, 0.26);
      b.color(team).box(0, 0.46, 0, 0.4 * bulk, 0.16, 0.64 * bulk);
      // Flowing ancient battle cape
      b.color(team).box(-0.26, -0.18, 0, 0.08, 0.72, 0.54, 0.76);
      // Tall ancient Chinese sashimono / war pennant rising behind shoulders so squads read instantly as ancient army!
      const bannerH = tier === 'suit' ? 1.05 : tier === 'powered' ? 0.82 : 0.65;
      b.color(PAL.WOOD_LIGHT).cyl(-0.24, 0.42, -0.14 * mir, 0.032, bannerH, 6);
      b.color(team).box(-0.34, 0.42 + bannerH * 0.42, -0.14 * mir, 0.28, bannerH * 0.58, 0.05);
      b.color(PAL.GOLD).box(-0.34, 0.42 + bannerH * 0.72, -0.14 * mir, 0.3, 0.06, 0.06);
      if (tier === 'powered') {
        b.color(PAL.BRONZE).box(-0.25, 0.16, 0, 0.2, 0.44, 0.36);
        b.color(PAL.LAMP).cbox(-0.36, 0.38, 0, 0.06, 0.11, 0.11);
      }
    }),
    part('head', [0.1, 1.55, 0.0], (b) => {
      b.color(PAL.SKIN).ball(0, 0.08, 0, 0.13, 0.14, 0.13, 8, 5);
      // Exaggerated ancient Qin-Han headgear for crisp mobile high-altitude read
      if (tier === 'rifle') {
        if (!isWest) {
          // Broad Chu bamboo/lacquer conical war-hat (宽大楚式斗笠) with bright crimson tassel
          b.color(PAL.BAMBOO).cyl(0, 0.13, 0, 0.34, 0.08, 10, 0.2);
          b.color(team).cyl(0, 0.2, 0, 0.2, 0.16, 10, 0.03);
          b.color(PAL.GOLD).cyl(0, 0.34, 0, 0.06, 0.08, 6);
        } else {
          // Broad Han iron helmet with gilded rim & tall blue crest
          b.color(PAL.IRON).cyl(0, 0.11, 0, 0.22, 0.14, 10, 0.16);
          b.color(PAL.GOLD).cyl(0, 0.11, 0, 0.25, 0.05, 10);
          b.color(team).box(-0.02, 0.24, 0, 0.28, 0.16, 0.09, 0.65);
        }
      } else {
        b.color(armorCol).cyl(0, 0.09, 0, 0.22, 0.16, 10, 0.16);
        b.color(PAL.GOLD).box(0.06, 0.09, 0, 0.16, 0.08, 0.34);
        if (tier === 'suit') {
          b.color(PAL.IRON_DARK).box(0.13, 0.02, 0, 0.06, 0.13, 0.2);
          b.color(PAL.LAMP).box(0.16, 0.08, 0, 0.03, 0.04, 0.14);
        }
        // Tall sweeping pheasant-feather / war crest
        b.color(team).box(-0.04, 0.24, 0, 0.34, 0.24, 0.1, 0.55);
        b.color(PAL.GOLD).cyl(0, 0.22, 0, 0.07, 0.1, 6);
      }
    }),
    part(armGun, [0.05, 1.43, 0.23 * mir], (b) => {
      b.color(team).box(0, -0.06, 0, 0.2 * bulk, 0.18 * bulk, 0.22 * bulk);
      b.color(armorCol).cyl(0, -0.24, 0, 0.08 * bulk, 0.22, 8);
    }),
    part(foreGun, [0.07, 1.2, 0.3 * mir], (b) => {
      b.color(tier === 'rifle' ? PAL.WOOD_DARK : trimCol).cylX(0, 0, -0.04 * mir, 0.07 * bulk, 0.28, 8);
      b.color(PAL.SKIN).ball(0.28, 0, -0.06 * mir, 0.065, 0.065, 0.065, 6, 4);
    }),
    part(armSupp, [0.09, 1.43, -0.21 * mir], (b) => {
      b.color(team).box(0, -0.06, 0, 0.2 * bulk, 0.18 * bulk, 0.22 * bulk);
      b.color(armorCol).cyl(0, -0.24, 0, 0.08 * bulk, 0.22, 8);
    }),
    part(foreSupp, [0.32, 1.17, -0.14 * mir], (b) => {
      b.color(tier === 'rifle' ? PAL.WOOD_DARK : trimCol).cylX(-0.08, 0.04, 0.05 * mir, 0.07 * bulk, 0.3, 8);
      // Prominent ancient Qin-Han rectangular lacquered battle shield (秦汉大盾)!
      b.color(PAL.LACQUER).cbox(0.28, 0.02, -0.22 * mir, 0.1, 0.88, 0.52);
      b.color(team).cbox(0.32, 0.02, -0.22 * mir, 0.05, 0.72, 0.38);
      b.color(PAL.GOLD).cbox(0.35, 0.04, -0.22 * mir, 0.06, 0.24, 0.22);
    }),
    // Weapon node MUST stay named 'rifle' for bone 34 & muzzle alignment!
    // Crafted as an unmistakable tall ancient Bronze Halberd / Ge + Crossbow prod!
    part('rifle', [0.11, 1.49, 0.18 * mir], (b) => {
      // Long angled wooden polearm shaft (2.2m) rising boldly above head so squads look like ancient spearmen!
      b.at(0.35, 0.1, -0.02 * mir, 0, 0, 0.58);
      b.color(PAL.WOOD_LIGHT).cylX(-0.75, 0, 0, 0.045, 2.35, 6);
      // Gleaming golden-bronze Ge dagger-axe & spear tip
      b.color(PAL.GOLD).cylX(1.52, 0, 0, 0.075, 0.52, 6, 0.01);
      b.color(PAL.GOLD).cbox(1.42, -0.18, 0, 0.14, 0.38, 0.05);
      // Bright team tassel right below halberd blade
      b.color(team).ball(1.32, 0, 0, 0.11, 0.11, 0.11, 6, 4);
      b.resetTx();
      // Horizontal Qin bow prod at waist level so volleys still visually fire forward
      b.color(PAL.WOOD).cbox(0.55, -0.08, -0.02 * mir, 0.09, 0.07, 0.62);
      b.color(PAL.BRONZE).cbox(0.55, -0.08, 0.3 * mir, 0.08, 0.08, 0.08);
      b.color(PAL.BRONZE).cbox(0.55, -0.08, -0.34 * mir, 0.08, 0.08, 0.08);
      if (tier === 'suit') {
        b.color(PAL.LAMP).cbox(0.58, -0.02, -0.02 * mir, 0.16, 0.06, 0.07);
      }
    }),
  ];
}

// ============================================================================
// 2. WAR CHARIOT / SIEGE RAM TANK (east-tank, west-tank)
// ============================================================================
function buildTank(side) {
  const isWest = side === 'west';
  const team = isWest ? PAL.TEAM_BLUE : PAL.TEAM_RED;
  const hull = isWest ? PAL.WOOD_DARK : PAL.LACQUER;
  const trim = isWest ? PAL.BRONZE : PAL.GOLD;
  const id = side + '-tank';

  const base = new PartBuilder();
  // Heavy ironclad wooden war-chariot hull (fits halfLength=2.58, halfWidth=1.24 scaled by 0.655)
  base.color(hull).box(-0.2, 0.42, 0, 6.4, 1.15, 2.75, 0.92, 0.9);
  // Sloped bronze-bound front glacis
  base.color(PAL.IRON_DARK).box(2.5, 0.55, 0, 1.4, 0.9, 2.45, 0.55, 0.88);
  // Side armored skirt plates with team banners & rivets
  for (const s of [-1, 1]) {
    base.color(PAL.IRON).box(-0.2, 0.72, s * 1.56, 6.3, 0.72, 0.28);
    base.color(team).box(-0.2, 1.1, s * 1.72, 5.4, 0.26, 0.08);
    base.color(trim).box(-0.2, 0.68, s * 1.71, 6.0, 0.1, 0.08);
    // Four heavy iron-rimmed spoked war wheels per side
    for (const wx of [-2.4, -0.8, 0.8, 2.3]) {
      base.at(wx, 0.68, s * 1.45).spokedWheel(0.68, 0.36, 8, PAL.IRON_DARK, PAL.WOOD).resetTx();
    }
    // Rear bronze brazier lanterns
    base.color(PAL.LAMP).cbox(-3.45, 1.25, s * 0.95, 0.18, 0.24, 0.24);
  }
  // Rear wooden platform & supply chest
  base.color(PAL.WOOD).box(-3.2, 1.0, 0, 1.0, 0.58, 2.1);

  // Plow: gilded bronze ox-head ram prow at exact pivot (3.01, 0.77, 0)
  const plow = new PartBuilder();
  plow.color(PAL.IRON_DARK).box(0.42, -0.58, 0, 1.25, 0.96, 2.95, 0.62, 0.95);
  plow.color(trim).box(0.82, -0.45, 0, 0.75, 0.68, 1.45, 0.5, 0.75);
  // Twin curved bronze ram horns
  for (const s of [-1, 1]) {
    plow.color(PAL.GOLD).cylX(0.75, 0.1, s * 0.58, 0.14, 0.78, 7, 0.03);
    plow.color(PAL.LAMP).cbox(0.95, -0.1, s * 0.36, 0.12, 0.12, 0.12);
  }

  // Turret: tall crimson-and-timber ancient Chinese Siege Tower Pavilion (攻城飞檐楼车) at (-0.29, 1.72, 0)
  const turret = new PartBuilder();
  turret.color(PAL.WOOD_DARK).cyl(0, -0.18, 0, 1.55, 0.38, 12);
  turret.color(PAL.CRIMSON).box(-0.15, 0.12, 0, 3.05, 1.38, 2.55, 0.9, 0.9);
  turret.color(team).box(-0.15, 0.82, 0, 3.16, 0.36, 2.65, 0.92);
  turret.eaveRoof(-0.15, 1.48, 0, 3.35, 0.88, 2.85, PAL.IRON_DARK, PAL.GOLD);
  // Twin tall Chu/Han war banners rising high above the siege chariot!
  for (const s of [-1, 1]) {
    turret.color(PAL.WOOD_LIGHT).cyl(-1.35, 1.2, s * 1.05, 0.07, 2.25, 6);
    turret.color(team).box(-1.95, 2.15, s * 1.05, 1.15, 0.95, 0.08);
    turret.color(PAL.GOLD).box(-1.95, 3.12, s * 1.05, 1.2, 0.12, 0.1);
  }

  // Barrel: giant siege Eight-Ox ballista arm + twin heavy bows at (1.73, 2.24, 0)
  // Extends forward to +4.4..4.7 matching tankMuzzle!
  const barrel = new PartBuilder();
  // Heavy iron-bound ballista beam
  barrel.color(PAL.WOOD_DARK).cbox(1.9, 0.0, 0, 4.3, 0.34, 0.42);
  barrel.color(PAL.IRON).cylX(0.0, 0.08, 0, 0.15, 4.45, 8, 0.11);
  // Twin sweeping composite bow prods
  for (const s of [-1, 1]) {
    barrel.at(1.2, 0.05, s * 0.95, 0, -s * 0.36, 0).color(PAL.WOOD).cbox(0, 0, 0, 0.24, 0.22, 1.85).resetTx();
    barrel.at(1.9, 0.05, s * 0.78, 0, -s * 0.32, 0).color(trim).cbox(0, 0, 0, 0.18, 0.18, 1.45).resetTx();
  }
  // Glowing iron siege bolt tip at muzzle
  barrel.color(PAL.GOLD).cylX(3.8, 0.08, 0, 0.18, 0.65, 8, 0.03);
  barrel.color(PAL.LAMP).cbox(4.2, 0.08, 0, 0.22, 0.18, 0.18);

  return [
    { name: id, pivot: [0, 0, 0], build: base },
    { name: 'plow', pivot: [3.01, 0.77, 0], build: plow },
    { name: 'turret', pivot: [-0.29, 1.72, 0], build: turret },
    { name: 'barrel', pivot: [1.73, 2.24, 0], build: barrel },
  ];
}

// ============================================================================
// 3. RAPID-FIRE FORTRESS CROSSBOW TURRET (east-ciws, west-ciws)
// ============================================================================
function buildCIWS(side) {
  const isWest = side === 'west';
  const team = isWest ? PAL.TEAM_BLUE : PAL.TEAM_RED;
  const id = side + '-ciws';

  const base = new PartBuilder();
  base.color(PAL.STONE).cyl(0, 0, 0, 1.75, 0.75, 10, 1.52);
  base.color(PAL.WOOD_DARK).cyl(0, 0.75, 0, 1.48, 0.42, 10);
  base.color(PAL.BRONZE).cyl(0, 1.05, 0, 1.54, 0.12, 12);

  const turret = new PartBuilder();
  turret.color(PAL.WOOD).box(0, 0, 0, 2.2, 1.1, 2.1, 0.88);
  turret.color(team).box(0, 0.45, 0, 2.3, 0.34, 2.2, 0.9);
  for (const s of [-1, 1]) {
    turret.color(PAL.IRON).box(0.25, 0.8, s * 0.92, 1.4, 0.95, 0.24);
  }

  // Spinning Mohist bronze armillary / sighting vane (radar bone 40)
  const radar = new PartBuilder();
  radar.color(PAL.BRONZE).cyl(0, 0, 0, 0.14, 1.15, 8);
  radar.color(PAL.GOLD).cbox(0, 0.92, 0, 0.16, 0.72, 1.25);
  radar.color(team).cbox(0, 1.25, 0, 0.24, 0.32, 0.95);
  radar.color(PAL.LAMP).cbox(0, 1.48, 0, 0.18, 0.18, 0.18);

  // Elevating crossbow cradle (barrel bone 38)
  const barrel = new PartBuilder();
  barrel.color(PAL.WOOD_DARK).cbox(0.45, 0.15, 0, 1.55, 0.65, 1.15);
  barrel.color(PAL.BRONZE).cbox(0.55, 0.22, 0, 0.28, 0.22, 2.65); // twin bow arms
  barrel.color(team).cbox(0.1, 0.56, 0, 0.85, 0.36, 0.72); // arrow hopper

  // Rotating 6-barrel Zhuge gatling repeater drum (rotor_barrels bone 39)
  const rotor = new PartBuilder();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * PI * 2;
    const ry = Math.cos(a) * 0.26, rz = Math.sin(a) * 0.26;
    rotor.color(PAL.IRON).cylX(-0.2, ry, rz, 0.085, 1.95, 6);
    rotor.color(PAL.GOLD).cylX(1.65, ry, rz, 0.095, 0.15, 6);
  }
  rotor.color(PAL.BRONZE).cylX(0.3, 0, 0, 0.36, 0.16, 10);
  rotor.color(PAL.BRONZE).cylX(1.3, 0, 0, 0.36, 0.16, 10);

  return [
    { name: id, pivot: [0, 0.01, 0], build: base },
    { name: 'turret', pivot: [0, 1.15, 0], build: turret },
    { name: 'radar', pivot: [-0.31, 2.74, 0], build: radar },
    { name: 'barrel', pivot: [0.4, 2.3, 0], build: barrel },
    { name: 'rotor_barrels', pivot: [1.58, 2.64, 0], build: rotor },
  ];
}

// ============================================================================
// 4. AOCANG HORSE-DRAWN SUPPLY WAGONS (4 trucks)
// ============================================================================
function buildWagon(kind) {
  // kind: 'logistics' | 'weapons' | 'protection' | 'firepower'
  const id = 'truck-' + kind;
  const wheelPivots = [
    ['wheel_L3', [-2.67, 0.65, -1.0]],
    ['wheel_L18', [-1.24, 0.65, -1.0]],
    ['wheel_L53', [2.31, 0.65, -1.0]],
    ['wheel_R3', [-2.67, 0.65, 1.0]],
    ['wheel_R18', [-1.24, 0.65, 1.0]],
    ['wheel_R53', [2.31, 0.65, 1.0]],
  ];

  const chassis = new PartBuilder();
  // Wooden wagon deck & side rails (rear half: x from -3.5 to +0.8)
  chassis.color(PAL.WOOD_DARK).box(-1.2, 0.62, 0, 4.7, 0.24, 2.15);
  chassis.color(PAL.WOOD).box(-1.2, 0.86, 0, 4.5, 0.56, 2.05);
  for (const s of [-1, 1]) {
    // Timber shafts reaching forward to yoke the twin horses
    chassis.color(PAL.WOOD_LIGHT).box(1.9, 0.82, s * 0.92, 3.1, 0.14, 0.14);
    // Hanging warm amber lanterns on wagon posts
    chassis.color(PAL.LACQUER).cbox(0.85, 2.15, s * 1.08, 0.18, 0.12, 0.18);
    chassis.color(PAL.LAMP).cbox(0.85, 1.92, s * 1.08, 0.22, 0.34, 0.22);
  }
  // Driver bench & straw-hat Aocang merchant driver
  chassis.color(PAL.WOOD_DARK).box(0.82, 0.9, 0, 0.72, 0.48, 1.85);
  chassis.color(PAL.ROBE_CHU).box(0.82, 1.38, 0, 0.42, 0.56, 0.52);
  chassis.color(PAL.SKIN).ball(0.86, 2.08, 0, 0.17, 0.18, 0.17, 7, 4);
  chassis.color(PAL.BAMBOO).cyl(0.86, 2.16, 0, 0.42, 0.14, 10, 0.08); // broad bamboo hat

  // Bright Guanzhong draught horses (one white, one chestnut) with crimson caparisons pulling in front (+X)
  for (const s of [-1, 1]) {
    const hz = s * 0.58;
    const hcol = s > 0 ? PAL.WHITE_CLOTH : PAL.HORSE_BAY;
    // Larger, high-contrast horse body clearly visible from mobile camera!
    chassis.color(hcol).box(2.38, 1.02, hz, 1.75, 0.78, 0.6, 0.95);
    // Crimson saddle blanket on horse back
    chassis.color(PAL.CRIMSON).box(2.35, 1.56, hz, 0.85, 0.26, 0.66);
    // Proud arched neck & head
    chassis.at(3.15, 1.68, hz, 0, 0, -0.42).color(hcol).cbox(0, 0, 0, 0.46, 0.85, 0.38).resetTx();
    chassis.color(hcol).box(3.52, 1.88, hz, 0.62, 0.34, 0.32, 0.75);
    chassis.color(PAL.HORSE_MANE).box(3.04, 1.72, hz, 0.24, 0.52, 0.14);
    chassis.color(PAL.HORSE_MANE).box(1.45, 0.92, hz, 0.2, 0.68, 0.14);
    chassis.color(PAL.CRIMSON).cbox(2.96, 1.44, hz, 0.2, 0.64, 0.66);
    chassis.color(PAL.GOLD).cbox(3.52, 2.06, hz, 0.16, 0.18, 0.34);
    for (const lx of [1.72, 2.95]) {
      for (const lz of [-0.18, 0.18]) {
        chassis.color(hcol).cyl(lx, 0.05, hz + lz, 0.09, 1.02, 6);
        chassis.color(PAL.LACQUER).cyl(lx, 0.0, hz + lz, 0.1, 0.14, 6);
      }
    }
  }
  // Golden merchant banner pole flying over the wagon cab
  chassis.color(PAL.WOOD_LIGHT).cyl(0.65, 1.4, -0.95, 0.05, 2.4, 6);
  chassis.color(PAL.CRIMSON).box(0.2, 3.25, -0.95, 0.85, 0.56, 0.08);
  chassis.color(PAL.GOLD).box(0.2, 3.25, -0.95, 0.42, 0.32, 0.12);

  // Distinct cargo payload per good type (fits inside wagon bed x=-3.3..0.4, y=1.35..3.3)
  const payload = new PartBuilder();
  if (kind === 'logistics') {
    // Arched cloth canopy + bursting golden millet grain sacks
    payload.color(PAL.CANVAS).box(-1.55, 1.4, 0, 3.6, 1.35, 2.02, 0.92, 0.78);
    payload.color(PAL.HEMP).box(-1.55, 2.72, 0, 3.5, 0.36, 1.42, 0.8, 0.5);
    for (const bx of [-3.1, -2.1, -1.1, -0.1]) {
      payload.color(PAL.WOOD_DARK).box(bx, 1.38, 0, 0.12, 1.42, 2.08, 0.9, 0.78);
    }
    // Grain sacks peeking out back
    for (const sz of [-0.45, 0.45]) {
      payload.color(PAL.BAMBOO).ball(-3.28, 1.65, sz, 0.38, 0.34, 0.42, 7, 4);
    }
  } else if (kind === 'weapons') {
    // Open slatted weapons rack loaded with lacquered crates & bronze halberds
    for (let i = 0; i < 3; i++) {
      payload.color(i % 2 ? PAL.WOOD_LIGHT : PAL.WOOD).box(-2.8 + i * 1.15, 1.38, 0, 0.96, 0.85, 1.68);
      payload.color(PAL.BRONZE).box(-2.8 + i * 1.15, 2.15, 0, 0.98, 0.1, 1.72);
    }
    // Diagonal gleaming bronze spears & crimson tassels rising above
    for (let i = 0; i < 5; i++) {
      const z = -0.68 + i * 0.34;
      payload.at(-1.4, 2.1, z, 0, 0, 0.32).color(PAL.WOOD_DARK).cylX(-1.5, 0, 0, 0.045, 3.2, 6).resetTx();
      payload.at(0.1, 2.6, z, 0, 0, 0.32).color(PAL.GOLD).cylX(0, 0, 0, 0.08, 0.55, 6, 0.01).resetTx();
      payload.color(PAL.CRIMSON).ball(-0.1, 2.52, z, 0.11, 0.11, 0.11, 6, 4);
    }
  } else if (kind === 'protection') {
    // Heavy lacquered armor chests & stacked rattan/iron shields on sides
    payload.color(PAL.LACQUER).box(-1.55, 1.38, 0, 3.4, 1.25, 1.72);
    payload.color(PAL.GOLD).box(-1.55, 2.58, 0, 3.46, 0.14, 1.76);
    payload.color(PAL.IRON).box(-1.55, 2.72, 0, 2.4, 0.42, 1.32, 0.88);
    for (const s of [-1, 1]) {
      for (const sx of [-2.6, -1.55, -0.5]) {
        payload.color(PAL.CRIMSON).cbox(sx, 1.98, s * 0.94, 0.78, 0.95, 0.12);
        payload.color(PAL.GOLD).cbox(sx, 1.98, s * 1.02, 0.32, 0.38, 0.06);
      }
    }
  } else {
    // Firepower: timber rocket-arrow crates, red gunpowder oil jars & trebuchet beams
    for (const s of [-1, 1]) {
      for (const kx of [-2.75, -1.65, -0.55]) {
        payload.color(PAL.CRIMSON).cyl(kx, 1.38, s * 0.52, 0.42, 1.05, 10, 0.36);
        payload.color(PAL.WOOD_LIGHT).cyl(kx, 1.82, s * 0.52, 0.45, 0.12, 10);
      }
    }
    // Top angled bronze fire-arrow rack
    payload.at(-1.6, 2.75, 0, 0, 0, 0.22).color(PAL.WOOD_DARK).cbox(0, 0, 0, 2.4, 0.65, 1.35).resetTx();
    payload.at(-0.35, 3.02, 0, 0, 0, 0.22).color(PAL.LAMP).cbox(0, 0, 0, 0.16, 0.52, 1.15).resetTx();
  }

  const parts = [
    { name: id, pivot: [0, 0, 0], build: chassis },
    { name: 'payload', pivot: [0, 0, 0], build: payload },
  ];
  for (const [wName, wPivot] of wheelPivots) {
    const wb = new PartBuilder();
    // Front wheel pair sits under shafts as small stabilizer/hoof rollers; rear 4 are big spoked wooden wheels
    const isFront = wName.endsWith('53');
    if (isFront) {
      wb.spokedWheel(0.32, 0.14, 6, PAL.IRON_DARK, PAL.WOOD_DARK);
    } else {
      wb.spokedWheel(0.65, 0.24, 8, PAL.IRON_DARK, PAL.WOOD);
    }
    parts.push({ name: wName, pivot: wPivot, build: wb });
  }
  return parts;
}

// ============================================================================
// 5. ARTILLERY & LAUNCHERS (mortar, howitzer, himars, swarm-carrier)
// ============================================================================
function buildMortar() {
  // Light ancient Chinese traction trebuchet
  const base = new PartBuilder();
  base.color(PAL.WOOD_DARK).box(0, 0, 0, 2.2, 0.22, 2.0);
  for (const s of [-1, 1]) {
    base.at(-0.2, 0.72, s * 0.75, 0, 0, -0.22).color(PAL.WOOD).cbox(0, 0, 0, 0.22, 1.55, 0.22).resetTx();
    base.at(0.4, 0.72, s * 0.75, 0, 0, 0.22).color(PAL.WOOD).cbox(0, 0, 0, 0.22, 1.55, 0.22).resetTx();
  }
  base.color(PAL.IRON).cylZ(0.1, 1.32, 0, 0.11, 1.85, 8);
  // Basket of boulders
  base.color(PAL.STONE).ball(-0.85, 0.42, 0.55, 0.28, 0.24, 0.28, 6, 4);
  base.color(PAL.STONE).ball(-0.85, 0.42, -0.55, 0.26, 0.22, 0.26, 6, 4);

  const barrel = new PartBuilder();
  // Throwing arm tilted skyward + stone sling cup
  barrel.at(0.15, 0.95, 0, 0, 0, 0.75).color(PAL.WOOD_LIGHT).cbox(0, 0, 0, 2.35, 0.18, 0.18).resetTx();
  barrel.color(PAL.BRONZE).cbox(0.88, 1.62, 0, 0.42, 0.26, 0.42);
  barrel.color(PAL.FIRE).ball(0.88, 1.82, 0, 0.22, 0.22, 0.22, 7, 4);

  return [
    { name: 'mortar', pivot: [0, 0.02, 0], build: base },
    { name: 'barrel', pivot: [0, 0.29, 0], build: barrel },
  ];
}

function buildHowitzer() {
  // Heavy counterweight Huihui / Pili siege catapult on giant spoked carriage
  const base = new PartBuilder();
  base.color(PAL.WOOD_DARK).box(-0.2, 0.45, 0, 2.6, 0.48, 1.9);

  const wheelL = new PartBuilder().spokedWheel(0.75, 0.26, 8, PAL.IRON_DARK, PAL.WOOD);
  const wheelR = new PartBuilder().spokedWheel(0.75, 0.26, 8, PAL.IRON_DARK, PAL.WOOD);

  const trailL = new PartBuilder();
  trailL.color(PAL.WOOD).box(-1.8, -0.35, -0.3, 3.6, 0.34, 0.34);
  trailL.color(PAL.IRON).box(-3.4, -0.52, -0.3, 0.55, 0.5, 0.55);

  const trailR = new PartBuilder();
  trailR.color(PAL.WOOD).box(-1.8, -0.35, 0.3, 3.6, 0.34, 0.34);
  trailR.color(PAL.IRON).box(-3.4, -0.52, 0.3, 0.55, 0.5, 0.55);

  const turret = new PartBuilder();
  turret.color(PAL.WOOD_DARK).box(0, 0, 0, 2.2, 0.85, 1.85);
  turret.color(PAL.TEAM_RED).box(0.85, 0.1, 0, 0.24, 1.45, 2.1); // armored front timber shield
  turret.color(PAL.BRONZE).box(0.95, 0.72, 0, 0.14, 0.24, 2.15);

  const barrel = new PartBuilder();
  // Massive heavy bronze-hooped timber catapult frame / bronze cannon barrel
  barrel.at(1.2, 0.55, 0, 0, 0, 0.24).color(PAL.WOOD_DARK).cbox(0, 0, 0, 4.4, 0.45, 0.65).resetTx();
  barrel.at(2.1, 0.82, 0, 0, 0, 0.24).color(PAL.BRONZE).cylX(-1.8, 0, 0, 0.28, 3.8, 10, 0.22).resetTx();

  const recoil = new PartBuilder();
  recoil.color(PAL.GOLD).cylX(0, 0.32, 0, 0.32, 1.65, 10, 0.24);
  recoil.color(PAL.LAMP).cbox(1.55, 0.32, 0, 0.22, 0.28, 0.28);

  return [
    { name: 'howitzer', pivot: [0, 0.01, 0], build: base },
    { name: 'wheel_left', pivot: [0, 0.72, -1.15], build: wheelL },
    { name: 'wheel_right', pivot: [0, 0.72, 1.15], build: wheelR },
    { name: 'trailLeft', pivot: [-0.89, 0.61, -0.53], build: trailL },
    { name: 'trailRight', pivot: [-0.89, 0.61, 0.53], build: trailR },
    { name: 'turret', pivot: [-0.32, 1.11, 0], build: turret },
    { name: 'barrel', pivot: [-0.32, 1.75, 0], build: barrel },
    { name: 'recoil', pivot: [0.31, 2.0, 0], build: recoil },
  ];
}

function buildHimars() {
  // Yi Wo Feng (Beehive Fire-Dragon Rocket Cart)
  const chassis = new PartBuilder();
  chassis.color(PAL.WOOD_DARK).box(0, 0.62, 0, 6.4, 0.45, 2.25);
  // Armored front driver pavilion
  chassis.color(PAL.LACQUER).box(2.1, 1.05, 0, 1.95, 1.42, 2.15, 0.92);
  chassis.color(PAL.TEAM_RED).box(2.1, 1.95, 0, 2.02, 0.26, 2.2);
  chassis.eaveRoof(2.1, 2.42, 0, 2.05, 0.42, 2.25, PAL.IRON_DARK, PAL.GOLD);
  for (const s of [-1, 1]) {
    chassis.color(PAL.LAMP).cbox(3.1, 1.55, s * 0.72, 0.14, 0.22, 0.22);
  }

  const turret = new PartBuilder();
  turret.color(PAL.BRONZE).cyl(0, 0, 0, 1.05, 0.48, 10);

  // Angled honeycomb multi-tube fire-dragon rocket box at (-3.26, 2.06, 0)
  const launcher = new PartBuilder();
  launcher.at(1.2, 1.1, 0, 0, 0, 0.58);
  launcher.color(PAL.WOOD).cbox(0, 0, 0, 3.2, 1.15, 1.75);
  launcher.color(PAL.TEAM_RED).cbox(0, 0.58, 0, 3.25, 0.16, 1.8);
  launcher.color(PAL.BRONZE).cbox(1.52, 0, 0, 0.22, 1.24, 1.84);
  for (let r = -1; r <= 1; r++) {
    for (let c = -2; c <= 2; c++) {
      launcher.color(PAL.FIRE).cylX(1.58, r * 0.32, c * 0.3, 0.08, 0.34, 6, 0.02);
    }
  }
  launcher.resetTx();

  const parts = [
    { name: 'himars', pivot: [0, 0, 0], build: chassis },
    { name: 'turret', pivot: [-1.34, 1.53, 0], build: turret },
    { name: 'launcher', pivot: [-3.26, 2.06, 0], build: launcher },
  ];
  for (const [wName, wPivot] of [
    ['wheel_L3', [-2.67, 0.65, -1.0]],
    ['wheel_L18', [-1.24, 0.65, -1.0]],
    ['wheel_L53', [2.31, 0.65, -1.0]],
    ['wheel_R3', [-2.67, 0.65, 1.0]],
    ['wheel_R18', [-1.24, 0.65, 1.0]],
    ['wheel_R53', [2.31, 0.65, 1.0]],
  ]) {
    parts.push({ name: wName, pivot: wPivot, build: new PartBuilder().spokedWheel(0.65, 0.24, 8) });
  }
  return parts;
}

function buildMiniKite(teamCol = PAL.TEAM_RED) {
  // Single Mohist fire-kite airframe (+X forward)
  const b = new PartBuilder();
  b.color(PAL.WOOD_DARK).cbox(0, 0, 0, 1.35, 0.14, 0.22); // fuselage spine
  b.color(PAL.CANVAS).cbox(-0.05, 0.02, 0, 0.65, 0.06, 1.95, 0.72, 1.0); // broad wooden kite wings
  b.color(teamCol).cbox(-0.05, 0.06, 0, 0.22, 0.05, 1.72); // team stripe on wings
  b.color(PAL.WOOD).cbox(-0.58, 0.12, 0, 0.3, 0.24, 0.06); // tail fin
  b.color(PAL.LAMP).cylX(0.42, -0.08, 0, 0.09, 0.36, 6, 0.04); // fire-bomb nose
  return b;
}

function buildSwarmCarrier() {
  // Mohist Fire-Kite Launch Chariot
  // CRITICAL: propeller_0 + drone_0 must be adjacent so roster.js extracts propDrone cleanly!
  const chassis = new PartBuilder();
  chassis.color(PAL.WOOD_DARK).box(0, 0.62, 0, 5.4, 0.55, 2.2);
  chassis.color(PAL.LACQUER).box(1.75, 1.15, 0, 1.75, 1.32, 2.05, 0.9);
  chassis.eaveRoof(1.75, 2.42, 0, 1.88, 0.38, 2.15, PAL.IRON_DARK, PAL.GOLD);

  const turret = new PartBuilder();
  turret.color(PAL.BRONZE).cyl(0, 0, 0, 0.95, 0.36, 10);

  const launcher = new PartBuilder();
  launcher.at(1.2, 0.82, 0, 0, 0, 0.24);
  launcher.color(PAL.WOOD).cbox(0, 0, 0, 3.6, 1.3, 2.2);
  launcher.color(PAL.TEAM_RED).cbox(0, 0.66, 0, 3.65, 0.14, 2.25);
  launcher.resetTx();

  const parts = [
    { name: 'swarm-carrier', pivot: [0, 0.01, 0], build: chassis },
    { name: 'wheel_LB', pivot: [-1.79, 0.64, -1.0], build: new PartBuilder().spokedWheel(0.64, 0.24, 8) },
    { name: 'wheel_LF', pivot: [1.84, 0.64, -1.0], build: new PartBuilder().spokedWheel(0.64, 0.24, 8) },
    { name: 'wheel_RB', pivot: [-1.79, 0.64, 1.0], build: new PartBuilder().spokedWheel(0.64, 0.24, 8) },
    { name: 'wheel_RF', pivot: [1.84, 0.64, 1.0], build: new PartBuilder().spokedWheel(0.64, 0.24, 8) },
    { name: 'turret', pivot: [-1.9, 1.92, 0], build: turret },
    { name: 'launcher', pivot: [-2.62, 2.23, 0], build: launcher },
  ];

  // Exact 6 paired propeller_i + drone_i nodes
  const slots = [
    [[-3.18, 4.85, -0.72], [-2.98, 4.72, -0.72]],
    [[-0.97, 5.47, -0.80], [-0.77, 5.34, -0.81]],
    [[1.25, 6.23, -0.92], [1.45, 6.10, -0.92]],
    [[-0.58, 4.74, -0.47], [-0.38, 4.61, -0.47]],
    [[1.63, 5.32, -0.44], [1.83, 5.19, -0.45]],
    [[3.84, 5.94, -0.40], [4.04, 5.81, -0.41]],
  ];
  slots.forEach(([pPos, dPos], i) => {
    const prop = new PartBuilder();
    prop.color(PAL.BAMBOO).cbox(0, 0, 0, 0.05, 0.52, 0.09);
    prop.color(PAL.BAMBOO).cbox(0, 0, 0, 0.05, 0.09, 0.52);
    parts.push({ name: 'propeller_' + i, pivot: pPos, build: prop });
    parts.push({ name: 'drone_' + i, pivot: dPos, build: buildMiniKite(PAL.TEAM_RED) });
  });
  return parts;
}

// ============================================================================
// 6. MOHIST AIRCRAFT (drone, swarm, gunship, jet, medevac, airlift)
// ============================================================================
function buildBambooRotor(r, blades = 4, col = PAL.BAMBOO) {
  const b = new PartBuilder();
  b.color(PAL.BRONZE).cyl(0, -0.06, 0, r * 0.12, 0.16, 8);
  for (let i = 0; i < blades; i++) {
    const a = (i / blades) * PI * 2;
    b.at(0, 0.04, 0, 0, a, 0).color(col).cbox(r * 0.5, 0, 0, r, 0.05, r * 0.14).resetTx();
  }
  return b;
}

function buildDrone() {
  const body = new PartBuilder();
  // Mohist quad-bamboo-rotor fire kite
  body.color(PAL.WOOD_DARK).cbox(0, 0.55, 0, 0.72, 0.22, 0.52);
  body.color(PAL.TEAM_BLUE).cbox(0, 0.68, 0, 0.52, 0.08, 0.44);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      body.at(sx * 0.34, 0.62, sz * 0.38, 0, sx * sz * -0.78, 0)
        .color(PAL.BAMBOO).cbox(0, 0, 0, 0.95, 0.08, 0.09).resetTx();
    }
  }
  const gimbal = new PartBuilder();
  gimbal.color(PAL.CRIMSON).cylX(-0.18, 0, 0, 0.14, 0.55, 8);
  gimbal.color(PAL.LAMP).ball(0.38, 0, 0, 0.11, 0.11, 0.11, 6, 4);

  return [
    { name: 'airframe', pivot: [0, 0, 0], build: body },
    { name: 'gimbal', pivot: [0.36, 0.21, 0], build: gimbal },
    { name: 'rotor_1', pivot: [-0.63, 0.85, 0.73], build: buildBambooRotor(0.45, 2) },
    { name: 'rotor_2', pivot: [0.63, 0.85, 0.73], build: buildBambooRotor(0.45, 2) },
    { name: 'rotor_3', pivot: [-0.63, 0.85, -0.73], build: buildBambooRotor(0.45, 2) },
    { name: 'rotor_4', pivot: [0.63, 0.85, -0.73], build: buildBambooRotor(0.45, 2) },
  ];
}

function buildSwarm() {
  const coords = [
    [1.19, -0.05, 0.0],
    [0.07, 0.04, 1.36],
    [0.07, 0.04, -1.36],
    [-1.04, 0.15, 2.68],
    [-1.04, 0.15, -2.69],
  ];
  return coords.map((pos, i) => ({
    name: 'drone_' + i,
    pivot: pos,
    build: buildMiniKite(PAL.TEAM_BLUE),
  }));
}

function buildGunship() {
  // Armored Mohist Iron War-Kite (玄铁战鸢)
  const airframe = new PartBuilder();
  // Carved timber-and-bronze bird fuselage
  airframe.color(PAL.LACQUER).box(0.8, 0.9, 0, 7.2, 1.85, 2.15, 0.78, 0.82);
  airframe.color(PAL.GOLD).box(4.6, 1.1, 0, 1.8, 0.85, 1.35, 0.3, 0.45); // sharp eagle beak prow
  airframe.color(PAL.TEAM_BLUE).box(1.1, 2.2, 0, 4.4, 0.45, 1.75, 0.85);
  // Broad stub wings carrying fire-arrow pods
  for (const s of [-1, 1]) {
    airframe.color(PAL.WOOD).box(0.4, 1.55, s * 2.55, 2.1, 0.28, 3.25, 0.75);
    airframe.color(PAL.CRIMSON).cylX(-0.3, 1.15, s * 2.65, 0.42, 2.15, 8);
    airframe.color(PAL.LAMP).cylX(1.85, 1.15, s * 2.65, 0.34, 0.22, 8);
    // Landing skids
    airframe.color(PAL.WOOD_DARK).box(0.6, 0.08, s * 1.15, 4.6, 0.18, 0.22);
    airframe.color(PAL.WOOD_DARK).box(1.8, 0.22, s * 1.02, 0.22, 0.82, 0.18);
    airframe.color(PAL.WOOD_DARK).box(-0.9, 0.22, s * 1.02, 0.22, 0.82, 0.18);
  }
  const tail = new PartBuilder();
  tail.color(PAL.WOOD_DARK).box(-2.8, 0.2, 0, 6.2, 0.82, 0.72, 0.65);
  tail.color(PAL.TEAM_BLUE).box(-5.6, 0.55, 0, 1.4, 1.95, 0.18, 0.65);
  tail.color(PAL.CANVAS).box(-5.4, 0.6, 0, 1.2, 0.16, 2.8);

  const rotorMain = buildBambooRotor(5.9, 4, PAL.BAMBOO);
  const rotorTail = new PartBuilder();
  rotorTail.color(PAL.BRONZE).cylZ(0, 0, 0, 0.2, 0.22, 8);
  rotorTail.color(PAL.BAMBOO).cbox(0, 0, 0.08, 0.24, 1.8, 0.06);
  rotorTail.color(PAL.BAMBOO).cbox(0, 0, 0.08, 1.8, 0.24, 0.06);

  const chin = new PartBuilder();
  chin.color(PAL.BRONZE).cyl(0, -0.25, 0, 0.42, 0.52, 8);
  chin.color(PAL.IRON).cylX(0, -0.1, 0, 0.14, 1.65, 8);

  return [
    { name: 'airframe', pivot: [0, 0.23, 0], build: airframe },
    { name: 'tail_section', pivot: [-2.42, 1.61, 0], build: tail },
    { name: 'rotor_main', pivot: [-0.12, 3.48, 0], build: rotorMain },
    { name: 'rotor_tail', pivot: [-8.29, 3.73, 0.41], build: rotorTail },
    { name: 'chin_turret', pivot: [4.42, 0.62, 0], build: chin },
  ];
}

function buildJet() {
  // Flying Fire-Dragon Airship (火龙飞舟)
  const b = new PartBuilder();
  // Sleek wooden dragon-boat fuselage
  b.color(PAL.WOOD_DARK).box(0, 0.55, 0, 9.2, 1.35, 1.9, 0.82, 0.78);
  b.color(PAL.GOLD).box(5.1, 0.85, 0, 2.3, 1.1, 1.25, 0.35, 0.48); // carved golden dragon head prow
  b.color(PAL.LAMP).cbox(5.8, 1.48, 0, 0.35, 0.35, 0.95);          // glowing dragon eyes
  b.color(PAL.TEAM_BLUE).box(-0.3, 1.78, 0, 6.2, 0.48, 1.4, 0.8);
  // Swept bamboo-ribbed silk glider wings
  for (const s of [-1, 1]) {
    b.at(-0.6, 1.25, s * 3.1, 0, -s * 0.38, 0).color(PAL.CANVAS).cbox(0, 0, 0, 3.4, 0.18, 5.4).resetTx();
    b.at(-0.6, 1.36, s * 3.1, 0, -s * 0.38, 0).color(PAL.TEAM_BLUE).cbox(-0.2, 0, 0, 0.72, 0.12, 4.9).resetTx();
    b.at(-4.5, 1.35, s * 1.4, 0, -s * 0.25, 0).color(PAL.WOOD).cbox(0, 0, 0, 1.9, 0.14, 2.6).resetTx();
    // Rear fire-jet pots
    b.color(PAL.BRONZE).cylX(-5.2, 1.15, s * 0.58, 0.38, 1.15, 8);
    b.color(PAL.LAMP).cylX(-5.5, 1.15, s * 0.58, 0.28, 0.32, 8);
  }
  // Vertical tail sail fin
  b.color(PAL.TEAM_BLUE).box(-4.6, 1.65, 0, 2.2, 1.95, 0.18, 0.55);
  return [{ name: 'airframe', pivot: [0, 0.06, 0], build: b }];
}

function buildMedevac() {
  // Mohist Medical Glider (飞鸢救护)
  const airframe = new PartBuilder();
  airframe.color(PAL.WHITE_CLOTH).box(0.5, 0.75, 0, 6.8, 2.05, 2.25, 0.86);
  airframe.color(PAL.CRIMSON).box(0.5, 1.55, 0, 2.2, 0.42, 2.32); // red medical band
  airframe.color(PAL.CRIMSON).box(0.5, 1.15, 0, 0.48, 1.25, 2.32); // cross/gourd emblem
  airframe.color(PAL.WOOD_LIGHT).box(4.2, 0.85, 0, 1.8, 1.35, 1.65, 0.55);
  for (const s of [-1, 1]) {
    airframe.color(PAL.WOOD_DARK).box(0.6, 0.05, s * 1.2, 4.8, 0.18, 0.22);
    airframe.color(PAL.CANVAS).box(0.2, 2.4, s * 2.2, 1.8, 0.14, 3.0);
  }
  const tail = new PartBuilder();
  tail.color(PAL.WOOD_LIGHT).box(-2.8, 0.3, 0, 6.0, 0.78, 0.78, 0.65);
  tail.color(PAL.CRIMSON).box(-5.5, 0.65, 0, 1.4, 1.85, 0.18, 0.65);

  const rotorMain = buildBambooRotor(5.6, 4, PAL.BAMBOO);
  const rotorTail = new PartBuilder();
  rotorTail.color(PAL.WOOD).cbox(0, 0, 0.08, 0.22, 1.6, 0.06);
  rotorTail.color(PAL.WOOD).cbox(0, 0, 0.08, 1.6, 0.22, 0.06);

  return [
    { name: 'airframe', pivot: [0, 0.01, 0], build: airframe },
    { name: 'tail_section', pivot: [-2.42, 1.28, 0], build: tail },
    { name: 'rotor_main', pivot: [0.17, 3.74, 0], build: rotorMain },
    { name: 'rotor_tail', pivot: [-8.29, 3.4, 0.41], build: rotorTail },
  ];
}

function buildAirlift() {
  // Giant Twin-Rotor Mohist Troop-Airlift Lou-Chuan Ship (急递飞援)
  const airframe = new PartBuilder();
  airframe.color(PAL.WOOD).box(-0.5, 0.7, 0, 13.5, 2.8, 3.4, 0.86);
  airframe.color(PAL.CANVAS).box(-0.5, 3.45, 0, 11.8, 0.9, 2.9, 0.84);
  airframe.color(PAL.CRIMSON).box(-0.5, 2.25, 0, 13.7, 0.45, 3.48);
  airframe.color(PAL.GOLD).box(6.6, 1.1, 0, 2.1, 1.5, 2.2, 0.45);

  const pylonBack = new PartBuilder();
  pylonBack.color(PAL.WOOD_DARK).box(0, 3.4, 0, 2.2, 2.4, 1.6, 0.72);
  const pylonFront = new PartBuilder();
  pylonFront.color(PAL.WOOD_DARK).box(0, 3.4, 0, 2.0, 1.8, 1.5, 0.72);

  const parts = [
    { name: 'airframe', pivot: [0, 0, 0], build: airframe },
    { name: 'pylon', pivot: [-5.93, 0, 0], build: pylonBack },
    { name: 'pylon_1', pivot: [4.76, 0, 0], build: pylonFront },
    { name: 'rotor_2', pivot: [-5.93, 5.78, 0], build: buildBambooRotor(5.2, 4, PAL.BAMBOO) },
    { name: 'rotor_1', pivot: [4.76, 5.12, 0], build: buildBambooRotor(5.2, 4, PAL.BAMBOO) },
  ];
  for (const [wName, wPivot] of [
    ['wheel_1', [-5.04, 0.39, 1.07]],
    ['wheel_2', [-5.04, 0.39, -1.07]],
    ['wheel_3', [4.64, 0.39, 1.07]],
    ['wheel_4', [4.64, 0.39, -1.07]],
  ]) {
    parts.push({ name: wName, pivot: wPivot, build: new PartBuilder().spokedWheel(0.45, 0.24, 6) });
  }
  return parts;
}

// ============================================================================
// 7. MOHIST LOGISTICS AUTOMATA (rover = 木牛流马, medic = 机关药傀)
// ============================================================================
function buildRover() {
  // Wooden Ox & Gliding Horse (木牛流马)
  const b = new PartBuilder();
  b.color(PAL.WOOD).box(0, 0.55, 0, 2.85, 0.85, 1.38, 0.92);
  // Carved wooden ox head + bronze horns at +X
  b.color(PAL.WOOD_DARK).box(1.58, 0.85, 0, 0.65, 0.65, 0.75, 0.78);
  for (const s of [-1, 1]) {
    b.color(PAL.GOLD).cylX(1.68, 1.48, s * 0.36, 0.08, 0.42, 6, 0.02);
    b.color(PAL.LAMP).cbox(1.92, 1.24, s * 0.22, 0.08, 0.09, 0.09);
  }
  // Stacked golden grain sacks on its wooden back
  b.color(PAL.HEMP).box(-0.2, 1.38, 0, 2.15, 0.52, 1.22, 0.84);
  b.color(PAL.CRIMSON).box(-0.2, 1.56, 0, 0.25, 0.38, 1.32);

  const parts = [{ name: 'airframe', pivot: [0, 0, 0], build: b }];
  for (const [wName, wPivot] of [
    ['wheel_1', [-1.18, 0.46, 0.88]],
    ['wheel_2', [-1.18, 0.46, -0.88]],
    ['wheel_3', [0.0, 0.46, 0.88]],
    ['wheel_4', [0.0, 0.46, -0.88]],
    ['wheel_5', [1.18, 0.46, 0.88]],
    ['wheel_6', [1.18, 0.46, -0.88]],
  ]) {
    parts.push({ name: wName, pivot: wPivot, build: new PartBuilder().spokedWheel(0.46, 0.2, 6) });
  }
  return parts;
}

function buildMedic() {
  // Mohist Clockwork Medic Automaton (机关药傀)
  const b = new PartBuilder();
  b.color(PAL.WOOD_DARK).box(0, 0.35, 0, 1.95, 0.52, 1.05);
  b.color(PAL.WHITE_CLOTH).box(0.05, 0.85, 0, 1.35, 0.68, 0.92, 0.9);
  b.color(PAL.CRIMSON).box(0.05, 1.12, 0, 1.4, 0.16, 0.96);
  b.color(PAL.BRONZE).cyl(-0.35, 1.45, 0, 0.24, 0.32, 8); // herbal gourd

  const trackL = new PartBuilder().color(PAL.IRON_DARK).cbox(0, 0, 0, 2.05, 0.56, 0.32);
  const trackR = new PartBuilder().color(PAL.IRON_DARK).cbox(0, 0, 0, 2.05, 0.56, 0.32);

  const gimbal = new PartBuilder();
  gimbal.color(PAL.BRONZE).cyl(0, -0.1, 0, 0.22, 0.34, 8);
  gimbal.color(PAL.LAMP).cbox(0.16, 0.12, 0, 0.18, 0.18, 0.24);

  const armL = new PartBuilder();
  armL.color(PAL.BRONZE).cylX(0, 0, 0, 0.08, 0.72, 6);
  armL.color(PAL.JADE).cbox(0.72, 0, 0, 0.22, 0.22, 0.22); // herb pouch

  const armR = new PartBuilder();
  armR.color(PAL.BRONZE).cylX(0, 0, 0, 0.08, 0.72, 6);
  armR.color(PAL.GOLD).cbox(0.72, 0, 0, 0.22, 0.22, 0.22);

  return [
    { name: 'airframe', pivot: [0, 0.01, 0], build: b },
    { name: 'track_L', pivot: [-0.1, 0.31, 0.6], build: trackL },
    { name: 'track_R', pivot: [-0.1, 0.31, -0.6], build: trackR },
    { name: 'gimbal', pivot: [0.64, 1.58, 0], build: gimbal },
    { name: 'armLeft', pivot: [0.44, 1.18, 0.32], build: armL },
    { name: 'armRight', pivot: [0.44, 1.18, -0.32], build: armR },
  ];
}

// ============================================================================
// GENERATE ALL 25 CHUH-HAN GLBS
// ============================================================================
const GENERATORS = {
  'east-rifle': () => buildSoldier('east', 'rifle'),
  'east-powered': () => buildSoldier('east', 'powered'),
  'east-suit': () => buildSoldier('east', 'suit'),
  'west-rifle': () => buildSoldier('west', 'rifle'),
  'west-powered': () => buildSoldier('west', 'powered'),
  'west-suit': () => buildSoldier('west', 'suit'),
  'east-tank': () => buildTank('east'),
  'west-tank': () => buildTank('west'),
  'east-ciws': () => buildCIWS('east'),
  'west-ciws': () => buildCIWS('west'),
  'truck-logistics': () => buildWagon('logistics'),
  'truck-weapons': () => buildWagon('weapons'),
  'truck-protection': () => buildWagon('protection'),
  'truck-firepower': () => buildWagon('firepower'),
  'mortar': buildMortar,
  'howitzer': buildHowitzer,
  'himars': buildHimars,
  'swarm-carrier': buildSwarmCarrier,
  'drone': buildDrone,
  'swarm': buildSwarm,
  'gunship': buildGunship,
  'jet': buildJet,
  'medevac': buildMedevac,
  'airlift': buildAirlift,
  'rover': buildRover,
  'medic': buildMedic,
};

fs.mkdirSync(OUT_DIR, { recursive: true });
let totalTris = 0;
for (const [id, gen] of Object.entries(GENERATORS)) {
  const parts = gen();
  const tris = parts.reduce((sum, p) => sum + p.build.idx.length / 3, 0);
  totalTris += tris;
  const outPath = path.join(OUT_DIR, id + '.glb');
  writeGLB(outPath, id, parts);
  console.log(`[forge-chuhan] ${id.padEnd(18)} parts=${String(parts.length).padStart(2)} tris=${String(tris).padStart(5)} -> ${path.basename(outPath)}`);
}
console.log(`[forge-chuhan] Generated ${Object.keys(GENERATORS).length} Chu-Han GLBs (${totalTris} total tris).`);
