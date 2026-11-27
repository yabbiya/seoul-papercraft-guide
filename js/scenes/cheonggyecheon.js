// 청계천 — 종이 사양서(paper spec)
// BRIEF    늦가을 낮, 도심 속 물길. 꼭 있어야 할 것: 두 번 굽는 물길, 징검다리, 양쪽 화강석 산책로, 뒤쪽 석축 벽과
//          그 위 은행 가로수, 백로·오리, 억새·갈대, 버드나무, 걷는 사람과 벤치. 금지: 하늘, 빌딩 글자.
// PALETTE  바닥(산책로) #d6d0c0 / 물 청록 #4f8f8a, 깊은 곳 #3a7470, 물가 크림 #efe8d6 / 억새 #d8c69a /
//          버드나무 #a3ac5a / 은행 #e2b13c / 석축 #b0a796 / 그림자 엄버 #5e4430(물가라 살짝 차갑게)
// LIGHT    왼쪽 위 앞. LENS 40도.
// LAYOUT   물길이 화면을 가로질러 두 번 굽는다(리딩 라인). 징검다리가 물길을 비스듬히 건넌다. 물가는 억새로 채우고
//          산책로에는 사람·벤치·가로등. 뒤 석축 벽 위로 은행나무 줄이 위쪽 프레임을 채운다.
// LIFE     잔물결, 떨어지는 은행잎, 물 위에서 까딱이는 오리.
import * as P2 from '../../papercraft/lib/paperkit-2d.js';
import { tree, bush, rock, grass, willow, person, props } from '../pieces.js';
import { fallers, ripples } from '../life.js';

export const options = { ground: '#d6d0c0', shadow: '#5e4430', kraft: '#c9a77c', grade: 'saturate(1.1) contrast(1.06)' };
const D = P2.draw2;

/** 석축 벽: 큰 화강석 블록 + 덩굴 화분 줄(지어진 벽이라 단단한 면이 맞다) */
function embankment(r, W = 60, h = 3.4) {
  const pts = P2.shape.rect(W, h);
  const paint = (P) => {
    P.fill('#b0a796');
    P.layer((g) => { for (let y = 0.1; y < h - 0.4; y += 0.75) for (let x = -W / 2 + ((y * 7) % 1.2); x < W / 2; x += 1.6) D.rect(g, x, y, 1.5, 0.66, 0.06); }, '#bdb4a2', { depth: 0.6 });
    P.layer((g) => { for (let i = 0; i < W * 0.8; i++) D.rect(g, -W / 2 + r() * W, 0.1 + Math.floor(r() * 4) * 0.75, 1.5, 0.66, 0.06); }, '#a59c8a', { depth: 0.5 });
    P.layer((g) => D.rect(g, -W / 2, h - 0.5, W, 0.5), '#8e8676');
    P.layer((g) => { for (let x = -W / 2; x < W / 2; x += 0.9 + r() * 0.8) { const L = 0.6 + r() * 1.4; D.rect(g, x, h - 0.4 - L, 0.22, L, 0.1); D.ell(g, x + 0.11, h - 0.4 - L, 0.25, 0.22); } }, '#6f8a4f', { depth: 0.6 });
    P.layer((g) => { for (let x = -W / 2 + 0.5; x < W / 2; x += 2.3) D.ell(g, x + r(), h - 0.9 - r() * 0.8, 0.16, 0.15); }, '#c7493a', { depth: 0.4 });
    P.innerShade('#3a2010', { alpha: 0.25, blurPx: 10 });
  };
  return [pts, paint];
}

