/**
 * Toolkit "paint pour": streams of Van Gogh paint run down from the painting
 * in the process scene above, each landing on a toolkit pill with a splash —
 * the splash is what "writes" the pill onto the page.
 *
 * Driven by a 0..1 progress (scroll-scrubbed), so it plays in reverse too.
 */

type P = { x: number; y: number };

export const PAINTS = ["#f4d03f", "#5d86c4", "#8fb8de", "#2f5a3a", "#f0c05a", "#3f63a0", "#d6e6f2", "#c79a3e"];

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const range = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

function bez(p0: P, p1: P, p2: P, p3: P, t: number): P {
  const u = 1 - t;
  return {
    x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x,
    y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y,
  };
}

interface Stream {
  from: P;
  c1: P;
  c2: P;
  to: P;
  color: string;
  width: number;
  wobble: number;
  /** progress at which this stream lands on its pill */
  land: number;
  drops: { a: number; d: number; r: number }[];
  blot: { rx: number; ry: number; rot: number; lobes: number[] };
}

/** when (0..1) pill i of n lands */
export const landAt = (i: number, n: number) => 0.18 + (0.74 * i) / Math.max(1, n - 1);
const FLOW = 0.2; // how long a stream takes to pour

export function createPaintPour(canvas: HTMLCanvasElement, host: HTMLElement, pills: HTMLElement[]) {
  const ctx = canvas.getContext("2d");
  let streams: Stream[] = [];
  let W = 0, H = 0, dpr = 1;
  let progress = 0;

  const offset = (el: HTMLElement) => {
    let x = 0, y = 0;
    for (let n: HTMLElement | null = el; n && n !== host; n = n.offsetParent as HTMLElement | null) {
      x += n.offsetLeft;
      y += n.offsetTop;
    }
    return { x, y };
  };

  function layout() {
    if (!pills.length) return;
    W = host.clientWidth;
    let bottom = 0;
    for (const p of pills) bottom = Math.max(bottom, offset(p).y + p.offsetHeight);
    H = bottom + 120;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.style.height = `${H}px`;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);

    const rand = rng(11);
    const narrow = W < 760;
    streams = pills.map((pill, i) => {
      const o = offset(pill);
      const to = { x: o.x + pill.offsetWidth / 2, y: o.y + pill.offsetHeight / 2 };
      // all paint comes from where the painting hangs above (right side on
      // desktop, centre on phones), fanning out as it falls
      const from = { x: (narrow ? W * 0.5 : W * 0.86) + (rand() - 0.5) * 60, y: -30 };
      const c1 = { x: from.x + (rand() - 0.5) * 80, y: to.y * 0.35 };
      const c2 = { x: to.x + (rand() - 0.5) * 160, y: to.y - 140 - rand() * 80 };
      const drops = Array.from({ length: 9 + Math.floor(rand() * 6) }, () => ({
        a: rand() * Math.PI * 2,
        d: 0.7 + rand() * 1.1,
        r: 1.5 + rand() * 4,
      }));
      const lobes = Array.from({ length: 9 }, () => 0.82 + rand() * 0.3);
      return {
        from, c1, c2, to,
        color: PAINTS[i % PAINTS.length],
        width: 7 + rand() * 6,
        wobble: rand() * Math.PI * 2,
        land: landAt(i, pills.length),
        drops,
        blot: { rx: pill.offsetWidth * 0.5, ry: pill.offsetHeight * 0.66, rot: (rand() - 0.5) * 0.25, lobes },
      };
    });
    draw();
  }

  function draw() {
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    for (const s of streams) {
      const start = s.land - FLOW;
      const head = easeInOut(range(progress, start, s.land));
      if (head <= 0) continue;
      // after landing, the tail drains down into the splash
      const tail = easeOut(range(progress, s.land - FLOW * 0.25, s.land + 0.07));
      const t0 = Math.min(tail, head);

      /* the stream: a wobbling ribbon, fat at the head, thin at the tail */
      if (head - t0 > 0.002) {
        const N = 40;
        let prev: P | null = null;
        for (let k = 0; k <= N; k++) {
          const u = t0 + ((head - t0) * k) / N;
          const p = bez(s.from, s.c1, s.c2, s.to, u);
          const w = Math.sin(u * 14 + s.wobble) * 6 * (1 - u);
          const q = { x: p.x + w, y: p.y };
          if (prev) {
            const f = k / N; // 0 tail → 1 head
            ctx.strokeStyle = s.color;
            ctx.globalAlpha = 0.95;
            ctx.lineWidth = s.width * (0.35 + 0.75 * f) * (1 - tail * 0.6);
            ctx.beginPath();
            ctx.moveTo(prev.x, prev.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
          prev = q;
        }
        // glossy highlight along the ribbon
        ctx.globalAlpha = 0.35;
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        for (let k = 0; k <= 30; k++) {
          const u = t0 + ((head - t0) * k) / 30;
          const p = bez(s.from, s.c1, s.c2, s.to, u);
          const x = p.x + Math.sin(u * 14 + s.wobble) * 6 * (1 - u) - s.width * 0.2;
          if (k) ctx.lineTo(x, p.y); else ctx.moveTo(x, p.y);
        }
        ctx.stroke();
        // the drop at the front
        if (head < 1) {
          const p = bez(s.from, s.c1, s.c2, s.to, head);
          ctx.globalAlpha = 1;
          ctx.fillStyle = s.color;
          ctx.beginPath();
          ctx.ellipse(p.x, p.y + 2, s.width * 0.75, s.width, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      /* the splash: a lobed blot under the pill + droplets flung out */
      const sp = range(progress, s.land - 0.01, s.land + 0.09);
      if (sp > 0) {
        const g = easeOut(sp);
        ctx.globalAlpha = 0.13 + 0.2 * (1 - g);
        ctx.fillStyle = s.color;
        ctx.save();
        ctx.translate(s.to.x, s.to.y);
        ctx.rotate(s.blot.rot);
        ctx.beginPath();
        const L = s.blot.lobes.length;
        for (let k = 0; k <= L * 4; k++) {
          const a = (k / (L * 4)) * Math.PI * 2;
          const lobe = s.blot.lobes[Math.floor((k / 4) % L)];
          const r = lobe * (0.4 + 0.6 * g);
          const x = Math.cos(a) * s.blot.rx * r, y = Math.sin(a) * s.blot.ry * r;
          if (k) ctx.lineTo(x, y); else ctx.moveTo(x, y);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        for (const d of s.drops) {
          const reach = (s.blot.rx * 0.35 + 22) * d.d * g;
          const x = s.to.x + Math.cos(d.a) * (s.blot.rx * 0.5 + reach);
          const y = s.to.y + Math.sin(d.a) * (s.blot.ry * 0.5 + reach * 0.6) + g * g * 6; // a touch of gravity
          ctx.globalAlpha = 0.8 - 0.4 * g;
          ctx.beginPath();
          ctx.arc(x, y, d.r * (1.4 - 0.4 * g), 0, Math.PI * 2);
          ctx.fill();
        }
        // a quick ring as it hits
        if (sp < 1) {
          ctx.globalAlpha = 0.6 * (1 - sp);
          ctx.strokeStyle = s.color;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(s.to.x, s.to.y, s.blot.rx * (0.6 + sp), s.blot.ry * (0.6 + sp), 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    }
    ctx.globalAlpha = 1;
  }

  const ro = new ResizeObserver(() => layout());
  ro.observe(host);
  layout();

  return {
    set(p: number) {
      progress = clamp(p);
      draw();
    },
    layout,
    destroy() {
      ro.disconnect();
    },
  };
}
