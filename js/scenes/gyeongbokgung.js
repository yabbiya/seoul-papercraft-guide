// 경복궁 — 종이 사양서(paper spec)
// BRIEF    늦가을 한낮의 궁궐 마당. 꼭 있어야 할 것: 2층 지붕의 정전, 붉은 기둥과 단청, 박석 마당, 어도(가운데 길),
//          품계석 줄, 해치, 수문장과 깃발, 한복 입은 방문객, 단풍. 금지: 하늘·지평선, 사진, 글자.
// PALETTE  바닥 박석 #d8cfbd(옅은 화강암) / 지붕 슬레이트 #5d6068 / 단청 녹 #3f7a64 + 황 #d9a441 / 기둥 주칠 #a3412e /
//          단풍 #c4462f(대비 #e09a3a) / 그림자 따뜻한 엄버 #7a4a2a
// LIGHT    왼쪽 위 앞 [-0.7, 1.1, 0.4] (약 54도), 그림자는 오른쪽 뒤로. LENS 40도 내려다봄, 초점 띠 34%.
// LAYOUT   어도가 화면 아래에서 정전까지 이어지는 선(리딩 라인). 정전은 가운데 뒤, 회랑이 좌우 뒤를 막고,
//          앞쪽 양옆에 수문장 무리와 단풍·소나무 무리, 화면 아래 가장자리에 크게 흐린 나무.
// LIFE     떨어지는 단풍잎, 지나가는 까치.
import * as P2 from '../../papercraft/lib/paperkit-2d.js';
import { tree, pine, bush, rock, person, hanok, corridor, props } from '../pieces.js';
import { fallers, flyers } from '../life.js';

export const options = { ground: '#d8cfbd', shadow: '#7a4a2a', kraft: '#c9a77c', grade: 'saturate(1.12) contrast(1.06)' };
const PAL = { base: '#b9b2a2', plaster: '#e9dcc2', column: '#a3412e', paper: '#efe3c8', lattice: '#8a3a28', roof: '#5d6068', ridge: '#e6dfcf', dancheong: '#3f7a64', dan2: '#d9a441' };
const MAPLE = '#c4462f', MAPLE2 = '#d8703a';

