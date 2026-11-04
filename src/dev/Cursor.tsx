import { useEffect, useRef, useState } from "react";
import { isFinePointer, prefersReducedMotion } from "./smooth";

/**
 * Blend-mode cursor: a dot that follows exactly and a ring that trails.
 * Any element with `data-cursor="Label"` grows the ring and shows the label.
 */
export default function Cursor() {
  const [enabled] = useState(() => isFinePointer() && !prefersReducedMotion());
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!enabled) return;
    const dot = dotRef.current!;
    const ring = ringRef.current!;
    const label = labelRef.current!;
    document.documentElement.classList.add("dv-has-cursor");

    let mx = -100, my = -100, rx = -100, ry = -100;
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      mx = e.clientX;
      my = e.clientY;
      dot.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
    };

    const loop = () => {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const onOver = (e: PointerEvent) => {
      const t = (e.target as HTMLElement).closest<HTMLElement>("[data-cursor], a, button");
      if (!t) {
        ring.classList.remove("is-hover", "is-label");
        return;
      }
      const text = t.dataset.cursor;
      if (text) {
        label.textContent = text;
        ring.classList.add("is-label");
        ring.classList.remove("is-hover");
      } else {
        ring.classList.add("is-hover");
        ring.classList.remove("is-label");
      }
    };

    const onDown = () => ring.classList.add("is-down");
    const onUp = () => ring.classList.remove("is-down");
    const onLeaveWin = () => { dot.style.opacity = "0"; ring.style.opacity = "0"; };
    const onEnterWin = () => { dot.style.opacity = ""; ring.style.opacity = ""; };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    document.documentElement.addEventListener("pointerleave", onLeaveWin);
    document.documentElement.addEventListener("pointerenter", onEnterWin);

    return () => {
      cancelAnimationFrame(raf);
      document.documentElement.classList.remove("dv-has-cursor");
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.documentElement.removeEventListener("pointerleave", onLeaveWin);
      document.documentElement.removeEventListener("pointerenter", onEnterWin);
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <>
      <div className="dv-cursor-dot" ref={dotRef} aria-hidden="true" />
      <div className="dv-cursor-ring" ref={ringRef} aria-hidden="true">
        <span ref={labelRef} />
      </div>
    </>
  );
}
