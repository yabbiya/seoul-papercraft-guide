// js/pieces.js — 서울 디오라마 5개가 함께 쓰는 종이 조각들
// 모든 함수는 [외곽선, 인쇄 함수] 쌍을 돌려준다(스킬의 printCard 규약). 단위는 월드 단위, y는 위, 바닥선 y = 0.
// 인쇄는 "겹친 종이 콜라주": 바탕 → 구조(줄기·벽·기둥) → 대비되는 큰 무늬 순서로 P.layer를 쌓고, 레이어마다
// 짧은 그림자와 빛 쪽 하이라이트가 자동으로 붙는다. 검정 대신 짙은 갈색 잉크, 흰색 대신 크림색을 쓴다.
import * as P2 from '../papercraft/lib/paperkit-2d.js';

const D = P2.draw2, { shade, mix, fillLeaf, fillLimb } = P2;
export const INK = '#3e2a1c';
const clipPoly = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.clip(); };
const between = (r, a, b) => a + r() * (b - a);
const pick = (r, a) => a[Math.floor(r() * a.length)];
const insideEll = (r, cx, cy, rx, ry) => { const a = r() * Math.PI * 2, d = Math.sqrt(r()); return [cx + Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d]; };
const finish = (P, a = 0.3) => { P.marks('dot', { color: '#2a1608', alpha: 0.1, size: 0.02, density: 0.35 }); P.innerShade('#3a2010', { alpha: a, blurPx: 8 }); };

// ---------------------------------------------------------------------------------------------------------------
// 나무: 둥근 수관(단풍·은행·감나무·가로수), 늘어진 버드나무, 소나무
// ---------------------------------------------------------------------------------------------------------------
/** 둥근 수관 나무. leaf: 바탕 잎색, accents: 대비색 잎/열매(톤온톤 금지), fruit: 열매 색(감나무) */
export function tree(r, { h = 7, w = h * 0.74, leaf, trunk = '#6e4630', accents = [], fruit = null, leaves = 22, crownY = 0.6, crownRy = 0.37, slim = 1, droop = false } = {}) {
  const cy = h * crownY, rx = w / 2 * 0.74 * slim, ry = h * crownRy * 0.82;
  const lobes = Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2 + r() * 0.5; return [Math.cos(a) * rx * 0.78, Math.sin(a) * ry * 0.74, rx * between(r, 0.34, 0.46), ry * between(r, 0.34, 0.46)]; });
  const tw = Math.max(0.32, w * 0.085);
  const cut = (g) => {
    D.rect(g, -tw / 2, 0, tw, cy);
    D.ell(g, 0, cy, rx, ry);
    for (const [dx, dy, ax, ay] of lobes) D.ell(g, dx, cy + dy, ax, ay);
    if (droop) for (let i = -3; i <= 3; i++) D.rect(g, i * rx * 0.3 - 0.12, cy - ry * 1.05, 0.24, ry * 0.9, 0.12);
  };
  const pts = P2.fromDrawing(cut, { w: w + 0.4, h: h + 0.2, res: 36, name: 'tree' });
  const dark = shade(leaf, -0.2), light = shade(leaf, 0.16);
  const paint = (P) => {
    P.fill(leaf);
    P.layer((g) => { D.rect(g, -tw / 2, 0, tw, cy); fillLimb(g, 0, cy * 0.75, -rx * 0.2, cy * 0.95, -rx * 0.55, cy + ry * 0.2, tw * 0.6, tw * 0.25); fillLimb(g, 0, cy * 0.8, rx * 0.25, cy, rx * 0.5, cy + ry * 0.35, tw * 0.55, tw * 0.22); }, trunk, { depth: 0.8 });
    P.layer((g) => { for (const [dx, dy, ax, ay] of lobes) if (dy < ry * 0.2) D.ell(g, dx + rx * 0.04, cy + dy - ry * 0.05, ax, ay); if (droop) for (let i = -3; i <= 3; i++) D.rect(g, i * rx * 0.3 - 0.12, cy - ry * 1.05, 0.24, ry * 0.9, 0.12); }, dark);
    P.layer((g) => { D.ell(g, -rx * 0.06, cy + ry * 0.1, rx * 0.78, ry * 0.74); for (const [dx, dy, ax, ay] of lobes) if (dy > -ry * 0.1) D.ell(g, dx * 0.92, cy + dy * 0.92, ax * 0.85, ay * 0.85); }, leaf);
    const L = Math.max(rx, ry) / 3.4;
    P.layer((g) => { for (let i = 0; i < leaves; i++) { const [x, y] = insideEll(r, -rx * 0.1, cy + ry * 0.15, rx * 0.85, ry * 0.8); fillLeaf(g, x, y, L * between(r, 0.8, 1.15), droop ? -Math.PI / 2 + (r() - 0.5) * 0.4 : r() * 6.28, droop ? 0.2 : 0.32); } }, light);
    accents.forEach((a, k) => P.layer((g) => { for (let i = 0; i < 7 - k * 2; i++) { const [x, y] = insideEll(r, 0, cy, rx * 0.85, ry * 0.8); fillLeaf(g, x, y, L * 0.9, r() * 6.28, 0.34); } }, a));
    if (fruit) P.layer((g) => { for (let i = 0; i < 11; i++) { const [x, y] = insideEll(r, 0, cy, rx * 0.8, ry * 0.75); D.ell(g, x, y, L * 0.32, L * 0.3); } }, fruit, { depth: 0.6 });
    finish(P, 0.32);
  };
  return [pts, paint];
}

/** 소나무(적송): 굽은 붉은 줄기 + 납작한 잎 덩어리 3-4단 */
export function pine(r, { h = 7.5, leaf = '#5d7647', trunk = '#9a5a3c' } = {}) {
  const w = h * 0.78, lean = between(r, -0.18, 0.18) * w;
  const pads = [[lean * 0.6, h * 0.86, w * 0.3, h * 0.085], [lean * 0.2 - w * 0.2, h * 0.68, w * 0.27, h * 0.08], [lean * 0.5 + w * 0.2, h * 0.58, w * 0.25, h * 0.075], [lean * 0.1 - w * 0.06, h * 0.47, w * 0.2, h * 0.07]];
  const limbs = (g) => {
    fillLimb(g, 0, 0, lean * 0.2, h * 0.4, lean * 0.6, h * 0.86, w * 0.1, w * 0.05);
    fillLimb(g, lean * 0.25, h * 0.45, lean * 0.1 - w * 0.1, h * 0.6, pads[1][0], pads[1][1], w * 0.05, w * 0.03);
    fillLimb(g, lean * 0.35, h * 0.5, lean * 0.4 + w * 0.1, h * 0.52, pads[2][0], pads[2][1], w * 0.05, w * 0.03);
  };
  const cut = (g) => { limbs(g); for (const [x, y, a, b] of pads) { D.ell(g, x, y, a, b); D.ell(g, x - a * 0.4, y + b * 0.5, a * 0.6, b * 0.9); D.ell(g, x + a * 0.4, y + b * 0.4, a * 0.55, b * 0.9); } };
  const pts = P2.fromDrawing(cut, { w: w + 1, h: h + 0.6, res: 36, name: 'pine' });
  const paint = (P) => {
    P.fill(leaf);
    P.layer(limbs, trunk, { depth: 0.8 });
    P.layer((g) => { g.lineWidth = 0.05; g.strokeStyle = shade(trunk, -0.35); for (let i = 0; i < 9; i++) { const y = h * (0.05 + i * 0.07); g.beginPath(); g.moveTo(lean * 0.2 * y / h - 0.15, y); g.lineTo(lean * 0.2 * y / h + 0.12, y + 0.08); g.stroke(); } }, shade(trunk, -0.35), { shadow: 0, lip: 0.3 });
    P.layer((g) => { for (const [x, y, a, b] of pads) D.ell(g, x + a * 0.05, y - b * 0.15, a, b * 0.95); }, shade(leaf, -0.2));
    P.layer((g) => { for (const [x, y, a, b] of pads) { D.ell(g, x - a * 0.1, y + b * 0.25, a * 0.78, b * 0.7); D.ell(g, x - a * 0.45, y + b * 0.55, a * 0.45, b * 0.6); } }, leaf);
    P.layer((g) => { for (const [x, y, a, b] of pads) for (let i = 0; i < 6; i++) fillLeaf(g, x + (r() - 0.5) * a * 1.4, y + b * 0.3, a * 0.32, Math.PI / 2 + (r() - 0.5) * 1.6, 0.18); }, shade(leaf, 0.2));
    P.layer((g) => { for (const [x, y, a] of pads) { D.ell(g, x + a * 0.5, y - 0.05, 0.13, 0.1); D.ell(g, x - a * 0.6, y + 0.05, 0.12, 0.1); } }, '#b58a4c', { depth: 0.5 });
    finish(P, 0.3);
  };
  return [pts, paint];
}

