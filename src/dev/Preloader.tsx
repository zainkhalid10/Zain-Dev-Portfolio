import { useEffect, useState } from "react";
import { prefersReducedMotion } from "./smooth";

interface Props {
  onDone: () => void;
  first?: string;
  last?: string;
  /** sessionStorage key — the intro plays once per session per world */
  storageKey?: string;
  /** skip entirely (e.g. we arrived through the Gateway dive) */
  skip?: boolean;
}

/**
 * A short (~1.3s) branded intro, shown once per browser session.
 * Calls `onDone` as the curtain starts lifting so the hero can animate in
 * underneath it.
 */
export default function Preloader({
  onDone,
  first = "Muhammad",
  last = "Zain",
  storageKey = "dv-preloaded",
  skip: forceSkip = false,
}: Props) {
  const KEY = storageKey;
  const [skip] = useState(() => {
    if (forceSkip) return true;
    try {
      return sessionStorage.getItem(KEY) === "1" || prefersReducedMotion();
    } catch {
      return prefersReducedMotion();
    }
  });
  const [count, setCount] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const [gone, setGone] = useState(skip);

  useEffect(() => {
    if (skip) {
      onDone();
      return;
    }
    try { sessionStorage.setItem(KEY, "1"); } catch { /* private mode */ }

    const DURATION = 1150;
    const t0 = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / DURATION);
      const eased = 1 - Math.pow(1 - p, 3);
      setCount(Math.round(eased * 100));
      if (p < 1) raf = requestAnimationFrame(tick);
      else {
        setLeaving(true);
        onDone();
        setTimeout(() => setGone(true), 1000);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (gone) return null;

  return (
    <div className={`dv-pre${leaving ? " is-leaving" : ""}`} aria-hidden="true">
      <div className="dv-pre-inner">
        <div className="dv-pre-name">
          <span>{first}</span>
          <em>{last}</em>
        </div>
        <div className="dv-pre-bar">
          <span style={{ transform: `scaleX(${count / 100})` }} />
        </div>
        <div className="dv-pre-meta">
          <span>Portfolio ©{new Date().getFullYear()}</span>
          <span className="dv-pre-count">{String(count).padStart(3, "0")}</span>
        </div>
      </div>
    </div>
  );
}
