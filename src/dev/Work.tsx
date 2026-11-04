import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { config, Project } from "../config";
import { isFinePointer, prefersReducedMotion } from "./smooth";

gsap.registerPlugin(ScrollTrigger);

const featured = config.projects.filter((p) => p.featured);
const archive = config.projects.filter((p) => !p.featured);

const cssVars = (v: Record<string, string | number>) => v as React.CSSProperties;

function Visual({ project, index }: { project: Project; index: number }) {
  if (project.image) {
    return (
      <div className="dv-card-visual">
        <img className="dv-card-visual-bg" src={project.image} alt="" aria-hidden="true" loading="lazy" decoding="async" />
        <img src={project.image} alt={`${project.title} preview`} loading="lazy" decoding="async" />
        <div className="dv-card-visual-sheen" aria-hidden="true" />
      </div>
    );
  }
  // Generative art for projects without a screenshot
  return (
    <div className="dv-card-visual dv-card-visual--gen" aria-hidden="true">
      <div className="dv-gen-orb" />
      <div className="dv-gen-orb dv-gen-orb--2" />
      <div className="dv-gen-grid" />
      <div className="dv-gen-word">{project.title}</div>
      <div className="dv-gen-code">
        {project.stack.map((s, i) => (
          <span key={s} style={cssVars({ "--i": i })}>{`> ${s.toLowerCase().replace(/\s+/g, "_")}`}</span>
        ))}
      </div>
      <span className="dv-gen-index">{String(index + 1).padStart(2, "0")}</span>
    </div>
  );
}

function FeaturedCard({ project, index, total }: { project: Project; index: number; total: number }) {
  const ref = useRef<HTMLElement>(null);

  // Spotlight that follows the cursor across the card
  useEffect(() => {
    const el = ref.current;
    if (!el || !isFinePointer()) return;
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - r.left}px`);
      el.style.setProperty("--my", `${e.clientY - r.top}px`);
    };
    el.addEventListener("pointermove", onMove);
    return () => el.removeEventListener("pointermove", onMove);
  }, []);

  return (
    <article
      ref={ref}
      className="dv-card"
      style={cssVars({ "--hue": project.hue, "--i": index })}
      data-reveal
    >
      <div className="dv-card-inner">
        <div className="dv-card-info">
          <div className="dv-card-top">
            <span className="dv-mono">
              {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
            </span>
            <span className="dv-mono dv-muted">{project.category} · {project.year}</span>
          </div>

          <div>
            <h3 className="dv-card-title">{project.title}</h3>
            <p className="dv-card-sub">{project.subtitle}</p>
          </div>

          <p className="dv-card-desc">{project.description}</p>

          <ul className="dv-card-points">
            {project.highlights.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>

          <div className="dv-card-foot">
            <div className="dv-tags">
              {project.stack.map((s) => (
                <span className="dv-tag" key={s}>{s}</span>
              ))}
            </div>
            {project.github && (
              <a
                className="dv-card-link"
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="Code"
              >
                View code <span aria-hidden="true">↗</span>
              </a>
            )}
          </div>
        </div>

        <Visual project={project} index={index} />
        <div className="dv-card-dim" aria-hidden="true" />
      </div>
    </article>
  );
}

export default function Work() {
  const stackRef = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<number | null>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  // Cards behind the active one scale back & dim as the next one stacks over.
  useEffect(() => {
    const stack = stackRef.current;
    if (!stack || prefersReducedMotion()) return;
    const cards = gsap.utils.toArray<HTMLElement>(".dv-card", stack);
    // Cards are only sticky on wide screens (see dev.css), so only stack there.
    const mm = gsap.matchMedia();
    mm.add("(min-width: 901px)", () => {
      cards.forEach((card, i) => {
        if (i === cards.length - 1) return;
        // Only compositor-friendly properties (transform + opacity) so the
        // GPU just re-scales a cached layer — no repaints while scrolling.
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: cards[i + 1],
            start: "top bottom",
            end: "top 15%",
            scrub: 0.4,
          },
        });
        tl.to(card.querySelector(".dv-card-inner"), { scale: 0.9, yPercent: -2, ease: "none" }, 0)
          .to(card.querySelector(".dv-card-dim"), { opacity: 0.72, ease: "none" }, 0);
      });
    });
    return () => mm.revert();
  }, []);

  // Archive: floating preview that follows the cursor (desktop)
  useEffect(() => {
    const el = previewRef.current;
    if (!el || !isFinePointer()) return;
    let x = 0, y = 0, cx = 0, cy = 0, raf = 0;
    const onMove = (e: PointerEvent) => { x = e.clientX; y = e.clientY; };
    const loop = () => {
      cx += (x - cx) * 0.14;
      cy += (y - cy) * 0.14;
      el.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    raf = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section className="dv-section dv-work" id="work">
      <div className="dv-wrap">
        <header className="dv-head">
          <span className="dv-label" data-reveal>(02) Selected work</span>
          <h2 className="dv-h2" data-reveal>
            Things I&apos;ve <em>built</em>
            <sup>{String(config.projects.length).padStart(2, "0")}</sup>
          </h2>
          <p className="dv-head-note" data-reveal>
            AI platforms, ML systems and computer-vision tools — designed, engineered and shipped end to end.
          </p>
        </header>

        <div className="dv-stack" ref={stackRef}>
          {featured.map((p, i) => (
            <FeaturedCard key={p.id} project={p} index={i} total={featured.length} />
          ))}
        </div>

        <div className="dv-archive">
          <div className="dv-archive-head" data-reveal>
            <span className="dv-label">More builds</span>
            <span className="dv-mono dv-muted dv-hide-sm">Stack</span>
            <span className="dv-mono dv-muted dv-hide-sm">Year</span>
          </div>
          <ul onPointerLeave={() => setHover(null)}>
            {archive.map((p, i) => (
              <li key={p.id} data-reveal style={cssVars({ "--hue": p.hue })}>
                <a
                  href={p.live || p.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="dv-row"
                  onPointerEnter={() => setHover(i)}
                  data-cursor="Open"
                >
                  <span className="dv-row-title">
                    <span className="dv-row-idx">{String(i + featured.length + 1).padStart(2, "0")}</span>
                    <span className="dv-row-name">{p.title}</span>
                  </span>
                  <span className="dv-row-desc">{p.description}</span>
                  <span className="dv-row-stack dv-hide-sm">{p.stack.slice(0, 3).join(" · ")}</span>
                  <span className="dv-row-year">{p.year}</span>
                  <span className="dv-row-arrow" aria-hidden="true">↗</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div
        ref={previewRef}
        className={`dv-archive-preview${hover !== null ? " is-on" : ""}`}
        aria-hidden="true"
      >
        {archive.map((p, i) => (
          <div
            key={p.id}
            className={`dv-archive-preview-card${hover === i ? " is-active" : ""}`}
            style={cssVars({ "--hue": p.hue })}
          >
            <span>{p.category}</span>
            <strong>{p.title}</strong>
            <em>{p.subtitle}</em>
          </div>
        ))}
      </div>
    </section>
  );
}