// ---------------------------------------------------------------------------------------------------------------
// 낮은 것들: 덤불, 억새·갈대, 바위
// ---------------------------------------------------------------------------------------------------------------
export function bush(r, { w = 3.2, h = w * 0.45, leaf = '#6f8a4f', accent = '#c9553a', flower = null } = {}) {
  const pts = P2.roughen(P2.shape.mound(r, { w, h, lobes: 7, depth: 0.2 }), r);
  const paint = (P) => {
    P.fill(leaf);
    P.layer((g) => { g.beginPath(); for (let i = 0; i < 7; i++) { const x = -w / 2 + w * (i + 0.5) / 7; g.moveTo(x + w * 0.1, h * 0.25); g.ellipse(x, h * 0.25, w * 0.1, h * 0.28, 0, 0, Math.PI * 2); } g.fill(); D.rect(g, -w / 2, 0, w, h * 0.22); }, shade(leaf, -0.18));
    P.layer((g) => { for (let i = 0; i < 16; i++) fillLeaf(g, between(r, -w * 0.42, w * 0.42), between(r, h * 0.3, h * 0.85), h * 0.28, r() * 6.28, 0.34); }, shade(leaf, 0.16));
    P.layer((g) => { for (let i = 0; i < 6; i++) D.ell(g, between(r, -w * 0.38, w * 0.38), between(r, h * 0.35, h * 0.8), h * 0.08, h * 0.08); }, flower || accent, { depth: 0.5 });
    finish(P, 0.3);
  };
  return [pts, paint];
}

/** 억새 덤불: 바깥으로 휘어지는 줄기 + 끝이 처진 이삭(곧게 선 이삭은 촛불처럼 보여서 기울였다) */
export function grass(r, { w = 2.2, h = 2.6, stem = '#a99a62', plume = '#e9dcb4', tip = '#c98a54' } = {}) {
  const n = 12, blades = Array.from({ length: n }, (_, i) => { const u = i / (n - 1) - 0.5, x = u * w * 0.7; return { x, top: [x + u * w * 0.9 + (r() - 0.5) * 0.3, h * between(r, 0.72, 1)], lean: u * 1.6 + (r() - 0.5) * 0.4 }; });
  const plumeAt = (b) => [b.top[0], b.top[1], Math.PI / 2 - b.lean * 0.9 - Math.sign(b.lean || 1) * 0.35];   // 줄기 끝에서 바로 시작해야 한 장으로 잘린다
  const leaves = (g) => { for (const b of blades.filter((_, i) => i % 2 === 0)) fillLeaf(g, b.x * 0.4, 0.1, h * 0.55, Math.PI / 2 - b.lean * 0.7, 0.12); };
  const cut = (g) => { D.ell(g, 0, 0.42, w * 0.42, 0.42); leaves(g); for (const b of blades) { fillLimb(g, b.x * 0.4, 0, b.x * 0.9, b.top[1] * 0.55, b.top[0], b.top[1], 0.12, 0.06); const [px, py, a] = plumeAt(b); fillLeaf(g, px, py, h * 0.32, a, 0.32); } };
  const pts = P2.fromDrawing(cut, { w: 2 * (0.85 * w + 0.4 * h) + 0.8, h: h * 1.4 + 0.5, res: 50, name: 'grass' });
  const paint = (P) => {
    P.fill(stem);
    P.layer((g) => { D.ell(g, 0, 0.42, w * 0.42, 0.42); leaves(g); }, '#7d8250');
    P.layer((g) => { for (const b of blades) fillLimb(g, b.x * 0.4, 0, b.x * 0.9, b.top[1] * 0.55, b.top[0], b.top[1], 0.1, 0.05); }, stem);
    P.layer((g) => { for (const b of blades) { const [px, py, a] = plumeAt(b); fillLeaf(g, px, py, h * 0.3, a, 0.3); } }, plume);
    P.layer((g) => { for (const b of blades.filter((_, i) => i % 3 === 1)) { const [px, py, a] = plumeAt(b); fillLeaf(g, px, py, h * 0.2, a, 0.26); } }, tip, { depth: 0.5 });
    finish(P, 0.25);
  };
  return [pts, paint];
}

/** 버드나무: 작은 둥근 수관에서 길게 늘어진 가지 다발(늘어진 실루엣이 버드나무를 읽히게 한다) */
export function willow(r, { h = 7.6, leaf = '#a3ac5a', trunk = '#6e5236', accent = '#d9b44a' } = {}) {
  const w = h * 0.72, cy = h * 0.72, rx = w * 0.3, ry = h * 0.21;
  const strands = Array.from({ length: 13 }, (_, i) => { const u = i / 12 - 0.5, x = u * rx * 1.9; return [x, cy - ry * (0.1 + 0.4 * Math.abs(u)) + (r() - 0.5) * 0.2, h * between(r, 0.3, 0.55) * (1 - Math.abs(u) * 0.5)]; });
  const hang = (g, wd = 0.26) => { for (const [x, y, L] of strands) { g.beginPath(); g.moveTo(x - wd / 2, y); g.quadraticCurveTo(x - wd * 0.4 + 0.12, y - L * 0.6, x + 0.08, y - L); g.quadraticCurveTo(x + wd * 0.4 + 0.12, y - L * 0.6, x + wd / 2, y); g.closePath(); g.fill(); } };
  const cut = (g) => { fillLimb(g, 0, 0, -0.3, cy * 0.5, 0, cy, 0.5, 0.3); D.ell(g, 0, cy, rx, ry); D.ell(g, 0, cy + ry * 0.55, rx * 0.7, ry * 0.6); D.ell(g, -rx * 0.55, cy - 0.1, rx * 0.6, ry * 0.8); D.ell(g, rx * 0.55, cy - 0.1, rx * 0.6, ry * 0.8); hang(g); };
  const pts = P2.fromDrawing(cut, { w: w + 0.8, h: h + 0.3, res: 40, name: 'willow' });
  const paint = (P) => {
    P.fill(leaf);
    P.layer((g) => { fillLimb(g, 0, 0, -0.3, cy * 0.5, 0, cy, 0.5, 0.3); fillLimb(g, -0.1, cy * 0.7, -rx * 0.5, cy * 0.85, -rx * 0.8, cy - 0.1, 0.2, 0.1); fillLimb(g, 0.05, cy * 0.75, rx * 0.4, cy * 0.9, rx * 0.8, cy - 0.1, 0.2, 0.1); }, trunk, { depth: 0.8 });
    P.layer((g) => hang(g, 0.26), shade(leaf, -0.18));
    P.layer((g) => { D.ell(g, 0, cy + 0.1, rx * 0.92, ry * 0.9); D.ell(g, 0, cy + ry * 0.55, rx * 0.62, ry * 0.52); }, leaf);
    P.layer((g) => { for (const [x, y, L] of strands) for (let k = 1; k < 5; k++) fillLeaf(g, x + 0.08, y - L * k / 5, 0.32, -Math.PI / 2 + (k % 2 ? 0.5 : -0.5), 0.3); }, shade(leaf, 0.18), { depth: 0.5 });
    P.layer((g) => { for (let i = 0; i < 6; i++) { const [x, y, L] = strands[Math.floor(r() * strands.length)]; fillLeaf(g, x + 0.08, y - L * between(r, 0.3, 0.9), 0.3, -Math.PI / 2 + 0.5, 0.3); } }, accent, { depth: 0.5 });
    finish(P, 0.28);
  };
  return [pts, paint];
}

