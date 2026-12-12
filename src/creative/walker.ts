/**
 * "The creative process" scene: a top-down stick figure acting out the four
 * steps, drawn on a canvas behind the text.
 *
 *   0 → 1  Discover  walks in from the bottom-left corner, leaving footprints,
 *                    then stops and looks around
 *   1 → 2  Explore   runs around the screen, marking a dotted track and
 *                    dropping tags (ideas, inspo…)
 *   2 → 3  Craft     lays out a canvas and paints a piece, walking the strokes
 *   3 → 4  Deliver   steps back; the piece is framed, cut into formats,
 *                    shines and gets a "Delivered" tag
 *
 * Everything is a pure function of the scroll progress, so scrolling back
 * plays it in reverse. Only the idle details (looking around, the brush
 * jiggle, the cheer) use the clock.
 */

type P = { x: number; y: number };

const CREAM = "#f3ead8";
const INK = "#15110d";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const range = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
const smooth = (t: number) => t * t * (3 - 2 * t);
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const backOut = (t: number) => {
  const c = 1.7;
  return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2;
};

/* ---------- smooth paths with arc-length lookup ---------- */

function catmull(pts: P[], seg = 20): P[] {
  if (pts.length < 2) return pts.slice();
  const out: P[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(i - 1, 0)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(i + 2, pts.length - 1)];
    for (let s = 0; s < seg; s++) {
      const t = s / seg, t2 = t * t, t3 = t2 * t;
      out.push({
        x: 0.5 * (2 * p1.x + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
        y: 0.5 * (2 * p1.y + (-p0.y + p2.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3),
      });
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

class Path {
  pts: P[];
  cum: number[];
  len: number;
  /** distance along the path at each control point */
  marks: number[];
  constructor(ctrl: P[], curved = true, seg = 20) {
    this.pts = curved ? catmull(ctrl, seg) : ctrl.slice();
    this.cum = [0];
    for (let i = 1; i < this.pts.length; i++) {
      const a = this.pts[i - 1], b = this.pts[i];
      this.cum.push(this.cum[i - 1] + Math.hypot(b.x - a.x, b.y - a.y));
    }
    this.len = this.cum[this.cum.length - 1];
    this.marks = ctrl.map((_, i) => this.cum[Math.min(curved ? i * seg : i, this.cum.length - 1)]);
  }
  at(d: number): P & { a: number } {
    const { pts, cum } = this;
    if (pts.length === 1) return { ...pts[0], a: 0 };
    d = clamp(d, 0, this.len);
    let lo = 0, hi = cum.length - 1;
    while (hi - lo > 1) {
      const m = (lo + hi) >> 1;
      if (cum[m] <= d) lo = m; else hi = m;
    }
    const a = pts[lo], b = pts[hi];
    const seg = cum[hi] - cum[lo] || 1;
    const t = (d - cum[lo]) / seg;
    return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), a: Math.atan2(b.y - a.y, b.x - a.x) };
  }
  /** trace the path from 0 to d into the current canvas path */
  trace(ctx: CanvasRenderingContext2D, d: number) {
    const { pts, cum } = this;
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length && cum[i] <= d; i++) ctx.lineTo(pts[i].x, pts[i].y);
    const e = this.at(d);
    ctx.lineTo(e.x, e.y);
  }
}

/* ---------- the artwork, in art-local 0..1 units ---------- */

type Stroke = { pts: P[]; color: string; w: number; curved: boolean };

function spiral(cx: number, cy: number, r: number, turns: number): P[] {
  const out: P[] = [];
  const n = Math.round(turns * 22);
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const a = -Math.PI / 2 + t * turns * Math.PI * 2;
    const rr = r * (1 - t * 0.92);
    out.push({ x: cx + Math.cos(a) * rr, y: cy + Math.sin(a) * rr });
  }
  return out;
}

