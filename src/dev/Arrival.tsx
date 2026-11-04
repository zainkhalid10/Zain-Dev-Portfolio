import { useEffect, useState } from "react";
import type { World } from "./smooth";

/**
 * The "landing" half of the Gateway dive: a colour wash that matches the
 * Gateway's flash fades away while the page settles from a zoomed-in blur.
 */
export default function Arrival({ world }: { world: World }) {
  const [done, setDone] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("is-arriving");
    const t = setTimeout(() => {
      root.classList.remove("is-arriving");
      setDone(true);
    }, 1600);
    return () => {
      clearTimeout(t);
      root.classList.remove("is-arriving");
    };
  }, []);

  if (done) return null;
  return <div className={`dv-arrive dv-arrive--${world}`} aria-hidden="true" />;
}