export function rock(r, { w = 2.4, h = w * 0.5, stone = '#a9a294', moss = null } = {}) {
  const pts = P2.roughen(P2.shape.mound(r, { w, h, lobes: 3 + Math.floor(r() * 2), depth: 0.1 }), r, { amp: w * 0.02 });
  const paint = (P) => {
    P.gradient(shade(stone, 0.12), shade(stone, -0.12), 0.5);
    P.layer((g) => { g.beginPath(); g.ellipse(w * 0.15, h * 0.35, w * 0.3, h * 0.32, 0.3, 0, 7); g.fill(); }, shade(stone, -0.16));
    P.layer((g) => { g.beginPath(); g.ellipse(-w * 0.18, h * 0.55, w * 0.22, h * 0.2, -0.2, 0, 7); g.fill(); }, shade(stone, 0.14), { depth: 0.6 });
    if (moss) P.layer((g) => { for (let i = 0; i < 5; i++) D.ell(g, between(r, -w * 0.35, w * 0.35), between(r, h * 0.55, h * 0.85), w * 0.07, h * 0.08); }, moss, { depth: 0.5 });
    P.marks('dab', { color: shade(stone, -0.35), alpha: 0.35, size: 0.12, density: 0.5 });
    finish(P, 0.32);
  };
  return [pts, paint];
}

// ---------------------------------------------------------------------------------------------------------------
// 사람(축척 인물): 평상복, 한복, 수문장
// ---------------------------------------------------------------------------------------------------------------
/** kind: 'casual' | 'hanbok' | 'guard'. 머리가 큰 장난감 비율, 얼굴(눈·입)은 인쇄 디테일 */
export function person(r, { kind = 'casual', coat = '#3f6f8a', pants = '#4a3b30', skin = '#efd3b0', hair = '#3a2618', skirt = '#c25a6a', accent = '#e2b04a', hat = null, carry = null, h = 2.3 } = {}) {
  const s = h / 2.3;
  const draw = (g, ink) => {
    const R = (x, y, w, hh, rr = 0) => D.rect(g, x * s, y * s, w * s, hh * s, rr * s), E = (x, y, a, b) => D.ell(g, x * s, y * s, a * s, b * s), Pl = (pp) => D.poly(g, pp.map(([x, y]) => [x * s, y * s]));
    if (kind === 'hanbok') {
      g.fillStyle = ink(skirt); Pl([[-0.5, 0], [0.5, 0], [0.26, 1.2], [-0.26, 1.2]]);                 // 치마
      g.fillStyle = ink(shade(skirt, -0.2), 'print'); for (const x of [-0.25, 0, 0.25]) R(x - 0.015, 0.05, 0.03, 1.0);
      g.fillStyle = ink(coat); R(-0.3, 1.08, 0.6, 0.5, 0.14);                                            // 저고리
      g.fillStyle = ink(accent); Pl([[0.02, 1.32], [0.12, 1.32], [0.2, 0.92], [0.1, 0.9]]);             // 고름
      g.fillStyle = ink(coat); R(0.22, 1.1, 0.18, 0.45, 0.08);
      g.fillStyle = ink(skin); E(0.31, 1.06, 0.08, 0.07);
    } else {
      g.fillStyle = ink(pants); R(-0.22, 0, 0.18, 0.86, 0.06); R(0.04, 0, 0.18, 0.86, 0.06);
      g.fillStyle = ink(shade(pants, -0.35)); R(-0.25, 0, 0.24, 0.12, 0.05); R(0.02, 0, 0.24, 0.12, 0.05);
      g.fillStyle = ink(coat); R(-0.34, 0.74, 0.68, kind === 'guard' ? 0.9 : 0.86, 0.18);
      if (kind === 'guard') { g.fillStyle = ink(accent); R(-0.34, 1.0, 0.68, 0.1); g.fillStyle = ink(shade(coat, -0.25), 'print'); R(-0.03, 0.76, 0.06, 0.8); }
      else { g.fillStyle = ink(shade(coat, -0.25), 'print'); R(-0.02, 0.8, 0.04, 0.7); R(-0.28, 0.95, 0.16, 0.03); }
      g.fillStyle = ink(coat); R(0.26, 1.0, 0.18, 0.52, 0.08);
      g.fillStyle = ink(skin); E(0.35, 0.98, 0.08, 0.07);
    }
    if (carry === 'cup') { g.fillStyle = ink('#efe3c8'); R(0.28, 0.9, 0.16, 0.2, 0.03); g.fillStyle = ink('#8a5a34', 'print'); R(0.28, 0.98, 0.16, 0.05); }
    if (carry === 'bag') { g.fillStyle = ink(accent); R(-0.52, 0.72, 0.26, 0.32, 0.06); }
    if (carry === 'flag') { g.fillStyle = ink('#7a5030'); R(0.33, 0.9, 0.06, 1.6); g.fillStyle = ink('#e2b04a'); Pl([[0.39, 2.45], [0.95, 2.25], [0.39, 2.0]]); g.fillStyle = ink('#b5452f', 'print'); Pl([[0.39, 2.38], [0.72, 2.25], [0.39, 2.1]]); }
    g.fillStyle = ink(skin); E(0, 1.86, 0.33, 0.35);                                                      // 머리
    g.fillStyle = ink(hair);
    if (kind === 'hanbok') { R(-0.3, 1.94, 0.6, 0.24, 0.12); E(0, 2.24, 0.15, 0.13); }
    else R(-0.31, 1.96, 0.62, 0.22, 0.11);
    if (kind === 'guard') { g.fillStyle = ink('#3a2a22'); R(-0.42, 2.12, 0.84, 0.08, 0.03); R(-0.22, 2.16, 0.44, 0.28, 0.06); g.fillStyle = ink(accent, 'print'); D.ell(g, 0, 2.3 * s, 0.05 * s, 0.05 * s); }
    else if (hat) { g.fillStyle = ink(hat); R(-0.34, 2.06, 0.68, 0.2, 0.1); g.fillStyle = ink(shade(hat, 0.25)); E(0, 2.3, 0.1, 0.09); }
    g.fillStyle = ink('#2a1608', 'print'); E(-0.11, 1.84, 0.035, 0.045); E(0.11, 1.84, 0.035, 0.045);
    g.fillStyle = ink('#c47a5a', 'print'); E(-0.19, 1.74, 0.05, 0.03); E(0.19, 1.74, 0.05, 0.03);
    g.fillStyle = ink('#8a3a22', 'print'); R(-0.06, 1.68, 0.12, 0.025, 0.012);
  };
  return P2.drawnPiece(draw, { w: (carry === 'flag' ? 2.1 : 1.4) * s, h: (carry === 'flag' ? 2.6 : 2.5) * s, res: 60, name: 'person' });
}