// a Van Gogh-style night: swirling sky, moon, stars, cypress, hills
const p = (x: number, y: number): P => ({ x, y });
const STROKES: Stroke[] = [
  // the big swirl and the wind rolling through the sky
  { pts: spiral(0.47, 0.3, 0.15, 1.7), color: "#8fb8de", w: 0.04, curved: false },
  { pts: [p(0.04, 0.47), p(0.28, 0.37), p(0.52, 0.48), p(0.76, 0.38), p(0.96, 0.45)], color: "#d6e6f2", w: 0.032, curved: true },
  { pts: [p(0.96, 0.53), p(0.7, 0.47), p(0.46, 0.56), p(0.22, 0.5), p(0.04, 0.56)], color: "#5d86c4", w: 0.03, curved: true },
  // moon and stars, each a little spiral of yellow
  { pts: spiral(0.83, 0.15, 0.085, 2.2), color: "#f4d03f", w: 0.05, curved: false },
  { pts: spiral(0.2, 0.13, 0.05, 1.8), color: "#f7dc6f", w: 0.03, curved: false },
  { pts: spiral(0.64, 0.1, 0.045, 1.8), color: "#f7dc6f", w: 0.028, curved: false },
  { pts: spiral(0.33, 0.2, 0.035, 1.6), color: "#fbe7a1", w: 0.024, curved: false },
  // rolling hills and the village glow
  { pts: [p(0.98, 0.66), p(0.72, 0.6), p(0.48, 0.7), p(0.24, 0.64), p(0.02, 0.72)], color: "#3f63a0", w: 0.06, curved: true },
  { pts: [p(0.34, 0.8), p(0.44, 0.78), p(0.54, 0.81), p(0.64, 0.79), p(0.74, 0.82)], color: "#f0c05a", w: 0.022, curved: true },
  { pts: [p(0.98, 0.92), p(0.7, 0.87), p(0.44, 0.94), p(0.2, 0.88), p(0.02, 0.93)], color: "#26407a", w: 0.07, curved: true },
  // the cypress, a dark flame up the left side
  { pts: [p(0.1, 0.98), p(0.08, 0.78), p(0.14, 0.62), p(0.1, 0.46), p(0.15, 0.3), p(0.17, 0.2), p(0.2, 0.34), p(0.22, 0.52), p(0.19, 0.72), p(0.23, 0.98)], color: "#2f5a3a", w: 0.075, curved: true },
];

/** the figure is drawn this much bigger than the rest of the scene */
const FIG = 2.3;

const TAGS = ["ideas", "inspo", "moodboard", "what if?", "refs", "sketches", "scripts", "colour"];
const FORMATS = [
  { label: "1:1", r: 1 },
  { label: "4:5", r: 4 / 5 },
  { label: "9:16", r: 9 / 16 },
];

/* ---------- layout (rebuilt on resize) ---------- */

type Seg = { path: Path; paint: number; d0: number }; // paint = stroke index or -1 for a brush lift

interface Layout {
  W: number;
  H: number;
  k: number;
  portrait: boolean;
  walk: Path;
  explore: Path;
  tags: { d: number; x: number; y: number; label: string }[];
  art: { x: number; y: number; w: number; h: number };
  toArt: Path;
  route: Seg[];
  routeLen: number;
  toPresent: Path;
  formats: { x: number; y: number; w: number; h: number; label: string }[];
}

