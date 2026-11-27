// 남산서울타워 — 종이 사양서(paper spec)
// BRIEF    늦가을 남산. 꼭 있어야 할 것: 산 능선 위 타워(꼭대기가 핵심이라 장난감 크기로 꼭대기까지 프레임 안),
//          단풍 든 숲, 케이블카, 자물쇠 난간, 팔각정, 산책로와 사람들. 금지: 하늘·지평선(능선 카드가 위쪽을 채움).
// PALETTE  바닥 #d3c79c(옅은 낙엽 흙) / 능선 녹갈 #8f8a4a → 먼 능선일수록 옅게 / 단풍 #c4552f, 은행 #d9a33a /
//          타워 크림 #ece2cc + 항공 표지 주홍 #c7493a / 케이블카 주홍 / 그림자 엄버 #74452a
// LIGHT    왼쪽 위 앞. LENS 40도. 높이는 땅을 올리지 않고 능선 카드 4겹(뒤로 갈수록 밝고 흐리게)으로 만든다.
// LAYOUT   화면 아래 왼쪽에서 올라가는 산책로(두 번 꺾임)가 리딩 라인, 타워는 가운데 약간 오른쪽 뒤.
// LIFE     까치 3마리, 떨어지는 단풍·은행잎.
import * as P2 from '../../papercraft/lib/paperkit-2d.js';
import { tree, pine, bush, rock, person, hanok, ridge, props } from '../pieces.js';
import { fallers, flyers } from '../life.js';

export const options = { ground: '#d3c79c', shadow: '#74452a', kraft: '#c9a77c', grade: 'saturate(1.12) contrast(1.06)', view: { band: 0.42, focus: 0.5 } };
const D = P2.draw2;

/** 타워: 받침 건물 + 가늘어지는 기둥 + 전망대(창 띠) + 항공 표지 줄무늬 안테나. 꼭대기가 핵심이라 굵고 장난감 같게 */
function tower(r, h = 13) {
  const sh = h * 0.52, podY = h * 0.6, ant = h - podY - 1.6;
  const cut = (g) => {
    D.rect(g, -1.6, 0, 3.2, 1.3, 0.1); D.poly(g, [[-0.55, 1.2], [0.55, 1.2], [0.4, podY], [-0.4, podY]]);
    D.rect(g, -1.35, podY - 0.1, 2.7, 0.45, 0.1); D.rect(g, -1.15, podY + 0.3, 2.3, 0.9, 0.2); D.rect(g, -0.85, podY + 1.15, 1.7, 0.45, 0.12);
    D.rect(g, -0.2, podY + 1.5, 0.4, ant, 0.08); D.ell(g, 0, h - 0.1, 0.22, 0.22);
  };
  const pts = P2.fromDrawing(cut, { w: 3.6, h: h + 0.2, res: 50, name: 'tower' });
  const paint = (P) => {
    P.fill('#ece2cc');
    P.layer((g) => D.rect(g, -1.6, 0, 3.2, 1.3, 0.1), '#c9bfa8');
    P.layer((g) => { for (let i = 0; i < 6; i++) D.rect(g, -1.4 + i * 0.5, 0.35, 0.3, 0.55, 0.04); }, '#f0c46a', { depth: 0.4 });
    P.layer((g) => D.poly(g, [[-0.55, 1.2], [0.55, 1.2], [0.4, podY], [-0.4, podY]]), '#e6dcc4');
    P.layer((g) => { D.poly(g, [[0.05, 1.2], [0.55, 1.2], [0.4, podY], [0.05, podY]]); }, '#d2c7ad', { shadow: 0.3, depth: 0.4 });
    P.layer((g) => { for (let y = 2.2; y < podY - 0.4; y += 1.3) D.rect(g, -0.55, y, 1.1, 0.14); }, '#a9a08c', { depth: 0.4 });
    P.layer((g) => { D.rect(g, -1.35, podY - 0.1, 2.7, 0.45, 0.1); D.rect(g, -0.85, podY + 1.15, 1.7, 0.45, 0.12); }, '#c9bfa8');
    P.layer((g) => D.rect(g, -1.15, podY + 0.3, 2.3, 0.9, 0.2), '#5f6e78');
    P.layer((g) => { for (let i = 0; i < 7; i++) D.rect(g, -1.0 + i * 0.3, podY + 0.48, 0.2, 0.5, 0.03); }, '#f2cf7a', { depth: 0.4 });
    P.layer((g) => D.rect(g, -0.2, podY + 1.5, 0.4, ant, 0.08), '#efe3c8');
    P.layer((g) => { for (let i = 0; i < 4; i++) D.rect(g, -0.2, podY + 1.9 + i * ant / 4.4, 0.4, ant / 9); }, '#c7493a', { depth: 0.4 });
    P.layer((g) => D.ell(g, 0, h - 0.1, 0.22, 0.22), '#c7493a', { depth: 0.4 });
    P.marks('dot', { color: '#2a1608', alpha: 0.08, size: 0.02, density: 0.3 }); P.innerShade('#3a2010', { alpha: 0.28, blurPx: 8 });
  };
  return [pts, paint];
}

