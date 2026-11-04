/**
 * Smooth scrolling — desktop only.
 *
 * Touch devices keep 100% native scrolling (momentum, rubber-banding,
 * address-bar collapse). Hijacking touch scroll is what made the old site
 * feel "stuck" on phones, so Lenis only runs for fine pointers.
 */
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

let lenis: Lenis | null = null;
type VelocityListener = (v: number) => void;
const listeners = new Set<VelocityListener>();

export const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const isFinePointer = () =>
  window.matchMedia("(hover: hover) and (pointer: fine)").matches;

export function startSmoothScroll() {
  ScrollTrigger.config({ ignoreMobileResize: true });

  if (!isFinePointer() || prefersReducedMotion()) {
    // Native scroll: still broadcast velocity for the marquee skew.
    let last = window.scrollY;
    let lastT = performance.now();
    const onScroll = () => {
      const now = performance.now();
      const v = ((window.scrollY - last) / Math.max(1, now - lastT)) * 16;
      last = window.scrollY;
      lastT = now;
      listeners.forEach((fn) => fn(v));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }

  lenis = new Lenis({
    lerp: 0.1,
    smoothWheel: true,
    wheelMultiplier: 1,
  });

  lenis.on("scroll", ScrollTrigger.update);
  lenis.on("scroll", ({ velocity }: { velocity: number }) => {
    listeners.forEach((fn) => fn(velocity));
  });

  const tick = (time: number) => lenis?.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);

  return () => {
    gsap.ticker.remove(tick);
    lenis?.destroy();
    lenis = null;
  };
}

export function scrollToTarget(target: string | number) {
  if (lenis) {
    lenis.scrollTo(target, { duration: 1.4, easing: (t) => 1 - Math.pow(1 - t, 4) });
    return;
  }
  if (typeof target === "number") {
    window.scrollTo({ top: target, behavior: prefersReducedMotion() ? "auto" : "smooth" });
    return;
  }
  document.querySelector(target)?.scrollIntoView({
    behavior: prefersReducedMotion() ? "auto" : "smooth",
  });
}

export function onScrollVelocity(fn: VelocityListener) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function lockScroll(lock: boolean) {
  if (lenis) {
    if (lock) lenis.stop();
    else lenis.start();
  }
  document.documentElement.classList.toggle("dv-locked", lock);
}

/* ── World arrival hand-off (Gateway → Dev / Creative) ───────────────────
 * The Gateway's dive sets a flag right before navigating; the destination
 * reads it once to skip its preloader and play the "landing" instead.   */
export type World = "dev" | "creative";
const ARRIVAL_KEY = "world-arrival";

export function setArrival(world: World) {
  try { sessionStorage.setItem(ARRIVAL_KEY, `${world}:${Date.now()}`); } catch { /* ignore */ }
}

/** True if we got here via the Gateway dive in the last few seconds. */
export function consumeArrival(world: World): boolean {
  try {
    const v = sessionStorage.getItem(ARRIVAL_KEY);
    if (!v) return false;
    // Cleared on a delay so React StrictMode's double-invoked initialisers
    // both see it; the timestamp check stops stale replays.
    setTimeout(() => {
      try { sessionStorage.removeItem(ARRIVAL_KEY); } catch { /* ignore */ }
    }, 1500);
    const [w, t] = v.split(":");
    return w === world && Date.now() - Number(t) < 6000;
  } catch {
    return false;
  }
}