function buildLayout(W: number, H: number): Layout {
  const portrait = W / H < 0.9;
  const k = clamp(Math.min(W, H) / 820, 0.7, 1.3);
  const px = (x: number, y: number): P => ({ x: x * W, y: y * H });

  const walkCtrl = portrait
    ? [px(-0.12, 1.04), px(0.02, 0.95), px(0.12, 0.88), px(0.16, 0.82)]
    : [px(-0.06, 1.1), px(0.05, 0.96), px(0.13, 0.86), px(0.18, 0.79)];
  const walk = new Path(walkCtrl);

  // explore: run round the edges, away from the text in the middle
  const wp = portrait
    ? [[0.16, 0.82], [0.1, 0.62], [0.12, 0.3], [0.22, 0.12], [0.5, 0.08], [0.8, 0.14], [0.88, 0.3], [0.9, 0.62], [0.7, 0.7], [0.4, 0.68]]
    : [[0.18, 0.79], [0.09, 0.55], [0.15, 0.25], [0.38, 0.12], [0.62, 0.17], [0.86, 0.14], [0.92, 0.38], [0.62, 0.86], [0.4, 0.9]];
  const explore = new Path(wp.map(([x, y]) => px(x, y)));
  const tags = explore.marks.slice(1).map((d, i) => {
    const [x, y] = wp[i + 1];
    return { d, ...px(x, y), label: TAGS[i % TAGS.length] };
  });

  // the canvas he paints on (on the floor, top-down)
  const aw = portrait ? Math.min(W * 0.5, H * 0.2) : Math.min(W * 0.17, H * 0.3);
  const art = portrait
    ? { x: W * 0.5 - aw / 2, y: H * 0.69, w: aw, h: aw }
    : { x: W * 0.86 - aw / 2, y: H * 0.5, w: aw, h: aw };
  const A = (p: P): P => ({ x: art.x + p.x * art.w, y: art.y + p.y * art.h });

  // brush route: every stroke in order, with "lifts" walking between them
  const route: Seg[] = [];
  let d0 = 0;
  let last: P | null = null;
  STROKES.forEach((s, i) => {
    const pts = s.pts.map(A);
    if (last) {
      const lift = new Path([last, pts[0]], false);
      route.push({ path: lift, paint: -1, d0 });
      d0 += lift.len;
    }
    const path = new Path(pts, s.curved, 14);
    route.push({ path, paint: i, d0 });
    d0 += path.len;
    last = pts[pts.length - 1];
  });
  const routeStart = route[0].path.at(0);
  const exploreEnd = explore.at(explore.len);
  const toArt = new Path([exploreEnd, lerpP(exploreEnd, routeStart, 0.5), routeStart]);

  // where he stands to present the piece
  const present = portrait
    ? { x: art.x - 34 * k * FIG, y: art.y + art.h * 0.62 }
    : { x: art.x - 40 * k * FIG, y: art.y + art.h + 22 * k * FIG };
  const routeEnd = last as unknown as P;
  const toPresent = new Path([routeEnd, lerpP(routeEnd, present, 0.5), present]);

  // the piece, cut into formats
  const fh = portrait ? H * 0.1 : H * 0.16;
  const gap = 18 * k;
  const total = FORMATS.reduce((s, f) => s + fh * f.r, 0) + gap * (FORMATS.length - 1);
  let fx = portrait ? W / 2 - total / 2 : art.x + art.w - total;
  const fy = portrait ? H * 0.1 : H * 0.22;
  const formats = FORMATS.map((f) => {
    const r = { x: fx, y: fy, w: fh * f.r, h: fh, label: f.label };
    fx += r.w + gap;
    return r;
  });

  return { W, H, k, portrait, walk, explore, tags, art, toArt, route, routeLen: d0, toPresent, formats };
}

function lerpP(a: P, b: P, t: number): P {
  return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) };
}

/* ---------- the backdrop: Van Gogh-style brushwork ---------- */

/** seeded random, so the backdrop is the same on every visit */
function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

/**
 * Thousands of short curved strokes following a swirling flow field, in muted
 * night blues with flecks of ochre — quiet in the middle where the text sits.
 */
function paintBackdrop(c: HTMLCanvasElement, W: number, H: number, dpr: number) {
  const g = c.getContext("2d");
  if (!g) return;
  c.width = Math.round(W * dpr);
  c.height = Math.round(H * dpr);
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, W, H);
  const rand = rng(7);
  const m = Math.min(W, H);
  // swirl centres: two big eddies and a smaller one
  const eddies = [
    { x: W * 0.2, y: H * 0.28, r: m * 0.32, s: 1 },
    { x: W * 0.8, y: H * 0.72, r: m * 0.36, s: -1 },
    { x: W * 0.72, y: H * 0.2, r: m * 0.18, s: 1 },
  ];
  const field = (x: number, y: number) => {
    // a gentle wind blowing left to right, with waves…
    let a = Math.sin(y * 0.006 + x * 0.002) * 0.7 + Math.cos(x * 0.004) * 0.35;
    // …bent round the eddies
    for (const e of eddies) {
      const dx = x - e.x, dy = y - e.y;
      const d = Math.hypot(dx, dy);
      const w = Math.exp(-((d / e.r) ** 2));
      const tangent = Math.atan2(dy, dx) + (Math.PI / 2) * e.s;
      a = a * (1 - w) + tangent * w;
    }
    return a;
  };
  const palette = ["#1e2d55", "#2b4277", "#36548f", "#4a6aa3", "#22385f", "#c79a3e", "#3f5f4c"];
  const n = Math.round((W * H) / 380);
  g.lineCap = "round";
  for (let i = 0; i < n; i++) {
    let x = rand() * W, y = rand() * H;
    // quieter in the middle, so the text reads
    const cx = (x - W / 2) / (W * 0.5), cy = (y - H / 2) / (H * 0.5);
    const edge = clamp(Math.hypot(cx * 1.1, cy * 1.3) - 0.25, 0, 1);
    const ci = rand() < 0.06 ? 5 : Math.floor(rand() * palette.length);
    g.strokeStyle = palette[ci === 5 && rand() < 0.5 ? 0 : ci];
    g.globalAlpha = (0.18 + rand() * 0.3) * (0.25 + edge * 0.75);
    g.lineWidth = 1.6 + rand() * 2.4;
    g.beginPath();
    g.moveTo(x, y);
    const len = 10 + rand() * 18;
    for (let t = 0; t < len; t += 3) {
      const a = field(x, y);
      x += Math.cos(a) * 3;
      y += Math.sin(a) * 3;
      g.lineTo(x, y);
    }
    g.stroke();
  }
  g.globalAlpha = 1;
}

