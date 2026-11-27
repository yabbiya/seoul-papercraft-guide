// js/diorama.js — 한 페이지에 여러 개 넣을 수 있는 종이 디오라마 엔진
//
// papercraft 스킬의 templates/popup-2d/harness-2d.js에서 투영·카드 스프라이트·그림자·틸트시프트·경첩 스프링을
// 그대로 가져오고, "전체 화면 1장 + 걷는 주인공" 전제만 바꿨다.
//   - 캔버스를 인자로 받는다(한 페이지에 5개).
//   - 크기는 창이 아니라 담는 상자(CSS aspect-ratio)에서 읽는다.
//   - 조각 인쇄를 build() 안에서 시간 분할로 처리한다(한 번에 ~8ms만 쓰고 다음 프레임에 양보).
//   - 루프를 스스로 돌리지 않는다. main.js가 화면에 보이는 디오라마의 frame(dt)만 호출한다.
//   - 주인공·걷기·사운드는 뺐다(장소 소개 페이지라 필요 없음).
//
// 투영: 월드 (x, y, z) -> 화면 (CX + S k x, CY + S k (z sinP - y cosP)), k = D / (D - z cosP), z는 보는 사람 쪽.
// 카드는 보는 사람 쪽으로 접혀 눕는다(phi = (1 - p) * 90deg). 접힌 더미에서 가장 먼 카드가 맨 위라 먼저 일어선다.
import * as P2 from '../papercraft/lib/paperkit-2d.js';
import { FlapSpring, windSway } from '../papercraft/lib/paper-motion.js';

const REDUCED = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
// 메인 스레드 양보: setTimeout(0)은 탭이 가려지면 1초 단위로 늘어지므로 MessageChannel을 쓴다
const tick = (() => {
  if (globalThis.scheduler?.yield) return () => globalThis.scheduler.yield();
  const ch = new MessageChannel(), q = [];
  ch.port1.onmessage = () => q.shift()?.();
  return () => new Promise((r) => { q.push(r); ch.port2.postMessage(0); });
})();