// ---------------------------------------------------------------------------------------------------------------
// 한옥: 기단 + 벽(문살) + 처마 끝이 들린 기와지붕(1층 또는 2층 지붕)
// ---------------------------------------------------------------------------------------------------------------
function roofPts({ e, R, H, rw = R * 0.5, lift = H * 0.3, n = 22 }) {
  const pts = [], q = (x0, y0, cx, cy, x1, y1, t) => { const m = 1 - t; return [m * m * x0 + 2 * m * t * cx + t * t * x1, m * m * y0 + 2 * m * t * cy + t * t * y1]; };
  for (let i = 0; i <= n; i++) { const x = -R + 2 * R * i / n; pts.push([x, e + lift * Math.pow(Math.abs(x) / R, 2.6)]); }
  pts.push([R + 0.05, e + lift + 0.22]);
  for (let i = 1; i <= n; i++) pts.push(q(R, e + lift + 0.12, R * 0.62, e + H * 0.4, rw, e + H, i / n));
  pts.push([rw + 0.18, e + H + 0.32], [rw, e + H + 0.24], [-rw, e + H + 0.24], [-rw - 0.18, e + H + 0.32]);
  for (let i = n; i >= 1; i--) { const [x, y] = q(R, e + lift + 0.12, R * 0.62, e + H * 0.4, rw, e + H, i / n); pts.push([-x, y]); }
  pts.push([-R - 0.05, e + lift + 0.22]);
  return pts;
}
/** c: { base, plaster, column, paper, lattice, roof, ridge, dancheong, dan2 } — 궁궐은 dancheong(단청) 띠를 준다 */
export function hanok(r, { W = 8, baseH = 0.55, wallH = 2.3, roofH = 2.1, tiers = 1, bays = 3, c } = {}) {
  const bw = W * 0.82, ww = W * 0.68, R = W * 0.5, rw1 = R * 0.52;
  const e1 = baseH + wallH - 0.1, lift = roofH * 0.3;
  const roof1 = roofPts({ e: e1, R, H: roofH, rw: rw1, lift });
  let wall2 = null, roof2 = null, e2 = 0, R2 = 0, rw2 = 0;
  if (tiers === 2) { const wh2 = wallH * 0.55; wall2 = [-ww * 0.34, e1 + roofH * 0.5, ww * 0.68, wh2 + roofH * 0.2]; e2 = e1 + roofH * 0.5 + wh2; R2 = R * 0.74; rw2 = R2 * 0.42; roof2 = roofPts({ e: e2, R: R2, H: roofH * 0.95, rw: rw2, lift: roofH * 0.28 }); }
  const top = Math.max(...(roof2 || roof1).map((p) => p[1]));
  const cut = (g) => { D.rect(g, -bw / 2, 0, bw, baseH); D.rect(g, -ww / 2, baseH - 0.05, ww, wallH + 0.1); D.poly(g, roof1); if (wall2) { D.rect(g, ...wall2); D.poly(g, roof2); } };
  const pts = P2.fromDrawing(cut, { w: 2 * R + 0.5, h: top + 0.2, res: Math.min(36, 900 / W), name: 'hanok' });
  const eaveY = (x, e, RR, lf) => e + lf * Math.pow(Math.min(1, Math.abs(x) / RR), 2.6);
  const roofLayers = (P, poly, e, RR, H, rw, lf) => {
    P.layer((g) => D.poly(g, poly), c.roof);
    P.layer((g) => { g.save(); clipPoly(g, poly); g.lineWidth = 0.1; for (let x = -RR; x <= RR; x += 0.36) { g.beginPath(); g.moveTo(x, e - 0.3); g.lineTo(x * (rw / RR) * 1.1, e + H + 0.4); g.stroke(); } g.restore(); }, shade(c.roof, -0.24), { shadow: 0.3, lip: 0.7, depth: 0.5 });
    P.layer((g) => { for (let x = -RR + 0.2; x <= RR - 0.15; x += 0.34) D.ell(g, x, eaveY(x, e, RR, lf) + 0.1, 0.12, 0.12); }, shade(c.roof, 0.2), { depth: 0.4 });
    P.layer((g) => { D.rect(g, -rw - 0.1, e + H - 0.04, 2 * rw + 0.2, 0.3, 0.05); }, c.ridge, { depth: 0.6 });
  };
  const paint = (P) => {
    P.fill(c.plaster);
    P.layer((g) => D.rect(g, -bw / 2, 0, bw, baseH), c.base, { depth: 0.8 });
    P.layer((g) => { g.lineWidth = 0.05; for (let x = -bw / 2 + 0.5; x < bw / 2; x += 0.9) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, baseH); g.stroke(); } g.beginPath(); g.moveTo(-bw / 2, baseH * 0.5); g.lineTo(bw / 2, baseH * 0.5); g.stroke(); }, shade(c.base, -0.3), { shadow: 0, lip: 0.4 });
    const bwid = ww / bays;
    P.layer((g) => { for (let i = 0; i < bays; i++) D.rect(g, -ww / 2 + i * bwid + 0.3, baseH + 0.2, bwid - 0.6, wallH - 0.75); }, c.paper);
    P.layer((g) => { g.lineWidth = 0.07; for (let i = 0; i < bays; i++) { const x0 = -ww / 2 + i * bwid + 0.3, x1 = x0 + bwid - 0.6, y0 = baseH + 0.2, y1 = y0 + wallH - 0.75; for (let x = x0 + 0.3; x < x1 - 0.05; x += 0.32) { g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y1); g.stroke(); } for (let y = y0 + 0.3; y < y1 - 0.05; y += 0.32) { g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); } } }, c.lattice, { shadow: 0.5, lip: 0.3, depth: 0.4 });
    P.layer((g) => { for (let i = 0; i <= bays; i++) D.rect(g, -ww / 2 + i * bwid - 0.16, baseH, 0.32, wallH); D.rect(g, -ww / 2 - 0.1, baseH + wallH - 0.42, ww + 0.2, 0.32); }, c.column);
    if (c.dancheong) {
      P.layer((g) => D.rect(g, -ww / 2 - 0.3, e1 - 0.2, ww + 0.6, 0.42), c.dancheong, { depth: 0.6 });
      P.layer((g) => { for (let x = -ww / 2; x <= ww / 2; x += 0.55) { D.ell(g, x, e1 + 0.01, 0.13, 0.13); } }, c.dan2, { depth: 0.4 });
    }
    roofLayers(P, roof1, e1, R, roofH, rw1, lift);
    if (wall2) {
      P.layer((g) => D.rect(g, ...wall2), c.column);
      P.layer((g) => { const [x0, y0, w0, h0] = wall2; for (let x = x0 + 0.5; x < x0 + w0 - 0.4; x += 0.9) D.rect(g, x, y0 + h0 * 0.3, 0.55, h0 * 0.45); }, c.paper, { depth: 0.5 });
      if (c.dancheong) P.layer((g) => D.rect(g, -R2 * 0.75, e2 - 0.2, R2 * 1.5, 0.36), c.dancheong, { depth: 0.6 });
      roofLayers(P, roof2, e2, R2, roofH * 0.95, rw2, roofH * 0.28);
    }
    finish(P, 0.26);
  };
  return [pts, paint];
}

