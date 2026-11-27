// 성수동 카페거리 — 종이 사양서(paper spec)
// BRIEF    늦가을 오후의 옛 공장 동네. 꼭 있어야 할 것: 톱니 지붕과 평지붕의 붉은 벽돌 카페 줄, 철제 창, 줄무늬 차양,
//          옥상 물탱크, 은행나무 가로수, 횡단보도, 파라솔 테이블, 자전거, 입간판(글자 없이 그림), 커피 든 사람, 강아지.
//          금지: 하늘(뒤 건물 줄이 위쪽을 채움), 상표·글자.
// PALETTE  바닥 아스팔트 옅은 회갈 #cfc7b8, 보도 #ddd3c0 / 벽돌 #a65538 계열 + 짙은 청록 창틀 #3d5552 /
//          은행 #e2b13c / 차양 청록·크림, 주홍 / 그림자 엄버 #5e3c28
// LIGHT    왼쪽 위 앞. LENS 40도.
// LAYOUT   뒤 보도에 카페 줄(앞면 카드), 가운데 비스듬히 휘는 찻길(리딩 라인)과 횡단보도, 앞 보도에 테이블·자전거 무리.
// LIFE     떨어지는 은행잎, 까치 한 마리.
import * as P2 from '../../papercraft/lib/paperkit-2d.js';
import { tree, bush, person, brickHouse, props } from '../pieces.js';
import { fallers, flyers } from '../life.js';

export const options = { ground: '#cfc7b8', shadow: '#5e3c28', kraft: '#c9a77c', grade: 'saturate(1.12) contrast(1.06)' };

