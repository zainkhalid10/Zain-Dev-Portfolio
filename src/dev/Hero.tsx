import { useEffect, useRef } from "react";
import { config } from "../config";
import HeroShader from "./HeroShader";
import { splitChars, useLocalTime, useMagnetic } from "./hooks";
import { isFinePointer, prefersReducedMotion, scrollToTarget } from "./smooth";

export default function Hero() {
  const time = useLocalTime(config.social.timezone);
  const primary = useMagnetic<HTMLAnchorElement>(0.3);
  const secondary = useMagnetic<HTMLAnchorElement>(0.3);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const sectionRef = useRef<HTMLElement>(null);

  // Subtle scroll-out: headline drifts up & fades as you leave the hero.
  useEffect(() => {
    const section = sectionRef.current;
    const title = titleRef.current;
    if (!section || !title || prefersReducedMotion()) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const h = section.offsetHeight;
      const p = Math.min(1, Math.max(0, window.scrollY / h));
      section.style.setProperty("--hero-p", p.toFixed(4));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    window.addEventListener("scroll", onScroll, { passive: true });
    update();
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  // Desktop: letters lean away from the cursor
  useEffect(() => {
    const title = titleRef.current;
    if (!title || !isFinePointer() || prefersReducedMotion()) return;
    const onMove = (e: PointerEvent) => {
      const x = e.clientX / window.innerWidth - 0.5;
      const y = e.clientY / window.innerHeight - 0.5;
      title.style.setProperty("--tilt-x", (x * 14).toFixed(2));
      title.style.setProperty("--tilt-y", (y * 10).toFixed(2));
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  const first = splitChars(config.developer.firstName.toUpperCase(), 0.05, 0.04);
  const last = splitChars(config.developer.lastName.toUpperCase(), 0.32, 0.05);

  return (
    <section className="dv-hero" id="top" ref={sectionRef}>
      <HeroShader />
      <div className="dv-hero-grid" aria-hidden="true" />

      <div className="dv-hero-meta dv-wrap">
        <span className="dv-fade" style={{ ["--d" as string]: "0.6s" }}>
          <b>Based in</b> Islamabad, PK
        </span>
        <span className="dv-fade dv-hide-sm" style={{ ["--d" as string]: "0.68s" }}>
          <b>Local time</b> {time} PKT
        </span>
        <span className="dv-fade" style={{ ["--d" as string]: "0.76s" }}>
          <b>Focus</b> AI · Full-stack · Content
        </span>
      </div>

      <div className="dv-hero-main dv-wrap">
        <p className="dv-hero-kicker dv-fade" style={{ ["--d" as string]: "0.2s" }}>
          <span className="dv-chip-dot" /> {config.developer.headline}
        </p>

        <h1 className="dv-hero-title" ref={titleRef} aria-label={config.developer.name}>
          <span className="dv-hero-line" aria-hidden="true">
            {first.map((c) => (
              <span className="dv-char" key={c.key}>
                <span style={{ transitionDelay: `${c.delay}s` }}>{c.ch}</span>
              </span>
            ))}
          </span>
          <span className="dv-hero-line dv-hero-line--2" aria-hidden="true">
            {last.map((c) => (
              <span className="dv-char" key={c.key}>
                <span style={{ transitionDelay: `${c.delay}s` }}>{c.ch}</span>
              </span>
            ))}
            <span className="dv-hero-asterisk" aria-hidden="true">✳</span>
          </span>
        </h1>

        <div className="dv-hero-bottom">
          <p className="dv-hero-lede dv-fade" style={{ ["--d" as string]: "0.85s" }}>
            Computer scientist building <em>intelligent systems</em> — AI agents, ML
            pipelines &amp; full-stack products — and the stories that sell them.
          </p>

          <div className="dv-hero-ctas dv-fade" style={{ ["--d" as string]: "1s" }}>
            <a
              ref={primary}
              href="#work"
              className="dv-btn dv-btn--primary"
              onClick={(e) => { e.preventDefault(); scrollToTarget("#work"); }}
            >
              <span className="dv-btn-label"><span>View selected work</span></span>
              <span className="dv-btn-icon" aria-hidden="true">↓</span>
            </a>
            <a
              ref={secondary}
              href={config.contact.resume}
              target="_blank"
              rel="noopener noreferrer"
              className="dv-btn dv-btn--ghost"
            >
              <span className="dv-btn-label"><span>Download CV</span></span>
              <span className="dv-btn-icon" aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </div>

      <button
        type="button"
        className="dv-scroll-cue dv-fade"
        style={{ ["--d" as string]: "1.2s" }}
        onClick={() => scrollToTarget("#about")}
        aria-label="Scroll to about"
      >
        <span>Scroll</span>
        <i aria-hidden="true" />
      </button>
    </section>
  );
}