export function createDiorama({ canvas, view = {}, light = [-0.7, 1.1, 0.4], grade = 'saturate(1.15) contrast(1.06)',
  ground = '#d9d2c2', shadow = '#6e3010', kraft = '#c9a77c', vignette = 0.07 } = {}) {
  const VIEW = { pitch: 40, dist: 70, across: 30, focus: 0.56, band: 0.34, ramp: 0.32, maxBlur: 8, ...view };
  const sinP = Math.sin(VIEW.pitch * Math.PI / 180), cosP = Math.cos(VIEW.pitch * Math.PI / 180);
  const L = (() => { const n = Math.hypot(...light); return light.map((v) => v / n); })();
  const cv = canvas, g = cv.getContext('2d');
  const DPR = () => Math.min(window.devicePixelRatio || 1, 2);

  // ---- 프레임: 상자 크기에서 읽는다. 세계는 처음 크기로 한 번 만들고, 이후 크기 변화는 다시 비율만 맞춘다 ----------
  const box0 = cv.getBoundingClientRect();
  const W0 = Math.max(320, Math.round(box0.width * DPR())), H0 = Math.max(200, Math.round(box0.height * DPR()));
  // 프레임 폭(월드 단위, z = 0 기준). 세로형 상자(모바일)에서는 폭을 좁혀 명소를 크게 보이고, 남는 세로 공간으로 앞뒤 깊이를 더 보여 준다.
  const A = W0 / H0, FW = A < 1 ? (VIEW.acrossTall ?? 21) : VIEW.across;
  if (A < 1) VIEW.focus = VIEW.focusTall ?? VIEW.focus + 0.07;   // 세로형은 아래쪽 빈 땅이 길어지므로 장면 중심을 조금 내린다
  let S = 1, CX = 0, CY = 0;
  function resize() {
    const b = cv.getBoundingClientRect();
    const w = Math.max(2, Math.round(b.width * DPR())), h = Math.max(2, Math.round(w / A));
    if (w === cv.width && h === cv.height) return false;
    cv.width = w; cv.height = h; S = w / FW; CX = w / 2; CY = VIEW.focus * h;
    return true;
  }
  cv.width = W0; cv.height = H0; S = W0 / FW; CX = W0 / 2; CY = VIEW.focus * H0;
  const depthK = (z) => VIEW.dist / (VIEW.dist - z * cosP);
  const proj = (x, y, z) => { const k = depthK(z); return [CX + x * S * k, CY + (z * sinP - y * cosP) * S * k, k]; };
  const S0 = S, SHORT0 = Math.min(W0, H0);
  const BLUR = VIEW.maxBlur * (SHORT0 / 1080);           // 초점 띠 밖 최대 흐림(px, 이 크기 기준)
  const Q = Math.min(48, Math.max(16, S0 * 1.25));       // 인쇄 해상도: 화면 크기에 가깝게(크게 인쇄 후 축소하면 흰 테두리가 생김)
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
  const blurAt = (fy) => { const d = Math.max(0, Math.abs(fy - VIEW.focus) - VIEW.band / 2); return BLUR * Math.min(1, d / VIEW.ramp); };
  const zAt = (fy) => { const v = (fy * H0 - CY) / S0; return v * VIEW.dist / (sinP * VIEW.dist + v * cosP); };
  const zTop = zAt(0), zBot = zAt(1), halfAt = (z) => FW / 2 / depthK(z);
  let sheet = null;

  // ---- 인쇄된 바닥 한 장(프레임보다 크게) ----------------------------------------------------------------------------
  const GX0 = -Math.ceil(halfAt(zTop) + 6), GX1 = -GX0, GZ0 = Math.floor(zTop - 6), GZ1 = Math.ceil(zBot + 5), GQ = Math.min(20, Q);
  let groundDraw = null, groundSheet = null, groundLayer = null;
  function paintGround() {
    const rnd = P2.rng(31);
    const c = mk((GX1 - GX0) * GQ, (GZ1 - GZ0) * GQ), x = c.getContext('2d'), W = c.width, H = c.height;
    const X = (wx) => (wx - GX0) * GQ, Z = (wz) => (wz - GZ0) * GQ;
    x.fillStyle = ground; x.fillRect(0, 0, W, H);
    const washes = (cols, a0 = 1) => {
      for (const [n, r0, r1, a] of [[40, 8, 20, 0.3], [140, 2.5, 7, 0.2], [420, 0.5, 1.6, 0.12]]) for (let i = 0; i < n; i++) {
        const px = rnd() * W, py = rnd() * H, r = (r0 + rnd() * (r1 - r0)) * GQ, col = cols[Math.floor(rnd() * cols.length)];
        const gr = x.createRadialGradient(px, py, 0, px, py, r);
        gr.addColorStop(0, P2.rgba(col, a * a0 * 0.6)); gr.addColorStop(0.78, P2.rgba(col, a * a0)); gr.addColorStop(0.9, P2.rgba(P2.shade(col, -0.15), a * a0 * 1.2)); gr.addColorStop(1, P2.rgba(col, 0));
        x.fillStyle = gr; x.fillRect(px - r, py - r, 2 * r, 2 * r);
      }
    };
    // 어떤 방향이든 휘어지는 띠(길, 물길): 가장자리를 흔들어 찢은 종이처럼
    const band = (pts, w, col, { jitter = 0.18, seed = 5 } = {}) => {
      const r = P2.rng(seed), L2 = [], R2 = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
        const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l;
        const wl = w / 2 * (1 + (r() - 0.5) * jitter), wr = w / 2 * (1 + (r() - 0.5) * jitter);
        L2.push([pts[i][0] + nx * wl, pts[i][1] + nz * wl]); R2.push([pts[i][0] - nx * wr, pts[i][1] - nz * wr]);
      }
      x.fillStyle = col; x.beginPath();
      [...L2, ...R2.reverse()].forEach(([wx, wz], i) => (i ? x.lineTo(X(wx), Z(wz)) : x.moveTo(X(wx), Z(wz))));
      x.closePath(); x.fill();
    };
    const drifts = (fn, { n = 9000, inside = 0.55, outside = 0.02, threshold = 0.6 } = {}) => {
      const mask = P2.tileNoise(128, 7, rnd), at = (px, py) => mask[(Math.floor(py / H * 128) & 127) * 128 + (Math.floor(px / W * 128) & 127)];
      for (let k = 0; k < n; k++) { const px = rnd() * W, py = rnd() * H; if (rnd() > (at(px, py) > threshold ? inside : outside)) continue; fn(px, py); }
    };
    if (groundDraw) groundDraw({ x, W, H, GQ, X, Z, GX0, GX1, GZ0, GZ1, rnd, washes, band, drifts });
    x.globalCompositeOperation = 'multiply'; x.fillStyle = x.createPattern(sheet, 'repeat'); x.fillRect(0, 0, W, H);
    groundSheet = c; groundLayer = null;
  }
  function buildGroundLayer() {   // 바닥을 깊이 띠 160개로 나눠 원근 투영(한 크기에 한 번), 행마다 틸트시프트
    const c = mk(cv.width, cv.height), x = c.getContext('2d');
    x.fillStyle = ground; x.fillRect(0, 0, c.width, c.height);
    if (groundSheet) {
      x.imageSmoothingQuality = 'medium'; x.filter = grade;
      const N = 160, dz = (GZ1 - GZ0) / N;
      for (let i = 0; i < N; i++) {
        const z0 = GZ0 + i * dz, z1 = z0 + dz, [, y0] = proj(0, 0, z0), [, , k] = proj(0, 0, (z0 + z1) / 2), [, y2] = proj(0, 0, z1);
        x.drawImage(groundSheet, 0, (z0 - GZ0) * GQ, groundSheet.width, dz * GQ, CX + GX0 * S * k, y0, (GX1 - GX0) * S * k, y2 - y0 + 0.75);
      }
      x.filter = 'none';
    }
    const b = mk(cv.width, cv.height), bx = b.getContext('2d');
    bx.filter = `blur(${BLUR * cv.width / W0}px)`; bx.drawImage(c, 0, 0); bx.filter = 'none';
    bx.globalCompositeOperation = 'destination-in';
    const gr = bx.createLinearGradient(0, 0, 0, cv.height);
    for (let i = 0; i <= 24; i++) gr.addColorStop(i / 24, `rgba(0,0,0,${BLUR > 0 ? blurAt(i / 24) / BLUR : 0})`);
    bx.fillStyle = gr; bx.fillRect(0, 0, cv.width, cv.height);
    x.drawImage(b, 0, 0);
    groundLayer = c;
  }

  // ---- 조각: 인쇄된 카드 + 스프라이트(흐린 인쇄본, 어두운 사본, 크라프트 뒷면, 부드러운 그림자) -----------------------
  const pieces = [], jobs = [], decks = [], life = [];
  let rnd = P2.rng(31);
  /** piece(spec, opts): spec = [pts, paint] 또는 그것을 돌려주는 함수(인쇄 직전에 계산: 무거운 외곽선 추적도 나눠 처리).
   *  opts: x, z, y, yaw, sway(0-1), seed, slotted(교차 십자 나무), sharp(흐림 없음), float(바닥에 닿지 않음), bob, reflect */
  function piece(spec, { x = 0, z = 0, y = 0, seed = pieces.length * 7 + 3, sway = 0, yaw = 0, slotted = false, sharp = false, holes = null, float = false, bob = 0, reflect = false } = {}) {
    const p = { id: pieces.length, x, z, y, sway, slotted, yaw, float, bob, reflect, cy: Math.cos(yaw), jit: rnd() * 0.04, ready: false,
      spring: new FlapSpring({ p: 0, size: 0.3 }), wait: 0, pending: false };
    pieces.push(p);
    jobs.push(() => {
      const [pts, paint] = typeof spec === 'function' ? spec() : spec;
      const pr = P2.printCard(pts, { pxPerUnit: Q, sheet, seed, holes, paint: (P) => {
        paint(P);
        P.draw((gg) => { const gr = gg.createLinearGradient(0, P.box.y0, 0, P.box.y0 + 0.4); gr.addColorStop(0, 'rgba(60,34,14,0.14)'); gr.addColorStop(1, 'rgba(60,34,14,0)'); gg.fillStyle = gr; gg.fillRect(P.box.x0 - 1, P.box.y0 - 1, P.box.w + 2, 1.4); });
        P.rim({ width: 0.08, skip: (x0, y0, x1, y1) => Math.abs(y0 - P.box.y0) < 1e-6 && Math.abs(y1 - P.box.y0) < 1e-6 }); // 바닥선은 접힘선: 테두리 없음
      } });
      const q = pr.pxPerUnit, bx = pr.box, [, by0, k0] = proj(x, y, z);
      const fy = (by0 - bx.h * 0.5 * cosP * S0 * k0) / H0;
      const blur = sharp ? 0 : blurAt(fy) * q / (S0 * k0), pad = Math.ceil(blur * 2 + 4);
      const img = mk(pr.canvas.width + 2 * pad, pr.canvas.height + 2 * pad);
      { const c = img.getContext('2d'); c.filter = (blur > 0.4 ? `blur(${blur}px) ` : '') + grade; c.drawImage(pr.canvas, pad, pad); }
      const tint = (src, col) => { const c = mk(src.width, src.height), xx = c.getContext('2d'); xx.drawImage(src, 0, 0); xx.globalCompositeOperation = 'source-in'; xx.fillStyle = col; xx.fillRect(0, 0, c.width, c.height); return c; };
      const dark = tint(img, '#2a1608');
      const back = tint(img, P2.mix(pr.mean || kraft, kraft, 0.6));
      { const xx = back.getContext('2d'); xx.globalCompositeOperation = 'multiply'; xx.fillStyle = xx.createPattern(sheet, 'repeat'); xx.fillRect(0, 0, back.width, back.height); xx.globalCompositeOperation = 'destination-in'; xx.drawImage(img, 0, 0); }
      const sb = Math.max(1.5, 0.05 * bx.h * q / 2) + blur / 2, sp = Math.ceil(sb * 2 + 3);
      const shadowImg = mk(pr.canvas.width / 2 + 2 * sp, pr.canvas.height / 2 + 2 * sp);
      { const xx = shadowImg.getContext('2d'); xx.filter = `blur(${sb}px)`; xx.drawImage(pr.canvas, sp, sp, pr.canvas.width / 2, pr.canvas.height / 2); xx.filter = 'none'; xx.globalCompositeOperation = 'source-in'; xx.fillStyle = shadow; xx.fillRect(0, 0, shadowImg.width, shadowImg.height); }
      Object.assign(p, { box: bx, q, pad, img, dark, back, shadow: shadowImg, sp, ready: true });
      p.spring = new FlapSpring({ p: 0, size: Math.min(1, bx.h / 12) });
    });
    return p;
  }

  // ---- 그리기 -------------------------------------------------------------------------------------------------------
  let t = 0;
  const wrap = (d) => Math.max(0, (d + 0.3) / 1.3);
  let pool = null;
  function drawShadow(s) {
    const { p, phi, bx, by } = s, open01 = Math.min(1, Math.max(0, p.spring.p)); if (open01 < 0.02) return;
    const a = -Math.cos(phi) * L[0] / L[1], bz = Math.sin(phi) - Math.cos(phi) * L[2] / L[1], qs = p.q / 2, sp = p.sp, { box } = p, Sk = s.s;
    const AA = Sk * p.cy / qs, Cc = -Sk * a / qs, Dd = -Sk * sinP * bz / qs;
    g.globalAlpha = 0.5 * open01;
    g.setTransform(AA, 0, Cc, Dd, bx + Sk * p.cy * box.x0 + Sk * a * box.y1 - sp * AA - sp * Cc, by + Sk * sinP * bz * box.y1 - sp * Dd);
    g.drawImage(p.shadow, 0, 0);
  }
  function drawContact(s) {
    const o = Math.min(1, Math.max(0, s.p.spring.p)); if (o < 0.05) return;
    const w = s.p.box.w * s.s * s.p.cy * 0.52, h = Math.max(2, 0.4 * s.s * sinP), cx = s.bx + s.s * s.p.cy * (s.p.box.x0 + s.p.box.x1) / 2 + w * 0.1;
    g.setTransform(w, 0, 0, h, cx, s.by); g.globalAlpha = 0.68 * o; g.drawImage(pool, -1, -1, 2, 2);
  }
  function drawReflection(s) {
    const { p, k, bx, by } = s, o = Math.min(1, Math.max(0, p.spring.p)); if (o < 0.05 || k <= 0) return;
    const { box, q, pad } = p, Sk = s.s, sx = Sk * p.cy;
    g.globalAlpha = 0.22 * o;
    g.setTransform(sx / q, 0, 0, -k * Sk * 0.7 / q, bx + sx * box.x0 - pad * sx / q, by + k * Sk * 0.7 * box.y1 + k * pad * Sk * 0.7 / q);
    g.drawImage(p.dark, 0, 0);
  }
  const openness = () => { let s = 0, n = 0; for (const p of pieces) { s += Math.min(1, Math.max(0, p.spring.p)); n++; } return n ? s / n : 0; };
  function render() {
    if (resize() || !groundLayer) buildGroundLayer();
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.imageSmoothingQuality = 'medium';
    g.drawImage(groundLayer, 0, 0);
    const o = openness();
    for (const l of life) if (l.under) { g.save(); l.under(g, { proj, S, t, open: o }); g.restore(); }
    const st = pieces.filter((p) => p.ready).map((p) => {
      const sway = p.sway && !REDUCED ? windSway(t, p.x, p.z, { amp: 1.4 * p.sway, heroHeight: 3.2 }) : 0;
      const phi = (1 - p.spring.p) * Math.PI / 2 + sway * Math.min(1, p.spring.p);
      const y = (p.y || 0) + (p.bob && !REDUCED ? Math.sin(t * 1.3 + p.jit * 150) * p.bob : 0);
      const [bx, by, k] = proj(p.x, y, p.z);
      return { p, phi, k: Math.cos(phi + VIEW.pitch * Math.PI / 180), bx, by, s: S * k };
    });
    for (const s of st) if (s.p.reflect) drawReflection(s);
    for (const s of st) if (!(s.p.y > 0.01) && !s.p.float) drawShadow(s);
    for (const s of st) if (!(s.p.y > 0.01) && !s.p.float) drawContact(s);
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
    for (const d of decks) if (d.shadow) { g.save(); d.shadow(); g.restore(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; }
    const flat = st.filter((s) => s.k <= 0).sort((a, b) => b.p.z - a.p.z), up = st.filter((s) => s.k > 0).sort((a, b) => a.p.z - b.p.z);
    const order = [...flat, ...up];
    for (const d of decks) { const at = order.findIndex((s) => !s.deck && s.k > 0 && s.p.z > d.z + 1e-3); order.splice(at < 0 ? order.length : at, 0, { deck: d }); }
    for (const s of order) {
      if (s.deck) { g.save(); s.deck.draw(); g.restore(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; continue; }
      if (s.p.y > 0.01 && !s.p.float) { drawShadow(s); drawContact(s); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; }
      const { p, phi, k, bx, by } = s, { box, q, pad } = p, Sk = s.s, sx = Sk * p.cy;
      if (Math.abs(k) < 0.004) continue;
      const front = k > 0, nL = front ? -Math.sin(phi) * L[1] + Math.cos(phi) * L[2] * p.cy - Math.sin(p.yaw) * L[0] : Math.sin(phi) * L[1] - Math.cos(phi) * L[2];
      const lit = Math.min(1, 0.62 + 0.3 * wrap(nL) + 0.12 * Math.max(0, k));
      const draw = (scaleX, darkK) => {
        g.setTransform(sx * scaleX / q, 0, 0, k * Sk / q, bx + sx * scaleX * box.x0 - pad * sx * scaleX / q, by - k * Sk * box.y1 - k * pad * Sk / q);
        g.drawImage(front ? p.img : p.back, 0, 0);
        const a = Math.min(0.9, (1 - lit) * 0.9 + darkK); if (a > 0.005) { g.globalAlpha = a; g.drawImage(p.dark, 0, 0); g.globalAlpha = 1; }
      };
      draw(1, 0);
      if (p.slotted && front && k > 0.2) draw(0.16, 0.22);   // 십자로 끼운 나무의 옆판(거의 옆면으로 보이는 쪽)
    }
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
    for (const l of life) if (l.over) { g.save(); l.over(g, { proj, S, t, open: o }); g.restore(); }
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
    const vg = g.createRadialGradient(cv.width / 2, cv.height / 2, cv.height * 0.45, cv.width / 2, cv.height / 2, cv.height);
    vg.addColorStop(0, 'rgba(42,23,11,0)'); vg.addColorStop(1, `rgba(42,23,11,${vignette})`); g.fillStyle = vg; g.fillRect(0, 0, cv.width, cv.height);
  }

  // ---- 접기 / 펼치기 -------------------------------------------------------------------------------------------------
  let open = false, cycleT = -1, frames = 0, ready = false, building = null;
  function setOpen(o) {
    open = o;
    const zs = pieces.map((p) => p.z), zMin = Math.min(...zs), zMax = Math.max(...zs);
    for (const p of pieces) {   // 펼칠 때는 먼 카드부터(접힌 더미의 맨 위), 접을 때는 가까운 카드부터
      const k = (p.z - zMin) / Math.max(1e-6, zMax - zMin);
      p.wait = 0.08 + (o ? k * 0.9 : (1 - k) * 0.45) + p.jit; p.pending = true;
    }
  }
  /** 클릭 한 번: 접혔다가(약 1.3초) 다시 펼쳐진다. 진행 중이면 무시. */
  function cycle() {
    if (!ready || cycleT >= 0) return false;
    setOpen(false); cycleT = REDUCED ? 0.6 : 1.45; return true;
  }
  function update(dt) {
    t += dt;
    if (cycleT >= 0) { cycleT -= dt; if (cycleT < 0) setOpen(true); }
    for (const p of pieces) {
      if (p.pending) { p.wait -= dt; if (p.wait <= 0) { p.pending = false; if (REDUCED) p.spring.reset(open ? 1 : 0); else p.spring.set(open ? 1 : 0); } }
      p.spring.step(dt);
    }
    for (const l of life) if (l.update) l.update(dt, t);
  }

  /** 시간 분할 빌드: 바닥, 조각을 ~8ms씩 나눠 인쇄하고 브라우저에 양보한다. */
  function build() {
    if (building) return building;
    building = (async () => {
      const T0 = performance.now();
      sheet = P2.paperSheet({ size: 384, color: '#fbf4e8', seed: 9 });
      pool = (() => { const c = mk(64, 64), x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, P2.rgba(shadow, 0.9)); gr.addColorStop(0.55, P2.rgba(shadow, 0.45)); gr.addColorStop(1, P2.rgba(shadow, 0)); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return c; })();
      await tick();
      paintGround(); await tick();
      let s = performance.now();
      for (const job of jobs) { job(); if (performance.now() - s > 8) { await tick(); s = performance.now(); } }
      jobs.length = 0; ready = true;
      H.buildMs = Math.round(performance.now() - T0);
      render();      // 접힌 상태(크라프트 뒷면)로 한 번 그려 둔다
      return H;
    })();
    return building;
  }

  const H = {
    P2, g, proj, view: VIEW, L, zTop, zBot, zAt, halfAt, Q, mk, grade, decks, life, piece,
    printGround(fn) { groundDraw = fn; },
    get rnd() { return rnd; }, reseed: (n) => { rnd = P2.rng(n); return rnd; },
    get sheet() { return sheet; },
    get ready() { return ready; }, get open() { return open; }, get frames() { return frames; }, get pieces() { return pieces.length; },
    get busy() { return cycleT >= 0; }, get time() { return t; },
    build, setOpen, cycle, buildMs: 0,
    /** main.js가 화면에 보일 때만 부른다: 상태를 dt만큼 진행하고 한 장 그린다. */
    frame(dt) { if (!ready) return; update(Math.min(0.05, Math.max(0, dt))); render(); frames++; },
    /** 검증용: 시각과 상관없이 고정 스텝으로 진행 */
    step(sec, fps = 60) { for (let i = 0; i < Math.round(sec * fps); i++) update(1 / fps); render(); frames++; },
  };
  return H;
}
