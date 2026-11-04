import { useEffect, useRef, useState } from "react";
import { isFinePointer, prefersReducedMotion } from "./smooth";

/**
 * Sets `data-in` on every `[data-reveal]` element inside `root` once it
 * scrolls into view. (An attribute, not a class: React rewrites `className`
 * on re-render, which used to wipe the revealed state and make items vanish.) Pure CSS transitions do the animating — this is far
 * cheaper on phones than a ScrollTrigger per element.
 */
export function useReveal(root: React.RefObject<HTMLElement>, ready: boolean) {
  useEffect(() => {
    const el = root.current;
    if (!el || !ready) return;
    const items = Array.from(el.querySelectorAll<HTMLElement>("[data-reveal]"));

    if (prefersReducedMotion() || !("IntersectionObserver" in window)) {
      items.forEach((i) => i.setAttribute("data-in", ""));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.setAttribute("data-in", "");
            io.unobserve(e.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    );
    items.forEach((i) => io.observe(i));
    return () => io.disconnect();
  }, [root, ready]);
}

/** Elastic "magnetic" pull toward the cursor. Desktop only. */
export function useMagnetic<T extends HTMLElement>(strength = 0.35) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !isFinePointer() || prefersReducedMotion()) return;
    let raf = 0;
    let tx = 0, ty = 0, cx = 0, cy = 0;

    const loop = () => {
      cx += (tx - cx) * 0.18;
      cy += (ty - cy) * 0.18;
      el.style.transform = `translate3d(${cx.toFixed(2)}px, ${cy.toFixed(2)}px, 0)`;
      if (Math.abs(tx - cx) > 0.1 || Math.abs(ty - cy) > 0.1) raf = requestAnimationFrame(loop);
      else raf = 0;
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      tx = (e.clientX - (r.left + r.width / 2)) * strength;
      ty = (e.clientY - (r.top + r.height / 2)) * strength;
      kick();
    };
    const onLeave = () => { tx = 0; ty = 0; kick(); };

    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, [strength]);
  return ref;
}

/** Live clock in a given IANA timezone, e.g. "14:32". */
export function useLocalTime(timeZone: string) {
  const fmt = () =>
    new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone,
    }).format(new Date());
  const [time, setTime] = useState(fmt);
  useEffect(() => {
    const id = setInterval(() => setTime(fmt()), 15_000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeZone]);
  return time;
}

/** Splits text into masked characters for the kinetic headline. */
export function splitChars(text: string, baseDelay = 0, step = 0.035) {
  return Array.from(text).map((ch, i) => ({
    ch: ch === " " ? " " : ch,
    delay: baseDelay + i * step,
    key: `${ch}-${i}`,
  }));
}