export function build(H) {
  const r = P2.rng(404);
  const stream = P2.pathLine([[-30, -0.5], [-14, 2.2], [-3, -0.8], [8, 1.8], [30, -1.2]]);
  const steps = Array.from({ length: 7 }, (_, i) => [-5.2 + i * 0.55, -2.6 + i * 0.95]);   // 징검다리: 물길을 비스듬히
  H.printGround(({ x, X, Z, rnd, washes, band, drifts, GQ, GX0, GX1 }) => {
    washes(['#cfc8b6', '#ddd7c8', '#c6bead']);
    for (let z = -16; z < 16; z += 0.9) for (let wx = GX0; wx < GX1; wx += 1.3) { x.fillStyle = P2.rgba(['#d0c9b8', '#dcd5c4', '#c9c1ae'][Math.floor(rnd() * 3)], 0.8); x.fillRect(X(wx), Z(z), 1.22 * GQ, 0.82 * GQ); }
    band(stream.pts, 8.4, P2.rgba('#a59c8a', 0.9), { jitter: 0.05, seed: 2 });      // 물가 돌 테두리
    band(stream.pts, 7.6, P2.rgba('#efe8d6', 0.95), { jitter: 0.12, seed: 3 });     // 찢긴 종이처럼 밝은 물가
    band(stream.pts, 6.8, '#4f8f8a', { jitter: 0.1, seed: 4 });
    band(stream.pts, 3.0, P2.rgba('#3a7470', 0.6), { jitter: 0.3, seed: 5 });
    for (let k = 0; k < 500; k++) { const [px, pz] = stream.pts[Math.floor(rnd() * stream.pts.length)], wx = px + (rnd() - 0.5) * 2, wz = pz + (rnd() - 0.5) * 5.5, l = (0.35 + rnd() * 0.5) * GQ; x.strokeStyle = k % 4 ? P2.rgba('#e6efe2', 0.75) : P2.rgba('#2f625e', 0.6); x.lineWidth = 0.1 * GQ; x.beginPath(); x.moveTo(X(wx) - l / 2, Z(wz)); x.quadraticCurveTo(X(wx), Z(wz) - 0.1 * GQ, X(wx) + l / 2, Z(wz)); x.stroke(); }
    for (const [sx, sz] of steps) { x.fillStyle = P2.rgba('#2f5a56', 0.5); x.beginPath(); x.ellipse(X(sx + 0.1), Z(sz + 0.15), 0.6 * GQ, 0.38 * GQ, 0, 0, 7); x.fill(); }
    drifts((px, py) => { x.fillStyle = P2.rgba(rnd() < 0.8 ? '#e2b13c' : '#c4552f', 0.8); x.beginPath(); x.ellipse(px, py, 0.13 * GQ, 0.09 * GQ, rnd() * 3, 0, 7); x.fill(); }, { n: 5000, inside: 0.35 });
  });
  const put = (spec, x, z, o = {}) => H.piece(spec, { x, z, ...o });
  const zs = (x) => { let best = 0, bd = 1e9; for (const [px, pz] of stream.pts) { const d = Math.abs(px - x); if (d < bd) { bd = d; best = pz; } } return best; };

  // ---- 뒤: 석축 벽 + 그 위 은행 가로수 줄과 먼 건물 덩어리 -------------------------------------------------------------
  for (let i = 0; i < 9; i++) put(() => tree(r, { h: 10 + r() * 1.5, leaf: '#e2b13c', accents: ['#c98a2a', '#8f8a46'], slim: 0.8 }), -24 + i * 6 + (r() - 0.5) * 1.5, -14 - (i % 2), { slotted: true, sway: 0.4 });
  put(() => embankment(r, 64, 4.8), 0, -10);
  // ---- 물가: 억새·갈대·바위(징검다리 근처는 비움), 버드나무 ------------------------------------------------------------
  for (let x = -17; x <= 17; x += 2.3) {
    if (Math.abs(x + 2.6) < 2.4) continue;
    const z0 = zs(x);
    for (const s of [-1, 1]) if (r() < 0.8) put(() => (r() < 0.65 ? grass(r, { w: 2 + r() * 0.6, h: 2.2 + r() * 0.8 }) : rock(r, { w: 1.6, stone: '#a8a092', moss: '#7d8a4a' })), x + (r() - 0.5), z0 + s * (4.6 + r() * 0.6), { sway: 0.6 });
  }
  for (const [x, z] of [[-13, -6.8], [12.5, -6.2], [-8, 7.8], [16, 7.4]]) put(() => willow(r, { h: 7.6 + r() }), x, z, { sway: 0.8 });
  // ---- 물 위: 징검다리 돌, 백로, 오리 -----------------------------------------------------------------------------
  for (const [sx, sz] of steps) put(() => rock(r, { w: 1.2, h: 0.45, stone: '#c9c1ae' }), sx, sz);
  put(() => props.heron(), 5.5, zs(5.5) + 0.8, { yaw: -0.2 });
  put(() => props.heron(), -11, zs(-11) - 1.2, { yaw: 0.2 });
  for (const [x, dz] of [[1.2, 1.4], [2.6, 0.4], [-15.5, 1.5]]) put(() => props.duck(r() < 0.5 ? '#8a6a4a' : '#9a7a52'), x, zs(x) + dz, { bob: 0.05, reflect: true, sharp: true });
  // ---- 산책로: 사람, 벤치, 가로등 ----------------------------------------------------------------------------------
  put(() => person(r, { kind: 'casual', coat: '#3f6f8a', pants: '#3e3a36', carry: 'cup' }), -4.8, -6.2, { sharp: true });
  put(() => person(r, { kind: 'casual', coat: '#c25a6a', pants: '#4a3b30', hat: '#efe3c8' }), -3.5, -6.6, { sharp: true });
  put(() => person(r, { kind: 'casual', coat: '#e2b04a', pants: '#3f5a6a', carry: 'bag', accent: '#3f7a64' }), 4.5, 6.6, { sharp: true });
  put(() => person(r, { kind: 'hanbok', coat: '#efe3c8', skirt: '#3f7a64', accent: '#c25a6a' }), -1.2, 6.2, { sharp: true });
  put(() => props.bench('#a8683a'), 8.5, -6.8); put(() => props.bench('#a8683a'), -10, 6.9);
  for (const x of [-16, -1, 14]) put(() => props.lamp(3.6, '#4b4a46'), x, -7.6);
  put(() => bush(r, { w: 3, leaf: '#6f8a4f', accent: '#e2b13c' }), 1.2, -7.2);
  // ---- 화면 아래 크게 흐린 조각 ------------------------------------------------------------------------------------
  const zb = H.zBot;
  put(() => grass(r, { w: 3.6, h: 4.2 }), -11, zb + 0.6, { sway: 0.6 });
  put(() => tree(r, { h: 9, leaf: '#e2b13c', accents: ['#c98a2a'], slim: 0.8 }), 13, zb + 1.5, { slotted: true, sway: 0.4 });
  put(() => grass(r, { w: 3.2, h: 3.6 }), 2.5, zb + 0.8, { sway: 0.6 });

  ripples(H, { n: 16, at: (rr) => { const [px, pz] = stream.pts[Math.floor(rr() * stream.pts.length)]; return [px + (rr() - 0.5) * 2, pz + (rr() - 0.5) * 4]; }, seed: 41 });
  fallers(H, { n: 10, kind: 'ginkgo', colors: ['#e2b13c', '#efc55a', '#d9a33a'], area: { x0: -14, x1: 14, z0: -8, z1: 7 }, top: 8, seed: 42 });
}
