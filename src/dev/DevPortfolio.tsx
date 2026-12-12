import { useCallback, useEffect, useRef, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import CommandPalette from "../components/CommandPalette";
import Cursor from "./Cursor";
import Hero from "./Hero";
import Nav from "./Nav";
import Preloader from "./Preloader";
import Work from "./Work";
import { About, Beyond, Contact, Experience, Marquee, Stack } from "./Sections";
import { useReveal } from "./hooks";
import { useScrollMotion } from "./motion";
import { consumeArrival, startSmoothScroll } from "./smooth";
import Arrival from "./Arrival";
import "./dev.css";

export default function DevPortfolio() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [arrived] = useState(() => consumeArrival("dev"));
  const onDone = useCallback(() => setReady(true), []);

  useEffect(() => {
    const html = document.documentElement;
    html.classList.add("dv-page");
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);

    const stop = startSmoothScroll();

    // Re-measure triggers once webfonts settle (headline sizes shift).
    document.fonts?.ready.then(() => ScrollTrigger.refresh());

    return () => {
      stop();
      html.classList.remove("dv-page", "dv-locked");
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, []);

  useReveal(rootRef, ready);
  useScrollMotion(rootRef, ready);

  return (
    <div className={`dv-root${ready ? " is-ready" : ""}`} ref={rootRef}>
      {arrived && <Arrival world="dev" />}
      <Preloader onDone={onDone} skip={arrived} />
      <Cursor />
      <Nav />
      <CommandPalette />
      <main>
        <Hero />
        <Marquee />
        <About />
        <Work />
        <Experience />
        <Stack />
        <Beyond />
        <Contact />
      </main>
      <div className="dv-grain" aria-hidden="true" />
    </div>
  );
}