export function build(H) {
  const r = P2.rng(505);
  const road = P2.pathLine([[-30, 4.4], [-12, 3.0], [0, 4.0], [12, 2.6], [30, 3.6]]);
  H.printGround(({ x, X, Z, rnd, washes, band, drifts, GQ, GX0, GX1, GZ0, GZ1 }) => {
    // 보도: 사각 타일
    for (let z = GZ0; z < GZ1; z += 0.8) for (let wx = GX0; wx < GX1; wx += 0.8) { x.fillStyle = P2.rgba(['#dcd2bf', '#e3dac8', '#d3c9b5'][Math.floor(rnd() * 3)], 0.95); x.fillRect(X(wx), Z(z), 0.76 * GQ, 0.76 * GQ); }
    washes(['#d8cdb8', '#cfc4ae'], 0.6);
    band(road.pts, 6.6, '#a59c8c', { jitter: 0.02, seed: 2 });                     // 연석
    band(road.pts, 6.0, '#bdb4a4', { jitter: 0.03, seed: 3 });                     // 찻길(옅은 아스팔트)
    for (let k = 0; k < 900; k++) { const [px, pz] = road.pts[Math.floor(rnd() * road.pts.length)]; x.fillStyle = P2.rgba(rnd() < 0.5 ? '#a9a090' : '#cbc3b3', 0.6); x.fillRect(X(px + (rnd() - 0.5) * 2), Z(pz + (rnd() - 0.5) * 5.4), 0.08 * GQ, 0.08 * GQ); }
    for (const [px, pz] of road.pts.filter((_, i) => i % 3 === 0)) { x.fillStyle = P2.rgba('#efe3c8', 0.85); x.fillRect(X(px - 0.6), Z(pz) - 0.06 * GQ, 1.2 * GQ, 0.14 * GQ); }   // 가운데 점선
    for (let k = -3; k <= 3; k++) { x.fillStyle = P2.rgba('#f0e6cf', 0.95); x.fillRect(X(4 + k * 0.85 - 0.3), Z(3.4 - 2.8), 0.55 * GQ, 5.6 * GQ); }          // 횡단보도
    drifts((px, py) => { x.fillStyle = P2.rgba(rnd() < 0.85 ? '#e2b13c' : '#c98a2a', 0.85); x.beginPath(); x.moveTo(px, py); x.arc(px, py, 0.16 * GQ, Math.PI * 1.1, Math.PI * 1.9); x.closePath(); x.fill(); }, { n: 7000, inside: 0.45 });
  });
  const put = (spec, x, z, o = {}) => H.piece(spec, { x, z, ...o });

  // ---- 뒤 건물 줄(먼 것, 위쪽 프레임 채움)과 옥상 물탱크 ------------------------------------------------------------
  const far = ['#9a5a40', '#b0684a', '#8e5038', '#a97a5a', '#8a7a6a'];
  for (let i = 0; i < 7; i++) put(() => brickHouse(r, { W: 8 + r() * 1.5, h: 8 + r() * 2, brick: far[i % far.length], roof: i % 2 ? 'saw' : 'flat', awning: ['#5a6e6a', '#e6dcc4'], sign: '#c9a54a' }), -24 + i * 8 + (r() - 0.5), -12.5 - (i % 2) * 1.2);
  put(() => props.waterTank('#7d8a8a'), -7, -9.5);
  put(() => props.waterTank('#8a7d6a'), 13, -10);
  // ---- 카페 줄(뒤 보도, 초점 띠 안) ------------------------------------------------------------------------------
  const cafes = [
    { W: 8.2, h: 5.6, brick: '#a65538', roof: 'saw', awning: ['#2f6b5e', '#efe3c8'] },
    { W: 7.6, h: 6.2, brick: '#b4633f', roof: 'flat', awning: ['#c7493a', '#efe3c8'], trim: '#4a4a46' },
    { W: 8.4, h: 5.4, brick: '#984d36', roof: 'saw', awning: ['#3f5a7a', '#e2c98a'] },
    { W: 7.4, h: 5.9, brick: '#ad5c3c', roof: 'flat', awning: ['#6d7a44', '#efe3c8'] },
  ];
  cafes.forEach((c, i) => put(() => brickHouse(r, c), -13.2 + i * 8.8, -4.6 + (i % 2) * 0.5));
  // ---- 뒤 보도 소품: 은행나무 가로수(카페 사이), 화분, 입간판, 사람 -------------------------------------------------
  for (const x of [-17.6, -8.8, 0, 8.8, 17.6]) put(() => tree(r, { h: 7.6 + r(), leaf: '#e2b13c', accents: ['#c98a2a', '#8f8a46'], slim: 0.72 }), x, -1.6, { slotted: true, sway: 0.5 });
  put(() => props.aboard('#3e4a46'), -11, -0.9); put(() => props.planter(), -6, -1.2); put(() => props.planter('#8a7d6a', '#5e7a46', '#efe3c8'), 6.5, -1.3); put(() => props.aboard('#7a3a2a'), 11.5, -1);
  put(() => person(r, { kind: 'casual', coat: '#3f6f8a', pants: '#3e3a36', carry: 'cup' }), -3.4, -0.6, { sharp: true });
  put(() => person(r, { kind: 'casual', coat: '#e8d2a6', pants: '#4a3b30', carry: 'cup', hat: '#3e4a46' }), 3.2, -0.8, { sharp: true });
  put(() => props.bike('#6d8a52'), -14.5, -0.6, { yaw: 0.2 });
  // ---- 횡단보도를 건너는 사람 ----------------------------------------------------------------------------------
  put(() => person(r, { kind: 'casual', coat: '#c25a6a', pants: '#3e3a36', carry: 'bag', accent: '#e2b04a' }), 3.6, 3.2, { sharp: true });
  put(() => person(r, { kind: 'casual', coat: '#6d8a52', pants: '#3f5a6a', carry: 'cup' }), 5, 2.2, { sharp: true });
  // ---- 앞 보도: 파라솔 테이블, 자전거, 강아지, 화분 ------------------------------------------------------------------
  put(() => props.parasol('#c7493a', '#efe3c8'), -9, 8); put(() => props.parasol('#2f6b5e', '#efe3c8'), -4.5, 8.6);
  put(() => props.bike('#3f6f8a'), 1.5, 8.2, { yaw: 0.2 }); put(() => props.bike('#c98a54'), 3.6, 8.7, { yaw: 0.2 });
  put(() => person(r, { kind: 'casual', coat: '#efe3c8', pants: '#3f5a6a', hat: '#c7493a' }), 8.4, 8, { sharp: true });
  put(() => props.dog('#e8d2a6'), 9.8, 8.4, { sharp: true });
  put(() => person(r, { kind: 'casual', coat: '#3f5a7a', pants: '#4a3b30', carry: 'cup', hat: '#e2b04a' }), -7, 8.4, { sharp: true });
  put(() => person(r, { kind: 'hanbok', coat: '#efe3c8', skirt: '#c25a6a', accent: '#3f7a64' }), -2.4, 9, { sharp: true });
  put(() => props.planter(), 12.5, 8.8); put(() => bush(r, { w: 3, leaf: '#6f8a4f', accent: '#e2b13c' }), -13.5, 8.8);
  for (const x of [-12.2, 6.2, 15]) put(() => tree(r, { h: 7.2 + r(), leaf: '#e2b13c', accents: ['#c98a2a'], slim: 0.72 }), x, 10, { slotted: true, sway: 0.5 });
  // ---- 화면 아래 크게 흐린 조각 ------------------------------------------------------------------------------------
  const zb = H.zBot;
  put(() => props.parasol('#e2b04a', '#efe3c8'), -1.5, zb + 0.6);
  put(() => tree(r, { h: 9.5, leaf: '#e2b13c', accents: ['#c98a2a'], slim: 0.8 }), -14.5, zb + 1.5, { slotted: true, sway: 0.4 });

  fallers(H, { n: 16, kind: 'ginkgo', colors: ['#e2b13c', '#efc55a', '#d9a33a'], area: { x0: -15, x1: 15, z0: -6, z1: 9 }, top: 8, seed: 51 });
  flyers(H, { n: 1, y: [10, 11], z: [-14, -10], seed: 52 });
}
