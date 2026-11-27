// 북촌 한옥마을 — 종이 사양서(paper spec)
// BRIEF    늦가을 오후의 한옥 골목. 꼭 있어야 할 것: 기와지붕이 겹겹이 이어지는 한옥들, 돌담, 오르막 돌길, 장독대,
//          감이 열린 감나무, 골목의 고양이, 한복 입은 방문객. 금지: 하늘(맨 뒤 지붕 줄이 위쪽을 채움), 간판 글자.
// PALETTE  바닥 #d9d0bf(옅은 화강 돌길) / 지붕 슬레이트 #585c64 / 벽 회벽 크림 #eadfc6 + 나무 #7a4a2e /
//          돌담 #a8a092 / 포인트: 감 주황 #e07a2a, 청사초롱 주홍·남색 / 그림자 엄버 #6e4428
// LIGHT    왼쪽 위 앞. LENS 40도.
// LAYOUT   화면 아래 가운데에서 위로 굽이쳐 올라가는 돌길(두 번 꺾임). 양옆으로 한옥 앞면 카드가 깊이별로 3겹,
//          맨 뒤에 지붕 줄. 앞쪽은 돌담 + 장독대 + 감나무 무리.
// LIFE     떨어지는 은행잎, 까치 한 마리.
import * as P2 from '../../papercraft/lib/paperkit-2d.js';
import { tree, pine, bush, person, hanok, stoneWall, props } from '../pieces.js';
import { fallers, flyers } from '../life.js';

export const options = { ground: '#d9d0bf', shadow: '#6e4428', kraft: '#c9a77c', grade: 'saturate(1.1) contrast(1.06)' };
const HOUSE = { base: '#aaa292', plaster: '#eadfc6', column: '#7a4a2e', paper: '#efe3c8', lattice: '#6e4128', roof: '#585c64', ridge: '#e6dfcf' };

