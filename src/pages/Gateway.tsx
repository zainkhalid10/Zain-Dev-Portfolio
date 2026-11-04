/**
 * Gateway — choose a world, then fall into it.
 *
 * One full-screen shader renders both worlds (violet/lime "Developer" and
 * ember/amber "Creative") blended across a seam. Hovering a world widens it;
 * choosing one runs the fall-in dive:
 *
 *   0.00s  chosen world sweeps across the screen, UI blurs toward you
 *   0.15s  shader spirals inward & accelerates, warp streaks rush past
 *   1.30s  light floods the screen in the destination's colour
 *   1.75s  navigate — the destination plays a matching "landing"
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import HeroShader, { PALETTES, ShaderControls } from "../dev/HeroShader";
import Cursor from "../dev/Cursor";
import { useLocalTime } from "../dev/hooks";
import { isFinePointer, prefersReducedMotion, setArrival, World } from "../dev/smooth";
import { config } from "../config";
import "../dev/dev.css";
import "./Gateway.css";

const WORLDS: Record<World, { path: string; accent: string; bg: string }> = {
  dev: { path: "/dev", accent: "#d4ff3f", bg: "#070709" },
  creative: { path: "/creative", accent: "#ffb547", bg: "#0c0806" },
};

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeIn = (t: number) => t * t * t;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/* ── Warp streaks: a 3D starfield we fall through ─────────────────────── */
function runWarp(canvas: HTMLCanvasElement, color: string, getZoom: () => number) {
  const ctx = canvas.getContext("2d")!;
  const dpr = Math.min(window.devicePixelRatio, 2);
  const W = window.innerWidth, H = window.innerHeight;
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const N = W < 768 ? 220 : 460;
  const stars = Array.from({ length: N }, () => ({
    x: (Math.random() * 2 - 1) * 1.2,
    y: (Math.random() * 2 - 1) * 1.2,
    z: 0.2 + Math.random() * 0.8,
  }));
  const cx = W / 2, cy = H / 2, R = Math.max(W, H) * 0.55;
  let last = performance.now();
  let raf = 0;

  const frame = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const z = getZoom();
    const speed = 0.15 + z * z * 3.2;

    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = "lighter";
    ctx.strokeStyle = color;
    ctx.lineCap = "round";

    for (const s of stars) {
      const prevZ = s.z;
      s.z -= speed * dt;
      if (s.z <= 0.02) {
        s.x = (Math.random() * 2 - 1) * 1.2;
        s.y = (Math.random() * 2 - 1) * 1.2;
        s.z = 1;
        continue;
      }
      const x1 = cx + (s.x / prevZ) * R * 0.5;
      const y1 = cy + (s.y / prevZ) * R * 0.5;
      const x2 = cx + (s.x / s.z) * R * 0.5;
      const y2 = cy + (s.y / s.z) * R * 0.5;
      const a = (1 - s.z) * clamp01(z * 1.6);
      ctx.globalAlpha = a;
      ctx.lineWidth = (1 - s.z) * 2.6 + 0.3;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return () => cancelAnimationFrame(raf);
}

export default function Gateway() {
  const navigate = useNavigate();
  const rootRef = useRef<HTMLDivElement>(null);
  const warpRef = useRef<HTMLCanvasElement>(null);
  const controls = useRef<ShaderControls>({ split: 0.5, vertical: 0, zoom: 0 });
  const target = useRef(0.5);
  const [hover, setHover] = useState<World | null>(null);
  const [diving, setDiving] = useState<World | null>(null);
  const [ready, setReady] = useState(false);
  const time = useLocalTime(config.social.timezone);

  // Page chrome: tokens, no scroll, fresh intro
  useEffect(() => {
    const html = document.documentElement;
    html.classList.add("dv-page", "gw-page");
    const t = setTimeout(() => setReady(true), 60);
    // Warm both worlds' code so the page is ready the moment the dive ends.
    const warm = setTimeout(() => {
      import("../dev/DevPortfolio");
      import("../creative/CreativePortfolio");
    }, 1200);
    return () => {
      clearTimeout(t);
      clearTimeout(warm);
      html.classList.remove("gw-page", "dv-page");
    };
  }, []);

  // Seam follows hover with a spring-ish lerp; drives both CSS and shader.
  useEffect(() => {
    const root = rootRef.current!;
    const mq = window.matchMedia("(max-width: 767px)");
    let raf = 0;
    const loop = () => {
      const c = controls.current;
      c.vertical = mq.matches ? 1 : 0;
      if (!diving) c.split += (target.current - c.split) * 0.08;
      root.style.setProperty("--split", c.split.toFixed(4));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [diving]);

  useEffect(() => {
    if (diving) return;
    target.current = hover === "dev" ? 0.6 : hover === "creative" ? 0.4 : 0.5;
  }, [hover, diving]);

  const dive = useCallback(
    (world: World) => {
      if (diving) return;
      const { path, accent } = WORLDS[world];
      setArrival(world);

      if (prefersReducedMotion()) {
        navigate(path);
        return;
      }

      setDiving(world);
      const c = controls.current;
      const from = c.split;
      const to = world === "dev" ? 1 : 0;
      const t0 = performance.now();
      let stopWarp = () => {};
      if (warpRef.current) stopWarp = runWarp(warpRef.current, accent, () => c.zoom);

      let raf = 0;
      let navigated = false;
      const step = (now: number) => {
        const t = (now - t0) / 1000;
        c.split = from + (to - from) * easeInOut(clamp01(t / 0.9));
        c.zoom = easeIn(clamp01((t - 0.15) / 1.45));
        rootRef.current?.style.setProperty("--dive", c.zoom.toFixed(4));
        if (t > 1.3) rootRef.current?.classList.add("is-flash");
        if (t > 1.75 && !navigated) {
          navigated = true;
          stopWarp();
          navigate(path);
          return;
        }
        raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
      return () => cancelAnimationFrame(raf);
    },
    [diving, navigate]
  );

  // Keyboard: ← / → preview, Enter dives into the previewed world
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (diving) return;
      if (e.key === "ArrowLeft" || e.key === "ArrowUp") setHover("dev");
      if (e.key === "ArrowRight" || e.key === "ArrowDown") setHover("creative");
      if (e.key === "Enter" && hover && document.activeElement === document.body) dive(hover);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [hover, diving, dive]);

  const fine = isFinePointer();

  return (
    <div
      ref={rootRef}
      className={`gw${ready ? " is-ready" : ""}${diving ? ` is-diving is-diving--${diving}` : ""}${hover ? ` is-hover--${hover}` : ""}`}
      style={{ ["--flash" as string]: diving ? WORLDS[diving].bg : "#000" }}
    >
      <HeroShader className="gw-shader" palette={PALETTES.dev} palette2={PALETTES.creative} controls={controls} />
      <div className="gw-veil" aria-hidden="true" />
      <Cursor />

      <header className="gw-top">
        <span className="gw-brand">
          <span className="dv-logo-mark">MZ</span>
          <span className="dv-hide-sm">{config.developer.name}</span>
        </span>
        <span className="gw-top-mid dv-mono">Select a world</span>
        <span className="gw-top-right dv-mono">
          <span className="dv-hide-sm">Islamabad · </span>{time}
        </span>
      </header>

      {(["dev", "creative"] as World[]).map((w, i) => (
        <button
          key={w}
          type="button"
          className={`gw-panel gw-panel--${w}`}
          onPointerEnter={() => fine && setHover(w)}
          onPointerLeave={() => fine && setHover(null)}
          onFocus={() => setHover(w)}
          onBlur={() => setHover(null)}
          onClick={() => dive(w)}
          disabled={!!diving}
          aria-label={w === "dev" ? "Enter the developer portfolio" : "Enter the creative portfolio"}
          data-cursor="Dive in"
        >
          <span className="gw-glyph" aria-hidden="true">{w === "dev" ? "</>" : "✦"}</span>
          <span className="gw-content">
            <span className="gw-index dv-mono">
              0{i + 1} — {w === "dev" ? "Engineering" : "Design & media"}
            </span>
            <span className="gw-title">
              {(w === "dev" ? "Developer" : "Creative").split("").map((ch, k) => (
                <span key={k} className="gw-ch">
                  <span style={{ transitionDelay: `${0.25 + i * 0.12 + k * 0.035}s` }}>{ch}</span>
                </span>
              ))}
            </span>
            <span className="gw-desc">
              {w === "dev"
                ? "AI agents, ML systems & full-stack products."
                : "Brand content, AI video & art direction."}
            </span>
            <span className="gw-foot">
              <span className="gw-chips">
                {(w === "dev" ? ["AI / ML", "Full-stack", "Automation"] : ["Brand", "AI video", "Motion"]).map((c) => (
                  <span key={c} className="dv-tag">{c}</span>
                ))}
              </span>
              <span className="gw-enter">
                <span>Dive in</span>
                <i aria-hidden="true">↘</i>
              </span>
            </span>
          </span>
        </button>
      ))}

      <div className="gw-seam" aria-hidden="true">
        <span>or</span>
      </div>

      <footer className="gw-bottom dv-mono">
        <span>{fine ? "Hover to preview · Click to fall in" : "Tap a world to fall in"}</span>
        <span className="dv-hide-sm">Portfolio ©{new Date().getFullYear()}</span>
      </footer>

      <canvas ref={warpRef} className="gw-warp" aria-hidden="true" />
      <div className="gw-flash" aria-hidden="true" />
    </div>
  );
}