/** 궁궐 회랑(복도): 기단 + 붉은 기둥 줄 + 어두운 안쪽 + 낮은 기와 지붕 띠 */
export function corridor(r, { W = 10, h = 3, c } = {}) {
  const cut = (g) => { D.rect(g, -W / 2, 0, W, h * 0.72); D.poly(g, [[-W / 2 - 0.2, h * 0.62], [W / 2 + 0.2, h * 0.62], [W / 2 - 0.2, h], [-W / 2 + 0.2, h]]); };
  const pts = P2.fromDrawing(cut, { w: W + 0.6, h: h + 0.1, res: 30, name: 'corridor' });
  const paint = (P) => {
    P.fill(shade(c.column, -0.5));
    P.layer((g) => D.rect(g, -W / 2, 0, W, 0.4), c.base, { depth: 0.7 });
    P.layer((g) => { for (let x = -W / 2 + 0.2; x <= W / 2; x += 1.25) D.rect(g, x, 0.38, 0.28, h * 0.32); }, c.column);
    P.layer((g) => D.rect(g, -W / 2, h * 0.5, W, h * 0.16), c.dancheong, { depth: 0.6 });
    P.layer((g) => { for (let x = -W / 2 + 0.3; x <= W / 2; x += 0.6) D.ell(g, x, h * 0.58, 0.11, 0.1); }, c.dan2, { depth: 0.4 });
    P.layer((g) => D.poly(g, [[-W / 2 - 0.2, h * 0.64], [W / 2 + 0.2, h * 0.64], [W / 2 - 0.2, h], [-W / 2 + 0.2, h]]), c.roof);
    P.layer((g) => { g.lineWidth = 0.08; for (let x = -W / 2; x <= W / 2; x += 0.34) { g.beginPath(); g.moveTo(x, h * 0.64); g.lineTo(x * 0.97, h); g.stroke(); } }, shade(c.roof, -0.24), { shadow: 0.3, lip: 0.6, depth: 0.5 });
    P.layer((g) => D.rect(g, -W / 2 + 0.2, h - 0.2, W - 0.4, 0.2), c.ridge, { depth: 0.5 });
    finish(P, 0.25);
  };
  return [pts, paint];
}

/** 돌담(북촌): 흙 바탕에 둥근 돌 두 겹 + 기와 갓 */
export function stoneWall(r, { W = 5, h = 1.6, earth = '#d6c3a0', stone = '#a8a092', roof = '#5d6068', ridge = '#e6dfcf' } = {}) {
  const cut = (g) => { D.rect(g, -W / 2, 0, W, h); D.poly(g, [[-W / 2 - 0.25, h - 0.05], [W / 2 + 0.25, h - 0.05], [W / 2 + 0.05, h + 0.45], [-W / 2 - 0.05, h + 0.45]]); };
  const pts = P2.fromDrawing(cut, { w: W + 0.7, h: h + 0.6, res: 40, name: 'stoneWall' });
  const paint = (P) => {
    P.fill(earth);
    P.layer((g) => { for (let y = 0.15; y < h - 0.1; y += 0.34) for (let x = -W / 2 + 0.15 + ((y * 3) % 0.4); x < W / 2; x += 0.42) D.ell(g, x + (r() - 0.5) * 0.08, y, 0.19, 0.14); }, stone);
    P.layer((g) => { for (let i = 0; i < W * 1.6; i++) D.ell(g, between(r, -W / 2 + 0.2, W / 2 - 0.2), between(r, 0.15, h - 0.2), 0.16, 0.12); }, shade(stone, 0.14), { depth: 0.6 });
    P.layer((g) => D.poly(g, [[-W / 2 - 0.25, h - 0.05], [W / 2 + 0.25, h - 0.05], [W / 2 + 0.05, h + 0.45], [-W / 2 - 0.05, h + 0.45]]), roof);
    P.layer((g) => { for (let x = -W / 2 - 0.1; x <= W / 2 + 0.1; x += 0.3) D.ell(g, x, h + 0.02, 0.1, 0.1); }, shade(roof, 0.2), { depth: 0.4 });
    P.layer((g) => D.rect(g, -W / 2 + 0.05, h + 0.3, W - 0.1, 0.16), ridge, { depth: 0.4 });
    finish(P, 0.26);
  };
  return [pts, paint];
}