export function build(H) {
  const r = P2.rng(101);
  const pathX = (z) => 0.3 + z * 0.04;
  // ---- 바닥: 박석(불규칙한 화강암 판석), 가운데 어도 3줄, 가장자리 흙 마당과 떨어진 잎 무리 ------------------------
  H.printGround(({ x, X, Z, GX0, GX1, GZ0, GZ1, rnd, washes, band, drifts, GQ }) => {
    washes(['#cfc5b0', '#ddd4c2', '#c8bda6']);
    for (let z = GZ0; z < GZ1; z += 1.1) for (let wx = GX0; wx < GX1; wx += 1.4) {          // 판석
      const w = 1.2 + rnd() * 0.5, d = 0.9 + rnd() * 0.3, c = ['#d3c9b5', '#ddd4c3', '#c9bfaa', '#d8cdb6'][Math.floor(rnd() * 4)];
      x.fillStyle = P2.rgba(c, 0.9); x.fillRect(X(wx + rnd() * 0.15), Z(z + rnd() * 0.1), w * GQ * 0.94, d * GQ * 0.9);
    }
    const line = Array.from({ length: 30 }, (_, i) => { const z = GZ0 + (GZ1 - GZ0) * i / 29; return [pathX(z), z]; });
    band(line, 5.2, P2.rgba('#efe6d2', 0.85), { jitter: 0.04 });
    band(line, 1.7, P2.rgba('#e2d7c0', 0.95), { jitter: 0.03 });
    for (const s of [-1, 1]) band(line.map(([px, pz]) => [px + s * 2.6, pz]), 0.18, P2.rgba('#a89c86', 0.7), { jitter: 0.2 });
    drifts((px, py) => { x.fillStyle = rnd() < 0.6 ? P2.rgba(MAPLE, 0.8) : P2.rgba('#d9a441', 0.75); x.beginPath(); x.ellipse(px, py, 0.12 * GQ, 0.08 * GQ, rnd() * 3, 0, 7); x.fill(); }, { n: 5000, inside: 0.4 });
  });

  const put = (spec, x, z, o = {}) => H.piece(spec, { x, z, ...o });
  // ---- 뒤 배경: 먼 숲(소나무·단풍)과 뒤 회랑: 화면 윗부분까지 채운다 ----------------------------------------------
  for (let i = 0; i < 12; i++) { const x = -24 + i * 4.4 + (r() - 0.5) * 1.5, z = -19 + (r() - 0.5) * 2; put(() => (i % 3 ? pine(r, { h: 6.5 + r() * 1.5 }) : tree(r, { h: 6.8, leaf: MAPLE2, accents: ['#e2b04a'] })), x, z, { slotted: true, sway: 0.4 }); }
  put(() => corridor(r, { W: 40, h: 3.4, c: PAL }), 0, -12.5);
  // ---- 정전(2층 지붕)과 좌우 회랑 ----------------------------------------------------------------------------------
  put(() => hanok(r, { W: 17, baseH: 1.2, wallH: 2.8, roofH: 2.5, tiers: 2, bays: 5, c: PAL }), 0, -5.5);
  put(() => corridor(r, { W: 11, h: 3.2, c: PAL }), -14.5, -7.5, { yaw: 0.25 });
  put(() => corridor(r, { W: 11, h: 3.2, c: PAL }), 14.5, -7.5, { yaw: -0.25 });
  // ---- 정전 앞: 해치 한 쌍, 품계석 두 줄(높이를 조금씩 다르게) ------------------------------------------------------
  put(() => props.haechi(), -5.6, -2.2); put(() => props.haechi(), 5.6, -2.2, { yaw: 0.2 });
  for (let i = 0; i < 5; i++) { const z = -0.8 + i * 2.3; for (const s of [-1, 1]) put(() => props.rankStone(1.15 + r() * 0.3), pathX(z) + s * 3.4, z, { yaw: s * 0.1 }); }
  // ---- 수문장 무리(왼쪽)와 방문객 --------------------------------------------------------------------------------
  put(() => props.flag('#e2b04a', '#b5452f', 4.2), -9.6, 0.6); put(() => props.flag('#3f6f9a', '#e2b04a', 4.6), -7.2, 0.2);
  put(() => person(r, { kind: 'guard', coat: '#b5452f', accent: '#e2b04a', carry: 'flag' }), -8.6, 1.8, { sharp: true });
  put(() => person(r, { kind: 'guard', coat: '#3f6f9a', accent: '#e2b04a' }), -7, 2.4, { sharp: true });
  put(() => person(r, { kind: 'guard', coat: '#b5452f', accent: '#3f7a64' }), -10.2, 2.8, { sharp: true });
  put(() => person(r, { kind: 'hanbok', coat: '#efe3c8', skirt: '#c25a6a', accent: '#3f7a64' }), 1.9, 1.5, { sharp: true });
  put(() => person(r, { kind: 'hanbok', coat: '#e2b04a', skirt: '#3f6f9a', accent: '#c25a6a', hair: '#5a3a22' }), -1.6, 4.2, { sharp: true });
  put(() => person(r, { kind: 'casual', coat: '#6d8a52', pants: '#3e3a36', hat: '#d9a441', carry: 'bag' }), 6.6, 3.4, { sharp: true });
  put(() => person(r, { kind: 'hanbok', coat: '#9fc0b0', skirt: '#a3412e', accent: '#e2b04a' }), 8, 4.1, { sharp: true });
  // ---- 좌우 나무 무리: 단풍·소나무·덤불·바위(종류가 다른 4-6개씩) ------------------------------------------------
  const groups = [[-13.5, -1], [13.5, -0.5], [-12, 7], [11.5, 6.5], [-17.5, 3], [17, 2.5]];
  groups.forEach(([gx, gz], gi) => {
    put(() => (gi % 2 ? tree(r, { h: 6.8 + r(), leaf: MAPLE, accents: ['#e09a3a', '#7d2a20'] }) : pine(r, { h: 7.2 + r() })), gx, gz, { slotted: true, sway: 0.6 });
    put(() => bush(r, { w: 3, leaf: '#6f8a4f', accent: MAPLE }), gx + 2.3, gz + 1.2, { sway: 0.4 });
    put(() => rock(r, { w: 1.9 }), gx - 2, gz + 1.5);
    if (gi === 1 || gi === 3) put(() => tree(r, { h: 5.2, leaf: '#d9a33a', accents: [MAPLE] }), gx + (gi % 2 ? -3 : 3), gz - 1.6, { slotted: true, sway: 0.5 });
  });
  // ---- 화면 아래 가장자리: 크게 흐린 앞 조각(미니어처 느낌) ----------------------------------------------------------
  const zb = H.zBot;
  put(() => tree(r, { h: 9, leaf: MAPLE, accents: ['#e09a3a'] }), -13, zb + 1.5, { slotted: true, sway: 0.5 });
  put(() => bush(r, { w: 5, leaf: '#5e7a46', accent: '#d9a441' }), -5, zb + 0.8, { sway: 0.3 });
  put(() => pine(r, { h: 9.5 }), 12.5, zb + 1.8, { slotted: true, sway: 0.4 });
  put(() => bush(r, { w: 4.5, leaf: '#7a8a4a', accent: MAPLE }), 5.5, zb + 1);

  fallers(H, { n: 14, kind: 'maple', colors: [MAPLE, MAPLE2, '#d9a441'], area: { x0: -16, x1: 16, z0: -6, z1: 8 }, top: 8, seed: 11 });
  flyers(H, { n: 2, y: [8, 10], z: [-9, -4], seed: 12 });
}