export function build(H) {
  const r = P2.rng(303);
  const alley = P2.pathLine([[1, 14], [-1.5, 8], [2.5, 2], [0, -4], [1.5, -12]]);
  H.printGround(({ x, X, Z, GX0, GX1, GZ0, GZ1, rnd, washes, band, drifts, GQ }) => {
    washes(['#cfc6b2', '#e0d7c4', '#c8bea8']);
    band(alley.pts, 4.6, P2.rgba('#b8ae98', 0.55), { jitter: 0.1, seed: 3 });
    band(alley.pts, 4.0, P2.rgba('#e6dcc8', 0.95), { jitter: 0.06, seed: 5 });
    for (let i = 0; i < alley.pts.length - 1; i++) {                   // 돌길의 가로 박석 줄
      const [ax, az] = alley.pts[i]; if (i % 1) continue;
      for (let k = -3; k <= 3; k++) { x.fillStyle = P2.rgba(['#cdc3ad', '#d8cfba', '#c2b8a2'][(i + k + 9) % 3], 0.9); x.fillRect(X(ax + k * 0.55 - 0.25), Z(az - 0.18), 0.5 * GQ, 0.36 * GQ); }
    }
    drifts((px, py) => { x.fillStyle = rnd() < 0.7 ? P2.rgba('#e2b13c', 0.85) : P2.rgba('#c4552f', 0.7); x.beginPath(); x.ellipse(px, py, 0.13 * GQ, 0.09 * GQ, rnd() * 3, 0, 7); x.fill(); }, { n: 7000, inside: 0.45 });
  });
  const put = (spec, x, z, o = {}) => H.piece(spec, { x, z, ...o });
  const ax = (z) => { let best = 0, bd = 1e9; for (const [px, pz] of alley.pts) { const d = Math.abs(pz - z); if (d < bd) { bd = d; best = px; } } return best; };

  // ---- 맨 뒤 지붕 줄(위쪽 프레임 채움)과 먼 나무 ------------------------------------------------------------------
  for (let i = 0; i < 6; i++) put(() => hanok(r, { W: 10.5 + r() * 2, baseH: 0.4, wallH: 2.2, roofH: 2.2, bays: 4, c: HOUSE }), -22 + i * 8.6 + (r() - 0.5), -16 + (i % 2) * 1.2);
  for (let i = 0; i < 5; i++) put(() => (i % 2 ? tree(r, { h: 10, leaf: '#d9a33a', accents: ['#c4552f'] }) : pine(r, { h: 10 })), -18 + i * 9 + r() * 2, -20, { slotted: true, sway: 0.4 });
  // ---- 골목 양옆 한옥 3겹(가까울수록 골목에서 조금 더 멀리) --------------------------------------------------------
  const rows = [[-10.5, 7.2, 10.5], [-6, 7.8, 10], [-1.6, 8.6, 9.5]];
  rows.forEach(([z, off, W], i) => {
    put(() => hanok(r, { W, baseH: 0.6, wallH: 2.3, roofH: 2.1, bays: 3, c: HOUSE }), ax(z) - off - W * 0.1, z, { yaw: 0.18 });
    put(() => hanok(r, { W: W - 0.5, baseH: 0.6, wallH: 2.2, roofH: 2.0, bays: 3, c: HOUSE }), ax(z + 1.2) + off + W * 0.08, z + 1.2, { yaw: -0.18 });
    put(() => props.lantern(2.6), ax(z + 2) - 2.7, z + 2.2);
    put(() => (i === 1 ? props.bike('#3f6f8a') : props.planter(['#9a5a3a', '#8a7d6a', '#b8643f'][i], '#6d8a52', ['#c7493a', '#e2b04a', '#efe3c8'][i])), ax(z + 2.5) + 2.8, z + 2.6);
    put(() => bush(r, { w: 2.2, leaf: '#6f8a4f', accent: ['#c7493a', '#e2b04a', '#efe3c8'][i] }), ax(z + 1.8) - 4.4, z + 1.9, { sway: 0.3 });
  });
  // ---- 앞쪽: 돌담, 장독대, 감나무, 고양이, 방문객 ------------------------------------------------------------------
  put(() => stoneWall(r, { W: 7 }), ax(3) - 7, 3.2, { yaw: 0.12 });
  put(() => stoneWall(r, { W: 6.5 }), ax(4) + 6.6, 4.2, { yaw: -0.12 });
  put(() => tree(r, { h: 6.6, leaf: '#8f8a46', accents: ['#c4552f'], fruit: '#e07a2a', leaves: 14 }), ax(2) - 8.5, 1.8, { slotted: true, sway: 0.5 });
  put(() => tree(r, { h: 7.2, leaf: '#d9a33a', accents: ['#c4552f'], slim: 0.85 }), ax(3) + 9.5, 2.8, { slotted: true, sway: 0.5 });
  put(() => props.onggi(), ax(5) - 6, 6.2);
  put(() => props.onggi(), ax(7) + 6.5, 7.2, { yaw: -0.2 });
  put(() => props.cat('#d9a05a'), ax(4.5) + 2.2, 4.8, { sharp: true });
  put(() => props.lamp(3.4, '#4b4a46'), ax(1) + 2.6, 0.8);
  put(() => person(r, { kind: 'hanbok', coat: '#efe3c8', skirt: '#3f6f9a', accent: '#c7493a' }), ax(-0.5) - 0.7, -0.5, { sharp: true });
  put(() => person(r, { kind: 'hanbok', coat: '#e2b04a', skirt: '#a3412e', accent: '#3f7a64', hair: '#5a3a22' }), ax(0) + 0.5, 0, { sharp: true });
  put(() => person(r, { kind: 'casual', coat: '#5a6e52', pants: '#3e3a36', hat: '#efe3c8', carry: 'bag', accent: '#c25a6a' }), ax(6) + 0.8, 6.3, { sharp: true });
  put(() => bush(r, { w: 2.6, leaf: '#6f8a4f', accent: '#c7493a' }), ax(-5) + 3.2, -4.6, { sway: 0.3 });
  put(() => pine(r, { h: 6.8 }), ax(-9) - 13, -9, { slotted: true, sway: 0.3 });
  put(() => pine(r, { h: 6.4 }), ax(-10) + 13.5, -10.5, { slotted: true, sway: 0.3 });
  // ---- 화면 아래 크게 흐린 조각 ------------------------------------------------------------------------------------
  const zb = H.zBot;
  put(() => tree(r, { h: 9, leaf: '#8f8a46', accents: ['#c4552f'], fruit: '#e07a2a', leaves: 14 }), -12.5, zb + 1.5, { slotted: true, sway: 0.4 });
  put(() => stoneWall(r, { W: 9, h: 1.9 }), 10.5, zb + 0.6);
  put(() => props.onggi(), -3.5, zb + 0.4);

  fallers(H, { n: 12, kind: 'ginkgo', colors: ['#e2b13c', '#d9a33a', '#efc55a'], area: { x0: -13, x1: 13, z0: -6, z1: 8 }, top: 8, seed: 31 });
  flyers(H, { n: 1, y: [9, 10], z: [-12, -8], seed: 32 });
}