// ---------------------------------------------------------------------------------------------------------------
// 벽돌 건물(성수동): 붉은 벽돌 + 철제 창 + 차양 + 톱니 지붕/평지붕
// ---------------------------------------------------------------------------------------------------------------
export function brickHouse(r, { W = 7, h = 5.5, brick = '#a65538', trim = '#3d5552', glass = '#e8c88a', awning = ['#2f6b5e', '#efe3c8'], roof = 'saw', sign = '#d9a441' } = {}) {
  const teeth = 3, tw = W / teeth;
  const roofPoly = roof === 'saw' ? [[-W / 2, h], ...Array.from({ length: teeth }, (_, i) => [[-W / 2 + i * tw + tw * 0.72, h + 1.1], [-W / 2 + (i + 1) * tw, h]]).flat()] : [[-W / 2, h], [-W / 2, h + 0.4], [W / 2, h + 0.4], [W / 2, h]];
  const cut = (g) => { D.rect(g, -W / 2, 0, W, h + 0.02); D.poly(g, [...roofPoly, [W / 2, h - 0.2], [-W / 2, h - 0.2]]); D.poly(g, [[-W * 0.42, 1.9], [W * 0.42, 1.9], [W * 0.46, 1.35], [-W * 0.46, 1.35]]); };
  const pts = P2.fromDrawing(cut, { w: W * 1.0 + 0.8, h: h + 1.3, res: 34, name: 'brickHouse' });
  const paint = (P) => {
    P.fill(brick);
    P.marks('brick', { color: shade(brick, 0.28), alpha: 0.55, size: 0.045 });
    P.layer((g) => { for (let i = 0; i < 26; i++) D.rect(g, between(r, -W / 2, W / 2 - 0.4), between(r, 0.2, h - 0.3), 0.36, 0.14); }, shade(brick, -0.18), { depth: 0.4 });
    P.layer((g) => D.poly(g, [...roofPoly, [W / 2, h - 0.2], [-W / 2, h - 0.2]]), roof === 'saw' ? '#7d7f80' : shade(brick, -0.25), { depth: 0.7 });
    if (roof === 'saw') P.layer((g) => { for (let i = 0; i < teeth; i++) D.poly(g, [[-W / 2 + i * tw + tw * 0.72, h + 1.0], [-W / 2 + i * tw + tw * 0.72, h + 0.05], [-W / 2 + i * tw + tw * 0.92, h + 0.05]]); }, '#cfd7cf', { depth: 0.5 });
    // 위층 철제 창(밝은 실내)
    P.layer((g) => { for (let i = 0; i < 3; i++) D.rect(g, -W * 0.4 + i * W * 0.28, h * 0.5, W * 0.22, h * 0.32, 0.06); }, trim);
    P.layer((g) => { for (let i = 0; i < 3; i++) D.rect(g, -W * 0.4 + i * W * 0.28 + 0.1, h * 0.5 + 0.1, W * 0.22 - 0.2, h * 0.32 - 0.2); }, glass, { depth: 0.5 });
    P.layer((g) => { g.lineWidth = 0.06; for (let i = 0; i < 3; i++) { const x0 = -W * 0.4 + i * W * 0.28; for (let k = 1; k < 3; k++) { g.beginPath(); g.moveTo(x0 + W * 0.22 * k / 3, h * 0.5); g.lineTo(x0 + W * 0.22 * k / 3, h * 0.82); g.stroke(); } g.beginPath(); g.moveTo(x0, h * 0.66); g.lineTo(x0 + W * 0.22, h * 0.66); g.stroke(); } }, trim, { shadow: 0.4, lip: 0.3, depth: 0.3 });
    // 1층 큰 유리창과 문
    P.layer((g) => { D.rect(g, -W * 0.44, 0.08, W * 0.58, 1.3, 0.05); D.rect(g, W * 0.2, 0.08, W * 0.22, 1.5, 0.05); }, trim);
    P.layer((g) => { D.rect(g, -W * 0.42, 0.16, W * 0.54, 1.14); D.rect(g, W * 0.22, 0.12, W * 0.18, 1.36); }, mix(glass, '#d99a5a', 0.25), { depth: 0.5 });
    P.layer((g) => { for (let i = 0; i < 3; i++) D.ell(g, -W * 0.32 + i * W * 0.17, 0.34, 0.26, 0.2); }, '#7d8a52', { depth: 0.5 });   // 창가 화분
    // 줄무늬 차양
    const aw = [[-W * 0.42, 1.9], [W * 0.42, 1.9], [W * 0.46, 1.35], [-W * 0.46, 1.35]];
    P.layer((g) => D.poly(g, aw), awning[0]);
    P.layer((g) => { g.save(); clipPoly(g, aw); for (let x = -W * 0.46; x < W * 0.46; x += 0.7) D.rect(g, x, 1.3, 0.35, 0.7); g.restore(); }, awning[1], { depth: 0.4 });
    P.layer((g) => { for (let x = -W * 0.46 + 0.17; x < W * 0.46; x += 0.35) D.ell(g, x, 1.36, 0.17, 0.12); }, shade(awning[0], -0.1), { depth: 0.4 });
    // 글자 없는 간판: 커피잔 그림
    P.layer((g) => D.rect(g, -W * 0.18, h * 0.86, W * 0.36, h * 0.1, 0.08), sign, { depth: 0.6 });
    P.layer((g) => { D.rect(g, -0.22, h * 0.875, 0.38, 0.3, 0.06); g.lineWidth = 0.07; g.beginPath(); g.arc(0.2, h * 0.875 + 0.15, 0.1, -1.4, 1.4); g.stroke(); }, INK, { depth: 0.3 });
    finish(P, 0.26);
  };
  return [pts, paint];
}