/* ---------- the scene ---------- */

export function createWalkerScene(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  const styles = getComputedStyle(canvas);
  const accent = styles.getPropertyValue("--accent").trim() || "#ffb547";
  const font = styles.fontFamily || "sans-serif";
  const mono = styles.getPropertyValue("--mono").trim() || "monospace";

  let L: Layout | null = null;
  let dpr = 1;
  let target = 0;
  let shown = -1;
  let raf = 0;
  let visible = false;
  const art = document.createElement("canvas"); // the painting, reused for the formats
  const backdrop = document.createElement("canvas");
  const actx = art.getContext("2d");

  let W0 = 0, H0 = 0;
  const resize = () => {
    // layout size, not the on-screen box: transforms on the page (sheets
    // sliding in, the pin) must never change where the scene is drawn
    const r = { width: canvas.clientWidth, height: canvas.clientHeight };
    if (!r.width || !r.height) return;
    if (W0 === r.width && H0 === r.height) return;
    W0 = r.width; H0 = r.height;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
    L = buildLayout(r.width, r.height);
    // twice the screen each way, so turning and zooming never shows an edge
    paintBackdrop(backdrop, r.width * 2, r.height * 2, Math.min(dpr, 1.5));
    art.width = Math.max(1, Math.round(L.art.w * dpr));
    art.height = Math.max(1, Math.round(L.art.h * dpr));
    shown = -1;
  };

  /* --- the figure, seen from above --- */
  function figure(
    c: P,
    heading: number,
    phase: number,
    amp: number,
    o: { look?: number; hand?: P; cheer?: number; alpha?: number } = {},
  ) {
    if (!ctx || !L) return;
    const k = L.k * FIG;
    const dir = { x: Math.cos(heading), y: Math.sin(heading) };
    const perp = { x: -dir.y, y: dir.x };
    const swing = Math.sin(phase);
    ctx.save();
    ctx.globalAlpha = o.alpha ?? 1;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = CREAM;
    ctx.fillStyle = CREAM;
    ctx.lineWidth = 2.2 * k;

    // soft shadow on the ground
    const sg = ctx.createRadialGradient(c.x + 3 * k, c.y + 4 * k, 0, c.x + 3 * k, c.y + 4 * k, 20 * k);
    sg.addColorStop(0, "rgba(0,0,0,0.45)");
    sg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = sg;
    ctx.fillRect(c.x - 20 * k, c.y - 20 * k, 46 * k, 48 * k);
    ctx.fillStyle = CREAM;

    // legs + feet
    for (const s of [-1, 1]) {
      const hip = { x: c.x + perp.x * s * 4.5 * k, y: c.y + perp.y * s * 4.5 * k };
      const reach = amp * swing * s;
      const foot = { x: hip.x + dir.x * reach, y: hip.y + dir.y * reach };
      ctx.beginPath();
      ctx.moveTo(hip.x, hip.y);
      ctx.lineTo(foot.x, foot.y);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(foot.x, foot.y, 3.2 * k, 2 * k, heading, 0, Math.PI * 2);
      ctx.fill();
    }

    // arms (opposite to the legs), or a hand reaching for a target
    const sh = [-1, 1].map((s) => ({ s, x: c.x + perp.x * s * 10.5 * k, y: c.y + perp.y * s * 10.5 * k }));
    for (const p of sh) {
      let hand: P;
      if (o.hand && p.s === 1) {
        const dx = o.hand.x - p.x, dy = o.hand.y - p.y;
        const dist = Math.hypot(dx, dy) || 1;
        const r = Math.min(dist, 16 * k);
        hand = { x: p.x + (dx / dist) * r, y: p.y + (dy / dist) * r };
      } else if (o.cheer) {
        // arms out front and wide, bouncing
        const b = Math.sin(performance.now() / 150) * 2 * k;
        const out = 9 * k * p.s;
        hand = { x: p.x + dir.x * (12 * k + b) + perp.x * out * o.cheer, y: p.y + dir.y * (12 * k + b) + perp.y * out * o.cheer };
      } else {
        const r = -amp * 0.9 * swing * p.s;
        hand = { x: p.x + dir.x * r + perp.x * p.s * 2.5 * k, y: p.y + dir.y * r + perp.y * p.s * 2.5 * k };
      }
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(hand.x, hand.y);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(hand.x, hand.y, 1.9 * k, 0, Math.PI * 2);
      ctx.fill();
    }

    // shoulders
    ctx.beginPath();
    ctx.moveTo(sh[0].x, sh[0].y);
    ctx.quadraticCurveTo(c.x - dir.x * 3 * k, c.y - dir.y * 3 * k, sh[1].x, sh[1].y);
    ctx.stroke();

    // head, with a little accent "cap peak" showing where he looks
    const look = heading + (o.look ?? 0);
    ctx.beginPath();
    ctx.arc(c.x, c.y, 6 * k, 0, Math.PI * 2);
    ctx.fillStyle = INK;
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(c.x, c.y, 6 * k, look - 0.8, look + 0.8);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3.2 * k;
    ctx.stroke();
    ctx.restore();
  }

  function pill(x: number, y: number, text: string, scale: number, alpha: number, filled = false) {
    if (!ctx || !L || scale <= 0.01 || alpha <= 0.01) return;
    const k = L.k;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.font = `500 ${Math.round(13 * k)}px ${font}`;
    const w = ctx.measureText(text).width + 22 * k;
    const h = 26 * k;
    ctx.beginPath();
    ctx.roundRect(-w / 2, -h / 2, w, h, h / 2);
    ctx.fillStyle = filled ? accent : "rgba(21, 17, 13, 0.82)";
    ctx.fill();
    ctx.strokeStyle = filled ? accent : "rgba(255, 181, 71, 0.55)";
    ctx.lineWidth = 1.2 * k;
    ctx.stroke();
    ctx.fillStyle = filled ? INK : CREAM;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 0, 1 * k);
    ctx.restore();
  }

  /** paint the artwork up to brush distance d into the offscreen canvas */
  function paintArt(d: number) {
    if (!actx || !L) return;
    const { art: a } = L;
    actx.setTransform(dpr, 0, 0, dpr, -a.x * dpr, -a.y * dpr);
    actx.clearRect(a.x, a.y, a.w, a.h);
    // deep night-blue ground, a touch lighter towards the horizon
    const bg = actx.createLinearGradient(0, a.y, 0, a.y + a.h);
    bg.addColorStop(0, "#14204a");
    bg.addColorStop(0.65, "#1f3266");
    bg.addColorStop(1, "#16234a");
    actx.fillStyle = bg;
    actx.fillRect(a.x, a.y, a.w, a.h);
    actx.lineCap = "round";
    actx.lineJoin = "round";
    for (const seg of L.route) {
      if (seg.paint < 0 || d <= seg.d0) continue;
      const s = STROKES[seg.paint];
      actx.beginPath();
      seg.path.trace(actx, d - seg.d0);
      actx.strokeStyle = s.color;
      actx.lineWidth = s.w * a.w;
      actx.stroke();
      // impasto: a thin lighter ridge riding on each stroke
      actx.save();
      actx.translate(-0.006 * a.w, -0.006 * a.h);
      actx.globalAlpha = 0.14;
      actx.strokeStyle = "#ffffff";
      actx.lineWidth = s.w * a.w * 0.28;
      actx.stroke();
      actx.restore();
    }
  }

  function brushAt(d: number) {
    if (!L) return { x: 0, y: 0, a: 0 };
    let seg = L.route[0];
    for (const s of L.route) if (d >= s.d0) seg = s;
    return seg.path.at(d - seg.d0);
  }

  function draw(s: number, now: number) {
    if (!ctx || !L) return;
    const { W, H, k, walk, explore, tags, art: a } = L;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    // the brushwork as an endless 3D fly-through: three copies of the swirl
    // field rush towards the camera at staggered depths, each fading in from
    // the distance and out as it passes, slowly turning. Scrolling pushes the
    // camera forward faster.
    {
      const clock = now / 1000;
      const travel = clock * 0.045 + s * 0.22;
      ctx.save();
      for (let i = 0; i < 3; i++) {
        const z = (travel + i / 3) % 1; // 0 = far, 1 = at the camera
        const scale = 0.55 * Math.pow(2.6, z); // perspective: grows faster as it nears
        const alpha = Math.sin(z * Math.PI) ** 1.4;
        if (alpha < 0.01) continue;
        ctx.globalAlpha = alpha;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.translate(W / 2 + Math.sin(clock * 0.2 + i) * 12, H / 2 + Math.cos(clock * 0.17 + i) * 8);
        ctx.rotate((i * 2.1 + z * 0.35) * (i % 2 ? -1 : 1));
        ctx.scale(scale, scale);
        ctx.drawImage(backdrop, -W, -H, W * 2, H * 2);
      }
      ctx.restore();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    const act = Math.min(3, Math.floor(s));
    const f = s - act; // progress within the act
    const fk = k * FIG; // figure scale
    const stride = 22 * fk;
    const runStride = 34 * fk;

    /* --- Discover: footprints --- */
    const walkF = act > 0 ? 1 : easeOut(range(f, 0, 0.62));
    const dWalk = walkF * walk.len;
    const printsFade = act === 0 ? 1 : act === 1 ? lerp(1, 0.35, range(f, 0, 0.4)) : 0.35 * (1 - range(s, 2.6, 3.2));
    if (printsFade > 0.01) {
      for (let j = 1, dj = stride; dj <= dWalk; j++, dj += stride) {
        const p = walk.at(dj);
        const side = j % 2 ? 1 : -1;
        const age = clamp(1 - (dWalk - dj) / (stride * 18), 0.25, 1);
        ctx.globalAlpha = 0.5 * age * printsFade;
        ctx.fillStyle = CREAM;
        ctx.beginPath();
        ctx.ellipse(p.x - Math.sin(p.a) * side * 5 * fk, p.y + Math.cos(p.a) * side * 5 * fk, 3.4 * fk, 1.9 * fk, p.a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    /* --- Explore: dotted track + tags --- */
    const runF = act < 1 ? 0 : act > 1 ? 1 : smooth(range(f, 0.04, 0.9));
    const dRun = runF * explore.len;
    const exploreFade = act <= 1 ? 1 : act === 2 ? lerp(1, 0.32, range(f, 0, 0.35)) : 0.32 * (1 - range(f, 0, 0.3));
    if (dRun > 0 && exploreFade > 0.01) {
      ctx.save();
      ctx.globalAlpha = 0.75 * exploreFade;
      ctx.setLineDash([1, 9 * k]);
      ctx.lineCap = "round";
      ctx.lineWidth = 3 * k;
      ctx.strokeStyle = accent;
      ctx.beginPath();
      explore.trace(ctx, dRun);
      ctx.stroke();
      ctx.restore();
      for (const t of tags) {
        const p = range(dRun, t.d - 8 * k, t.d + 70 * k);
        if (p <= 0) continue;
        ctx.globalAlpha = exploreFade;
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.arc(t.x, t.y, 3.5 * k, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        // tag sits on the side away from the text in the middle
        const off = t.y < H * 0.5 ? -24 * k : 24 * k;
        pill(t.x, t.y + off, t.label, backOut(p), exploreFade);
      }
    }

    /* --- Craft: the canvas on the floor, painted stroke by stroke --- */
    const sheet = act < 2 ? 0 : act > 2 ? 1 : easeOut(range(f, 0.08, 0.3));
    const paintF = act < 2 ? 0 : act > 2 ? 1 : smooth(range(f, 0.28, 0.96));
    const dPaint = paintF * L.routeLen;
    if (sheet > 0) {
      // deliver: the piece lifts a little and gets framed
      const lift = act === 3 ? easeOut(range(f, 0.18, 0.5)) : 0;
      const sc = lerp(0.86, 1, sheet) * (1 + lift * 0.06);
      const cx = a.x + a.w / 2, cy = a.y + a.h / 2;
      paintArt(dPaint);
      ctx.save();
      ctx.globalAlpha = sheet;
      ctx.translate(cx, cy - lift * 8 * k);
      ctx.scale(sc, sc);
      ctx.translate(-cx, -cy);
      if (lift > 0) {
        ctx.shadowColor = "rgba(0,0,0,0.55)";
        ctx.shadowBlur = 40 * k * lift;
        ctx.shadowOffsetY = 18 * k * lift;
      }
      ctx.drawImage(art, a.x, a.y, a.w, a.h);
      ctx.shadowColor = "transparent";
      ctx.strokeStyle = "rgba(243, 234, 216, 0.22)";
      ctx.lineWidth = 1;
      ctx.strokeRect(a.x + 0.5, a.y + 0.5, a.w - 1, a.h - 1);

      if (act === 3) {
        // frame draws itself round the piece
        const fr = range(f, 0.15, 0.45);
        if (fr > 0) {
          const pad = 7 * k;
          const per = 2 * (a.w + a.h + 4 * pad);
          ctx.setLineDash([per * fr, per]);
          ctx.strokeStyle = accent;
          ctx.lineWidth = 2.5 * k;
          ctx.strokeRect(a.x - pad, a.y - pad, a.w + pad * 2, a.h + pad * 2);
          ctx.setLineDash([]);
        }
        // shine sweeps across
        const sh = range(f, 0.55, 0.8);
        if (sh > 0 && sh < 1) {
          ctx.save();
          ctx.beginPath();
          ctx.rect(a.x, a.y, a.w, a.h);
          ctx.clip();
          const x = lerp(a.x - a.w, a.x + a.w * 2, sh);
          const g = ctx.createLinearGradient(x - a.w * 0.4, a.y, x + a.w * 0.4, a.y + a.h);
          g.addColorStop(0, "rgba(255,255,255,0)");
          g.addColorStop(0.5, "rgba(255,255,255,0.35)");
          g.addColorStop(1, "rgba(255,255,255,0)");
          ctx.fillStyle = g;
          ctx.fillRect(a.x, a.y, a.w, a.h);
          ctx.restore();
        }
      }
      ctx.restore();
    }

    /* --- Deliver: formats fly out of the piece, then the tag --- */
    if (act === 3) {
      L.formats.forEach((r, i) => {
        const p = easeOut(range(f, 0.36 + i * 0.07, 0.62 + i * 0.07));
        if (p <= 0) return;
        const cx = lerp(a.x + a.w / 2, r.x + r.w / 2, p);
        const cy = lerp(a.y + a.h / 2, r.y + r.h / 2, p);
        const w = lerp(r.w * 0.4, r.w, p), h = lerp(r.h * 0.4, r.h, p);
        ctx.save();
        ctx.globalAlpha = p;
        // centre-crop the piece to this format
        const cr = r.w / r.h;
        const sw = cr < 1 ? art.height * cr : art.width;
        const shh = cr < 1 ? art.height : art.width / cr;
        ctx.drawImage(art, (art.width - sw) / 2, (art.height - shh) / 2, sw, shh, cx - w / 2, cy - h / 2, w, h);
        ctx.strokeStyle = "rgba(243, 234, 216, 0.5)";
        ctx.lineWidth = 1;
        ctx.strokeRect(cx - w / 2 + 0.5, cy - h / 2 + 0.5, w - 1, h - 1);
        ctx.fillStyle = CREAM;
        ctx.font = `${Math.round(11 * k)}px ${mono}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        ctx.fillText(r.label, cx, cy + h / 2 + 7 * k);
        ctx.restore();
      });
      const tg = range(f, 0.72, 0.86);
      if (tg > 0) {
        pill(a.x + a.w / 2, a.y - 30 * k, "Delivered ✓", backOut(tg), 1, true);
        // a few sparks
        ctx.save();
        ctx.strokeStyle = accent;
        ctx.lineWidth = 2 * k;
        ctx.lineCap = "round";
        ctx.globalAlpha = 1 - range(tg, 0.6, 1) * 0.6;
        for (let i = 0; i < 8; i++) {
          const ang = (i / 8) * Math.PI * 2;
          const r0 = a.w * 0.62 + 6 * k, r1 = r0 + 14 * k * easeOut(tg);
          const cx = a.x + a.w / 2, cy = a.y + a.h / 2;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0);
          ctx.lineTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    /* --- the figure --- */
    const t = now / 1000;
    if (act === 0) {
      const p = walk.at(dWalk);
      const resting = range(f, 0.55, 0.75);
      figure(p, p.a, (dWalk / stride) * Math.PI, 11 * fk * (1 - resting), { look: Math.sin(t * 1.3) * 0.9 * resting });
    } else if (act === 1) {
      const p = explore.at(dRun);
      const moving = dRun > 0 && dRun < explore.len;
      const look = moving ? 0 : Math.sin(t * 1.3) * 0.7;
      figure(p, p.a, (dRun / runStride) * Math.PI, moving ? 16 * fk : 0, { look });
    } else if (act === 2) {
      if (f < 0.28) {
        const wf = smooth(range(f, 0, 0.28));
        const d = wf * L.toArt.len;
        const p = L.toArt.at(d);
        figure(p, p.a, (d / stride) * Math.PI, wf < 1 ? 11 * fk : 0);
      } else {
        // walk the brush route; the hand holds the brush tip just ahead
        const tip = brushAt(dPaint);
        const back = brushAt(Math.max(0, dPaint - 16 * fk));
        const ang = Math.atan2(tip.y - back.y, tip.x - back.x) || tip.a;
        const body = { x: tip.x - Math.cos(ang) * 15 * fk, y: tip.y - Math.sin(ang) * 15 * fk };
        const jig = paintF < 1 ? Math.sin(t * 14) * 1.2 * fk : 0;
        figure(body, ang, (dPaint / stride) * Math.PI, paintF < 1 ? 8 * fk : 0, {
          hand: { x: tip.x + jig, y: tip.y - jig },
          look: paintF >= 1 ? Math.sin(t * 1.2) * 0.5 : 0,
        });
        if (paintF < 1) {
          // wet brush dot
          ctx.fillStyle = accent;
          ctx.beginPath();
          ctx.arc(tip.x, tip.y, 2.6 * fk, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else {
      const wf = smooth(range(f, 0, 0.3));
      const d = wf * L.toPresent.len;
      const p = L.toPresent.at(d);
      const face = Math.atan2(a.y + a.h / 2 - p.y, a.x + a.w / 2 - p.x);
      const heading = wf < 1 ? lerp(p.a, face, smooth(range(f, 0.2, 0.3))) : face;
      figure(p, heading, (d / stride) * Math.PI, wf < 1 ? 11 * fk : 0, { cheer: range(f, 0.74, 0.9) });
    }
  }

  const loop = (now: number) => {
    raf = 0;
    if (!visible) return;
    draw(target, now);
    shown = target;
    raf = requestAnimationFrame(loop);
  };
  const start = () => {
    if (!raf && visible) raf = requestAnimationFrame(loop);
  };

  const ro = new ResizeObserver(() => { resize(); start(); });
  ro.observe(canvas);
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) start();
  });
  io.observe(canvas);
  resize();

  // dev only: jump the scene to any moment from the console
  if (import.meta.env.DEV) {
    (canvas as HTMLCanvasElement & { __draw?: (v: number) => void }).__draw = (v) => draw(v, performance.now());
  }

  return {
    /** 0 → 4 across the four steps */
    set(v: number) {
      target = clamp(v, 0, 4);
      if (shown !== target) start();
    },
    destroy() {
      ro.disconnect();
      io.disconnect();
      if (raf) cancelAnimationFrame(raf);
    },
  };
}
