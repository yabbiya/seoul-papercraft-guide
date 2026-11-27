// js/life.js — 디오라마 안의 작은 생명: 떨어지는 잎(은행·단풍), 날아가는 새(까치), 물결
// 스킬 규칙: 작고 느리게, 종이로. 떨어지는 잎은 접힌 자국을 축으로 흔들리며(가로 폭 = cos) 내려와 바닥에 잠시 머문다.
// 새는 옆모습으로 날고, 날갯짓은 접힘 각도 하나로 표현한다(크기 변화 없음). 장면이 펼쳐졌을 때만 보인다.
import * as P2 from '../papercraft/lib/paperkit-2d.js';

const LEAF = {
  ginkgo: (g, s) => { g.beginPath(); g.moveTo(0, 0); g.lineTo(-0.9 * s, -0.8 * s); g.quadraticCurveTo(0, -1.25 * s, 0.9 * s, -0.8 * s); g.closePath(); g.fill(); },
  maple: (g, s) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i / 10) * Math.PI * 2, rr = (i % 2 ? 0.45 : 1) * s; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr - 0.2 * s); } g.closePath(); g.fill(); },
  petal: (g, s) => { g.beginPath(); g.ellipse(0, 0, 0.7 * s, 0.4 * s, 0, 0, Math.PI * 2); g.fill(); },
};

/** 떨어지는 잎. area: { x0, x1, z0, z1 }, top: 시작 높이 */
export function fallers(H, { n = 12, colors = ['#e2b13c'], kind = 'ginkgo', area, top = 9, size = 0.22, seed = 3 } = {}) {
  const r = P2.rng(seed), f = LEAF[kind] || LEAF.petal;
  const spawn = (o, first) => Object.assign(o, { x: area.x0 + r() * (area.x1 - area.x0), z: area.z0 + r() * (area.z1 - area.z0), y: first ? r() * top : top + r() * 2, ph: r() * 6.28, spin: r() * 6.28, vs: 0.55 + r() * 0.35, rest: 0, col: colors[Math.floor(r() * colors.length)] });
  const L = Array.from({ length: n }, () => spawn({}, true));
  H.life.push({
    update(dt) {
      for (const o of L) {
        if (o.rest > 0) { o.rest -= dt; if (o.rest <= 0) spawn(o, false); continue; }
        o.ph += dt * 1.6; o.spin += dt * 2.4; o.y -= o.vs * dt; o.x += Math.sin(o.ph) * 0.5 * dt + 0.15 * dt;
        if (o.y <= 0.02) { o.y = 0.02; o.rest = 1.5 + r() * 2.5; }
      }
    },
    over(g, { proj, S, open }) {
      if (open < 0.7) return;
      for (const o of L) {
        const [sx, sy, k] = proj(o.x, o.y, o.z), s = size * S * k;
        const fade = o.rest > 0 ? Math.min(1, o.rest / 0.8) : 1;   // 바닥에서 쉬다가 작아지며 사라짐
        g.setTransform(Math.cos(o.spin) * (o.rest > 0 ? 1 : 1), Math.sin(o.ph) * 0.3, 0, o.rest > 0 ? 0.55 : 1, sx, sy);
        g.globalAlpha = 1;
        g.fillStyle = P2.shade(o.col, -0.35); f(g, s * fade * 1.08);
        g.fillStyle = o.col; f(g, s * fade);
      }
    },
  });
}

/** 날아가는 새(까치: 짙은 남색 몸 + 크림색 배). 화면 왼쪽에서 오른쪽(또는 반대)으로 천천히 지나간다. */
export function flyers(H, { n = 3, y = [7, 10], z = [-10, -2], speed = 2.6, body = '#2d3446', belly = '#efe3c8', seed = 5 } = {}) {
  const r = P2.rng(seed);
  const span = () => H.halfAt(-6) + 6;
  const B = Array.from({ length: n }, (_, i) => ({ x: -span() + r() * span() * 2, y: y[0] + r() * (y[1] - y[0]), z: z[0] + r() * (z[1] - z[0]), dir: i % 2 ? -1 : 1, ph: r() * 6.28, v: speed * (0.8 + r() * 0.4) }));
  H.life.push({
    update(dt) { for (const b of B) { b.x += b.dir * b.v * dt; b.ph += dt * 7; b.y += Math.sin(b.ph * 0.15) * 0.15 * dt; if (Math.abs(b.x) > span()) b.x = -b.dir * span(); } },
    over(g, { proj, S, open }) {
      if (open < 0.85) return;
      for (const b of B) {
        const [sx, sy, k] = proj(b.x, b.y, b.z), s = 0.55 * S * k, w = Math.sin(b.ph);   // 날개 접힘 각도
        g.setTransform(b.dir, 0, 0, 1, sx, sy);
        g.fillStyle = body;
        g.beginPath(); g.moveTo(-0.2 * s, 0); g.lineTo(-1.25 * s, -0.12 * s); g.lineTo(-1.2 * s, 0.12 * s); g.closePath(); g.fill();   // 긴 꼬리
        g.beginPath(); g.ellipse(0, 0, 0.55 * s, 0.22 * s, 0, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.ellipse(0.55 * s, -0.08 * s, 0.2 * s, 0.17 * s, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = belly; g.beginPath(); g.ellipse(0.05 * s, 0.08 * s, 0.32 * s, 0.1 * s, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = P2.shade(body, 0.12);
        g.beginPath(); g.moveTo(-0.15 * s, -0.05 * s); g.lineTo(0.3 * s, -0.05 * s); g.lineTo(0.0, -0.05 * s - 0.75 * s * w); g.closePath(); g.fill();
        g.fillStyle = belly; g.beginPath(); g.ellipse(0.05 * s, -0.05 * s - 0.45 * s * w, 0.12 * s, 0.07 * s * Math.abs(w) + 0.01, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#d9a33a'; g.beginPath(); g.moveTo(0.72 * s, -0.1 * s); g.lineTo(0.92 * s, -0.06 * s); g.lineTo(0.72 * s, -0.02 * s); g.closePath(); g.fill();
      }
    },
  });
}

/** 물 위 잔물결: 짧은 크림색 호가 천천히 생겼다 사라진다. at(): 물 위 임의의 점 [x, z] */
export function ripples(H, { n = 14, at, color = '#eef0e0', seed = 8 } = {}) {
  const r = P2.rng(seed);
  const R = Array.from({ length: n }, () => { const [x, z] = at(r); return { x, z, t: r() * 3 }; });
  H.life.push({
    update(dt) { for (const o of R) { o.t += dt; if (o.t > 3) { const [x, z] = at(r); Object.assign(o, { x, z, t: 0 }); } } },
    under(g, { proj, S, open }) {
      if (open < 0.3) return;
      g.strokeStyle = color; g.lineCap = 'round';
      for (const o of R) {
        const [sx, sy, k] = proj(o.x, 0, o.z), u = o.t / 3, rad = (0.3 + u * 0.9) * S * k;
        g.globalAlpha = 0.55 * Math.sin(u * Math.PI) * open; g.lineWidth = Math.max(1, 0.07 * S * k);
        g.setTransform(1, 0, 0, 0.42, sx, sy); g.beginPath(); g.arc(0, 0, rad, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
      }
    },
  });
}