// ---------------------------------------------------------------------------------------------------------------
// 작은 소품: drawnPiece(한 그림으로 외곽선과 인쇄를 함께) — 부품끼리 닿거나 겹쳐야 한 장으로 잘린다
// ---------------------------------------------------------------------------------------------------------------
const R_ = (g, x, y, w, h, rr = 0) => D.rect(g, x, y, w, h, rr), E_ = (g, x, y, a, b) => D.ell(g, x, y, a, b), PL = (g, p) => D.poly(g, p);
export const props = {
  /** 품계석: 둥근 머리의 비석 + 받침 */
  rankStone: (h = 1.3) => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#9c9586'); R_(g, -0.36, 0, 0.72, 0.18, 0.04); g.fillStyle = ink('#bdb6a6'); R_(g, -0.22, 0.15, 0.44, h - 0.3, 0.06); E_(g, 0, h - 0.18, 0.22, 0.16); g.fillStyle = ink('#8a8374', 'print'); R_(g, -0.04, 0.35, 0.08, h - 0.7); }, { w: 0.9, h: h + 0.05, name: 'rankStone' }),
  /** 해치 석상(앉은 상상의 동물) */
  haechi: () => P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#9a9282'); R_(g, -0.7, 0, 1.4, 0.3, 0.05);
    g.fillStyle = ink('#b9b1a0'); E_(g, -0.1, 0.75, 0.55, 0.45); E_(g, 0.35, 1.25, 0.38, 0.36); R_(g, -0.45, 0.25, 0.25, 0.4, 0.08); R_(g, 0.25, 0.25, 0.25, 0.5, 0.08);
    g.fillStyle = ink('#a39b8a'); for (let i = 0; i < 5; i++) E_(g, 0.12 + i * 0.1, 1.55 - Math.abs(i - 2) * 0.04, 0.09, 0.09); E_(g, -0.62, 0.95, 0.12, 0.2);
    g.fillStyle = ink('#3e2a1c', 'print'); E_(g, 0.44, 1.3, 0.04, 0.05); E_(g, 0.24, 1.3, 0.04, 0.05); R_(g, 0.28, 1.12, 0.2, 0.03);
  }, { w: 1.6, h: 1.8, name: 'haechi' }),
  /** 깃발 장대(노랑 바탕 + 붉은 테) */
  flag: (col = '#e2b04a', edge = '#b5452f', h = 4) => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#6e4a30'); R_(g, -0.07, 0, 0.14, h, 0.05); g.fillStyle = ink(col); PL(g, [[0.05, h - 0.1], [1.25, h - 0.55], [0.05, h - 1.4]]); g.fillStyle = ink(edge, 'print'); PL(g, [[0.05, h - 0.35], [0.85, h - 0.6], [0.05, h - 1.0]]); g.fillStyle = ink('#c9a54a'); E_(g, 0, h, 0.13, 0.13); }, { w: 2.8, h: h + 0.2, name: 'flag' }),
  /** 가로등 */
  lamp: (h = 3.2, body = '#4b4a46', light = '#f2c25a') => P2.drawnPiece((g, ink) => { g.fillStyle = ink(shade(body, -0.1)); R_(g, -0.22, 0, 0.44, 0.16, 0.04); g.fillStyle = ink(body); R_(g, -0.06, 0.1, 0.12, h - 0.4); R_(g, -0.24, h - 0.6, 0.48, 0.12, 0.04); g.fillStyle = ink(light); R_(g, -0.18, h - 0.5, 0.36, 0.42, 0.06); g.fillStyle = ink(body); PL(g, [[-0.28, h - 0.1], [0.28, h - 0.1], [0, h + 0.15]]); }, { w: 0.8, h: h + 0.25, name: 'lamp' }),
  /** 청사초롱(붉은+파랑 등) */
  lantern: (h = 2.6) => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#6e4a30'); R_(g, -0.05, 0, 0.1, h - 0.6); R_(g, -0.05, h - 0.7, 0.5, 0.08); R_(g, 0.37, h - 0.85, 0.06, 0.2); g.fillStyle = ink('#c7493a'); E_(g, 0.4, h - 1.05, 0.26, 0.3); g.fillStyle = ink('#3f6f9a'); R_(g, 0.14, h - 1.4, 0.52, 0.14, 0.05); R_(g, 0.14, h - 0.84, 0.52, 0.12, 0.05); g.fillStyle = ink('#e2b04a', 'print'); R_(g, 0.36, h - 1.6, 0.08, 0.2); }, { w: 1.4, h: h + 0.1, name: 'lantern' }),
  /** 장독대 항아리 무리 */
  onggi: () => P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#a39c8c'); R_(g, -1.3, 0, 2.6, 0.3, 0.05);
    for (const [x, s, c] of [[-0.75, 0.9, '#6e4128'], [0.05, 1.15, '#5e3622'], [0.85, 0.75, '#7a4a2e']]) { g.fillStyle = ink(c); E_(g, x, 0.3 + 0.55 * s, 0.42 * s, 0.55 * s); g.fillStyle = ink(shade(c, -0.15)); R_(g, x - 0.22 * s, 0.3 + 1.02 * s, 0.44 * s, 0.14 * s, 0.05); g.fillStyle = ink(shade(c, 0.3), 'print'); E_(g, x - 0.18 * s, 0.3 + 0.7 * s, 0.08 * s, 0.18 * s); }
  }, { w: 2.8, h: 1.9, name: 'onggi' }),
  /** 고양이(앉은 모습) */
  cat: (col = '#d9a05a') => P2.drawnPiece((g, ink) => { g.fillStyle = ink(col); E_(g, 0, 0.35, 0.36, 0.35); E_(g, 0.12, 0.85, 0.27, 0.25); PL(g, [[-0.05, 1.0], [0.0, 1.22], [0.12, 1.04]]); PL(g, [[0.18, 1.04], [0.3, 1.22], [0.36, 0.98]]); g.fillStyle = ink(shade(col, -0.25)); R_(g, -0.55, 0.05, 0.35, 0.12, 0.06); g.fillStyle = ink(shade(col, -0.3), 'print'); R_(g, -0.15, 0.4, 0.3, 0.05); R_(g, -0.15, 0.55, 0.3, 0.05); g.fillStyle = ink('#2a1608', 'print'); E_(g, 0.04, 0.88, 0.03, 0.04); E_(g, 0.22, 0.88, 0.03, 0.04); }, { w: 1.3, h: 1.3, name: 'cat' }),
  /** 강아지 */
  dog: (col = '#e8d2a6') => P2.drawnPiece((g, ink) => { g.fillStyle = ink(col); R_(g, -0.45, 0.35, 0.8, 0.42, 0.2); E_(g, 0.42, 0.85, 0.24, 0.22); R_(g, -0.4, 0, 0.14, 0.45, 0.05); R_(g, 0.18, 0, 0.14, 0.45, 0.05); g.fillStyle = ink(shade(col, -0.35)); E_(g, 0.32, 0.92, 0.09, 0.15); PL(g, [[-0.35, 0.72], [-0.62, 0.95], [-0.35, 0.6]]); g.fillStyle = ink('#c25a4a', 'print'); R_(g, 0.25, 0.68, 0.3, 0.06); g.fillStyle = ink('#2a1608', 'print'); E_(g, 0.5, 0.9, 0.03, 0.04); E_(g, 0.64, 0.82, 0.05, 0.04); }, { w: 1.5, h: 1.2, name: 'dog' }),
  /** 백로(물가에 선 흰 새: 흰색 대신 크림, 어두운 부리) */
  heron: () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#c9b56a'); R_(g, -0.06, 0, 0.06, 0.9); R_(g, 0.08, 0, 0.06, 0.9); g.fillStyle = ink('#f1e8d2'); E_(g, 0, 1.15, 0.45, 0.3); PL(g, [[0.25, 1.25], [0.4, 1.9], [0.3, 1.95], [0.15, 1.3]]); E_(g, 0.38, 1.98, 0.12, 0.1); g.fillStyle = ink('#d9cfb4'); PL(g, [[-0.4, 1.2], [-0.8, 1.0], [-0.3, 1.0]]); g.fillStyle = ink('#d9a33a'); PL(g, [[0.46, 2.0], [0.82, 1.94], [0.46, 1.94]]); g.fillStyle = ink('#2a1608', 'print'); E_(g, 0.4, 2.0, 0.025, 0.025); }, { w: 1.8, h: 2.2, name: 'heron' }),
  /** 오리 */
  duck: (col = '#8a6a4a') => P2.drawnPiece((g, ink) => { g.fillStyle = ink(col); E_(g, 0, 0.28, 0.5, 0.28); E_(g, 0.36, 0.62, 0.2, 0.19); g.fillStyle = ink('#3f7a5a'); E_(g, 0.38, 0.66, 0.16, 0.14); g.fillStyle = ink('#e2a83a'); PL(g, [[0.5, 0.62], [0.72, 0.58], [0.52, 0.54]]); g.fillStyle = ink(shade(col, 0.3)); E_(g, -0.1, 0.32, 0.26, 0.13); g.fillStyle = ink('#2a1608', 'print'); E_(g, 0.42, 0.7, 0.025, 0.03); }, { w: 1.5, h: 0.9, name: 'duck' }),
  /** 벤치 */
  bench: (wood = '#a8683a', iron = '#4b4a46') => P2.drawnPiece((g, ink) => { g.fillStyle = ink(iron); R_(g, -0.85, 0, 0.12, 1.12); R_(g, 0.73, 0, 0.12, 1.12); g.fillStyle = ink(wood); R_(g, -0.95, 0.45, 1.9, 0.14, 0.04); R_(g, -0.95, 0.75, 1.9, 0.12, 0.04); R_(g, -0.95, 0.98, 1.9, 0.12, 0.04); g.fillStyle = ink(shade(wood, -0.3), 'print'); R_(g, -0.95, 0.5, 1.9, 0.02); }, { w: 2.1, h: 1.2, name: 'bench' }),
  /** 파라솔과 테이블 */
  parasol: (a = '#c25a4a', b = '#efe3c8') => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#5a4a3c'); R_(g, -0.05, 0, 0.1, 2.4); R_(g, -0.5, 0.75, 1.0, 0.1, 0.04); R_(g, -0.3, 0, 0.08, 0.8); R_(g, 0.22, 0, 0.08, 0.8); g.fillStyle = ink(a); PL(g, [[-1.2, 2.0], [1.2, 2.0], [0, 2.7]]); g.fillStyle = ink(b); PL(g, [[-0.4, 2.0], [0.4, 2.0], [0, 2.7]]); g.fillStyle = ink(shade(a, -0.15)); for (let i = 0; i < 4; i++) E_(g, -0.9 + i * 0.6, 2.0, 0.3, 0.1); g.fillStyle = ink('#efe3c8'); R_(g, -0.2, 0.85, 0.12, 0.16, 0.03); }, { w: 2.6, h: 2.8, name: 'parasol' }),
  /** 자전거(굵은 장난감 비율) */
  bike: (frame = '#3f6f8a') => P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#3e3a36'); E_(g, -0.62, 0.42, 0.42, 0.42); E_(g, 0.62, 0.42, 0.42, 0.42);
    g.fillStyle = ink('#bfb39a', 'print'); E_(g, -0.62, 0.42, 0.28, 0.28); E_(g, 0.62, 0.42, 0.28, 0.28);
    g.fillStyle = ink(frame); fillLimb(g, -0.62, 0.42, -0.3, 0.7, 0.0, 0.98, 0.12, 0.12); fillLimb(g, -0.62, 0.42, 0.0, 0.42, 0.55, 0.92, 0.12, 0.12); fillLimb(g, 0.0, 0.98, 0.3, 0.96, 0.55, 0.92, 0.12, 0.12); fillLimb(g, 0.62, 0.42, 0.58, 0.8, 0.5, 1.28, 0.11, 0.11);
    R_(g, -0.2, 0.95, 0.36, 0.12, 0.04); R_(g, 0.3, 1.22, 0.4, 0.1, 0.04);
    g.fillStyle = ink('#c98a54'); R_(g, 0.55, 0.88, 0.4, 0.26, 0.05);
    g.fillStyle = ink('#3e3a36', 'print'); E_(g, -0.62, 0.42, 0.06, 0.06); E_(g, 0.62, 0.42, 0.06, 0.06);
  }, { w: 2.2, h: 1.45, name: 'bike' }),
  /** 입간판(글자 없이 컵 그림) */
  aboard: (col = '#3e4a46') => P2.drawnPiece((g, ink) => { g.fillStyle = ink(shade(col, -0.2)); PL(g, [[-0.5, 0], [-0.35, 0], [-0.1, 1.4], [-0.3, 1.4]]); PL(g, [[0.5, 0], [0.35, 0], [0.1, 1.4], [0.3, 1.4]]); g.fillStyle = ink(col); R_(g, -0.4, 0.3, 0.8, 1.05, 0.06); g.fillStyle = ink('#efe3c8', 'print'); R_(g, -0.18, 0.6, 0.3, 0.32, 0.05); R_(g, -0.25, 0.55, 0.45, 0.04); g.fillStyle = ink('#d9a441', 'print'); R_(g, -0.28, 1.08, 0.56, 0.06); }, { w: 1.2, h: 1.5, name: 'aboard' }),
  /** 화분(둥근 잎 + 테라코타 화분) */
  planter: (pot = '#b8643f', leaf = '#6d8a52', flower = '#e2b04a') => P2.drawnPiece((g, ink) => { g.fillStyle = ink(leaf); E_(g, 0, 0.95, 0.5, 0.42); E_(g, -0.3, 0.8, 0.3, 0.3); E_(g, 0.32, 0.82, 0.28, 0.3); g.fillStyle = ink(flower); E_(g, -0.15, 1.15, 0.1, 0.1); E_(g, 0.2, 1.05, 0.1, 0.1); E_(g, 0.0, 0.85, 0.09, 0.09); g.fillStyle = ink(pot); PL(g, [[-0.42, 0.62], [0.42, 0.62], [0.32, 0], [-0.32, 0]]); g.fillStyle = ink(shade(pot, 0.2)); R_(g, -0.46, 0.55, 0.92, 0.14, 0.04); }, { w: 1.2, h: 1.45, name: 'planter' }),
  /** 물탱크(성수 공장 옥상 느낌) */
  waterTank: (col = '#7d8a8a') => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#4b4a46'); PL(g, [[-0.9, 0], [-0.7, 0], [-0.4, 2.2], [-0.6, 2.2]]); PL(g, [[0.9, 0], [0.7, 0], [0.4, 2.2], [0.6, 2.2]]); R_(g, -0.8, 1.0, 1.6, 0.1); g.fillStyle = ink(col); R_(g, -0.9, 2.1, 1.8, 1.6, 0.12); PL(g, [[-0.95, 3.6], [0.95, 3.6], [0, 4.2]]); g.fillStyle = ink(shade(col, -0.2), 'print'); for (let i = 0; i < 3; i++) R_(g, -0.9, 2.4 + i * 0.45, 1.8, 0.06); g.fillStyle = ink('#c25a4a'); R_(g, -0.9, 3.5, 1.8, 0.14); }, { w: 2.1, h: 4.3, name: 'waterTank' }),
  /** 자물쇠 난간(남산) */
  lockFence: (W = 4) => P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#b9b4a8'); R_(g, -W / 2, 0.15, W, 1.0);                                       // 철망 판
    g.fillStyle = ink('#8a857a', 'print'); for (let x = -W / 2 + 0.15; x < W / 2; x += 0.22) R_(g, x, 0.15, 0.025, 1.0);
    g.fillStyle = ink('#5a5550'); R_(g, -W / 2, 0, 0.14, 1.3); R_(g, W / 2 - 0.14, 0, 0.14, 1.3); R_(g, -W / 2, 1.1, W, 0.14); R_(g, -W / 2, 0.55, W, 0.08); for (let x = -W / 2 + 0.5; x < W / 2 - 0.3; x += 0.5) R_(g, x, 0.2, 0.06, 0.95);
    const cols = ['#c7493a', '#e2b04a', '#3f7a8a', '#d97a8a', '#6d8a52', '#efe3c8'];
    for (let i = 0; i < 36; i++) { const x = -W / 2 + 0.25 + (i * 0.37) % (W - 0.5), y = 0.35 + ((i * 7) % 9) * 0.09; g.fillStyle = ink(cols[i % cols.length]); R_(g, x - 0.1, y - 0.1, 0.2, 0.18, 0.05); }
  }, { w: W + 0.2, h: 1.35, name: 'lockFence' }),
  /** 케이블카(공중에 매달린 칸) */
  cabin: (col = '#c7493a') => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#4b4a46'); R_(g, -0.05, 1.5, 0.1, 0.9); R_(g, -0.35, 2.3, 0.7, 0.12, 0.05); g.fillStyle = ink(col); R_(g, -0.85, 0, 1.7, 1.6, 0.25); g.fillStyle = ink('#f0d9a0'); R_(g, -0.7, 0.75, 0.6, 0.6, 0.06); R_(g, 0.1, 0.75, 0.6, 0.6, 0.06); g.fillStyle = ink(shade(col, 0.25), 'print'); R_(g, -0.85, 0.35, 1.7, 0.1); }, { w: 1.9, h: 2.5, name: 'cabin' }),
};

// ---------------------------------------------------------------------------------------------------------------
// 산(겹친 능선 카드): 단풍 든 숲 무늬가 인쇄된 언덕
// ---------------------------------------------------------------------------------------------------------------
export function ridge(r, { w = 20, h = 5, col = '#9a8a4a', dabs = ['#c4552f', '#d9a33a', '#6d7a44'], bumps = 3 } = {}) {
  const pts = P2.roughen(P2.shape.hill(r, { w, h, bumps }), r, { amp: h * 0.015 });
  const paint = (P) => {
    P.gradient(shade(col, 0.1), shade(col, -0.12));
    dabs.forEach((c, i) => P.layer((g) => { for (let k = 0; k < w * 2.2; k++) { const x = between(r, -w * 0.48, w * 0.48), sp = P2.spanAt(pts, 0) ? h : h; const y = between(r, 0.2, h * 0.95); D.ell(g, x, y, between(r, 0.35, 0.6), between(r, 0.3, 0.5)); } }, c, { depth: 0.6, lip: 0.6 }));
    P.innerShade('#3a2010', { alpha: 0.3, blurPx: 10 });
  };
  return [pts, paint];
}

export const util = { between, pick };
