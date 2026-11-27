// js/main.js — 디오라마 5개의 지연 생성과 화면 밖 정지
// 1) 빌드: 디오라마가 뷰포트에서 화면 한 장 거리 안으로 들어오면(rootMargin 100%) 장면 코드를 불러와 종이를 인쇄한다.
//    빌드는 한 번에 하나씩 줄 세워 처리해서, 여러 개가 동시에 메인 스레드를 잡지 않게 한다.
// 2) 렌더: 실제로 화면에 보이는 디오라마만 frame(dt)를 호출한다. 보이는 게 하나도 없으면 requestAnimationFrame 자체를 멈춘다.
// 3) 처음 충분히 보이면(35%) 종이가 일어선다. 클릭·Enter·Space로 접혔다가 다시 펼쳐진다.
import { createDiorama } from './diorama.js';

const items = [...document.querySelectorAll('[data-diorama]')].map((el) => ({
  id: el.dataset.diorama, el, canvas: el.querySelector('canvas'), H: null, state: 'idle', visible: false, seen: false, opened: false, error: null,
}));

let queue = Promise.resolve(), gen = 0;   // gen: 가로↔세로 전환 때마다 올려서, 그 전에 시작한 빌드 결과는 버린다
function requestBuild(it) {
  if (it.state !== 'idle') return;
  it.state = 'queued';
  const myGen = gen;
  queue = queue.then(async () => {
    if (myGen !== gen) return;
    it.state = 'building'; it.el.classList.add('is-building');
    try {
      const scene = await import(`./scenes/${it.id}.js`);
      const H = createDiorama({ canvas: it.canvas, ...scene.options });
      scene.build(H);
      await H.build();
      if (myGen !== gen) return;
      it.H = H;
      it.state = 'ready'; it.el.classList.remove('is-building'); it.el.classList.add('is-ready');
      maybeOpen(it); ensureLoop();
    } catch (e) {
      it.state = 'error'; it.error = String(e && e.stack || e); it.el.classList.add('is-error');
      console.error(`[diorama:${it.id}] 빌드 실패`, e);
    }
  });
}
function maybeOpen(it) { if (it.state === 'ready' && it.seen && !it.opened) { it.opened = true; it.H.setOpen(true); } }

// ---- 관찰자: 가까워지면 빌드, 보이면 렌더 ----------------------------------------------------------------------
const nearIO = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) requestBuild(items.find((i) => i.el === e.target)); }, { rootMargin: '100% 0px 100% 0px' });
const visIO = new IntersectionObserver((es) => {
  for (const e of es) {
    const it = items.find((i) => i.el === e.target);
    it.visible = e.isIntersecting;
    it.el.classList.toggle('is-visible', it.visible);
    if (e.intersectionRatio >= 0.35) { it.seen = true; maybeOpen(it); }
  }
  ensureLoop();
}, { threshold: [0, 0.35] });
for (const it of items) { nearIO.observe(it.el); visIO.observe(it.el); }

// ---- 상자 비율이 가로형↔세로형으로 바뀌면(화면 회전·창 크기) 그 비율로 다시 오린다 ---------------------------------------
// 종이 세계는 처음 상자 비율로 한 번 만들기 때문에, 비율이 바뀐 채로 늘이면 그림이 찌그러진다.
matchMedia('(max-width: 640px)').addEventListener('change', () => {
  gen++;
  for (const it of items) {
    it.H = null; it.state = 'idle'; it.opened = false; it.error = null;
    it.el.classList.remove('is-building', 'is-ready', 'is-error', 'was-used');
    nearIO.unobserve(it.el); nearIO.observe(it.el);   // 다시 관찰하면 가까운 것부터 빌드 요청이 다시 들어온다
  }
});

// ---- 하나의 루프: 보이는 디오라마만 진행·그리기, 없으면 루프 정지 --------------------------------------------------
// ?timerloop: 검증용. 창이 가려진 미리보기에서는 requestAnimationFrame이 돌지 않으므로 타이머로 대신 돌린다.
const nextFrame = new URLSearchParams(location.search).has('timerloop') ? (cb) => setTimeout(() => cb(performance.now()), 16) : (cb) => requestAnimationFrame(cb);
let raf = 0, last = 0, loopRuns = 0;
function ensureLoop() {
  if (raf || !items.some((i) => i.visible && i.state === 'ready')) return;
  last = performance.now(); loopRuns++; raf = nextFrame(loop);
}
function loop(now) {
  const dt = (now - last) / 1000; last = now;
  let any = false;
  for (const it of items) if (it.visible && it.state === 'ready') { it.H.frame(dt); any = true; }
  raf = any ? nextFrame(loop) : 0;
}

// ---- 상호작용: 누르면 접혔다가 다시 펼쳐짐 -------------------------------------------------------------------------
for (const it of items) {
  const go = () => { if (it.state !== 'ready') return; if (!it.opened) { it.opened = true; it.H.setOpen(true); return; } if (it.H.cycle()) it.el.classList.add('was-used'); };
  it.canvas.addEventListener('click', go);
  it.canvas.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
}

// ---- 검증용 정보(콘솔에서 __seoul.stats()) ------------------------------------------------------------------------
window.__seoul = {
  items,
  get looping() { return !!raf; }, get loopRuns() { return loopRuns; },
  stats: () => items.map((i) => ({ id: i.id, state: i.state, visible: i.visible, open: i.H?.open ?? false, frames: i.H?.frames ?? 0, pieces: i.H?.pieces ?? 0, buildMs: i.H?.buildMs ?? 0, error: i.error })),
  buildAll: () => Promise.all(items.map((i) => { requestBuild(i); return queue; })),
};