export function build(H) {
  const r = P2.rng(202);
  const trail = P2.pathLine([[-12, 14], [-7, 9.5], [-10, 6], [-3, 3.6], [2.5, 2.8]]);
  H.printGround(({ x, X, Z, rnd, washes, band, drifts, GQ }) => {
    washes(['#c9b98a', '#d8c79a', '#b8ae78', '#d6b680']);
    band(trail.pts, 3.1, P2.rgba('#a89a6a', 0.55), { jitter: 0.15, seed: 4 });
    band(trail.pts, 2.4, P2.rgba('#efe2c2', 0.95), { jitter: 0.1, seed: 6 });
    for (let k = 0; k < trail.pts.length; k += 2) { const [px, pz] = trail.pts[k]; x.fillStyle = P2.rgba('#c9b994', 0.7); x.fillRect(X(px - 1), Z(pz) - 0.06 * GQ, 2 * GQ, 0.12 * GQ); }   // 계단 디딤
    drifts((px, py) => { x.fillStyle = [P2.rgba('#c4552f', 0.75), P2.rgba('#d9a33a', 0.75), P2.rgba('#8f6a3a', 0.6)][Math.floor(rnd() * 3)]; x.beginPath(); x.ellipse(px, py, 0.14 * GQ, 0.09 * GQ, rnd() * 3, 0, 7); x.fill(); }, { n: 9000, inside: 0.5 });
  });
  const put = (spec, x, z, o = {}) => H.piece(spec, { x, z, ...o });
  const free = (x, z, m = 2.2) => trail.dist(x, z) > m;

  // ---- 능선 4겹: 먼 것일수록 옅고 흐리게(위쪽 프레임을 채우는 배경) ------------------------------------------------
  put(() => ridge(r, { w: 50, h: 13, col: '#b6ad7e', dabs: ['#d39b6a', '#cdb070', '#a7a678'], bumps: 2 }), 0, -20);
  put(() => ridge(r, { w: 46, h: 9, col: '#a19a5e', dabs: ['#c97b4a', '#d6a64a', '#8f9258'], bumps: 3 }), -4, -13);
  put(() => ridge(r, { w: 44, h: 6, col: '#979152', dabs: ['#c4552f', '#d9a33a', '#7d8a4a'], bumps: 2 }), 3, -7.5);
  // ---- 타워와 그 앞의 능선 -------------------------------------------------------------------------------------
  put(() => tower(r, 12), 5, -2);
  put(() => ridge(r, { w: 42, h: 3.4, col: '#8f8a4a', dabs: ['#c4552f', '#d9a33a', '#6d7a44'], bumps: 3 }), 2, -0.6);
  put(() => hanok(r, { W: 5.6, baseH: 0.4, wallH: 1.4, roofH: 1.4, bays: 3, c: { base: '#b9b2a2', plaster: '#5a3a28', column: '#a3412e', paper: '#3e2a1c', lattice: '#a3412e', roof: '#5d6068', ridge: '#e6dfcf', dancheong: '#3f7a64', dan2: '#d9a441' } }), -8, 0.9);   // 팔각정
  put(() => props.cabin('#c7493a'), -9, -4, { y: 6.5, float: true, sharp: true });
  H.life.push({ over(g, { proj, open }) {   // 케이블카 줄(종이 위 가는 잉크 선): 왼쪽 아래에서 타워 쪽 정상으로
    if (open < 0.9) return; const a = proj(-20, 4, -6), b = proj(-9, 9.0, -4), c = proj(3, 10.5, -2.5);
    g.strokeStyle = 'rgba(62,42,28,0.7)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(c[0], c[1]); g.stroke();
  } });
  // ---- 전망 마당: 자물쇠 난간, 사람들 ---------------------------------------------------------------------------
  put(() => props.lockFence(5), -1.4, 1.8);
  put(() => props.lockFence(4.5), 7, 2, { yaw: -0.2 });
  put(() => person(r, { kind: 'casual', coat: '#3f6f8a', pants: '#3e3a36', carry: 'bag', accent: '#e2b04a' }), -2.4, 3.2, { sharp: true });
  put(() => person(r, { kind: 'casual', coat: '#c25a6a', pants: '#4a3b30', hat: '#efe3c8' }), -1.1, 3.5, { sharp: true });
  put(() => person(r, { kind: 'casual', coat: '#e2b04a', pants: '#3f5a6a' }), 7.4, 3.4, { sharp: true });
  put(() => person(r, { kind: 'casual', coat: '#6d8a52', pants: '#3e3a36', hat: '#c7493a' }), -6.2, 7.6, { sharp: true });
  put(() => props.bench(), 3.6, 4.2);
  put(() => props.lamp(3.2), 1.2, 4);
  // ---- 숲: 단풍·은행·소나무·덤불·바위 무리(산책로는 비움) ------------------------------------------------------------
  const kinds = [
    () => tree(r, { h: 6.4 + r(), leaf: '#c4552f', accents: ['#e09a3a', '#7d2a20'] }),
    () => tree(r, { h: 6.8 + r(), leaf: '#d9a33a', accents: ['#c4552f'], slim: 0.85 }),
    () => pine(r, { h: 7 + r() }),
    () => tree(r, { h: 5.8, leaf: '#b8873a', accents: ['#6d7a44', '#c4552f'] }),
  ];
  let n = 0;
  for (let gz = 1; gz <= 12; gz += 3.2) for (let gx = -17; gx <= 17; gx += 4.3) {
    const x = gx + (r() - 0.5) * 2.4, z = gz + (r() - 0.5) * 1.6;
    if (!free(x, z, 3) || (x > -12 && x < 11 && z < 6.5) || (x > -7 && x < 10)) continue;   // 전망 마당과 타워 앞은 비움
    const k = (n++) % 4, s = 0.8 + r() * 0.35;
    put(() => { const [p, f] = kinds[k](); return [p.map(([a, b]) => [a * s, b * s]), f]; }, x, z, { slotted: true, sway: 0.6 });
    if (r() < 0.7) put(() => (r() < 0.5 ? bush(r, { w: 2.6, leaf: '#6f7a44', accent: '#d9a33a' }) : rock(r, { w: 1.7, moss: '#7d8a4a' })), x + 1.9, z + 1.1, { sway: 0.3 });
  }
  const zb = H.zBot;
  put(() => tree(r, { h: 9, leaf: '#c4552f', accents: ['#e09a3a'] }), 12.5, zb + 1.5, { slotted: true, sway: 0.5 });
  put(() => bush(r, { w: 4.6, leaf: '#7a6a3a', accent: '#c4552f' }), 3, zb + 0.8);

  fallers(H, { n: 14, kind: 'maple', colors: ['#c4552f', '#d9a33a', '#e09a3a'], area: { x0: -16, x1: 16, z0: -4, z1: 10 }, top: 8, seed: 21 });
  flyers(H, { n: 3, y: [9, 12], z: [-12, -6], seed: 22 });
}
