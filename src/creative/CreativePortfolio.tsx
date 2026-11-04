/**
 * Creative portfolio — the warm, editorial twin of the developer site.
 * Shares the engine (smooth scroll, reveal, cursor, shader, nav) and swaps
 * the palette: ember / amber, serif-led typography.
 */
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Arrival from "../dev/Arrival";
import Cursor from "../dev/Cursor";
import HeroShader, { PALETTES } from "../dev/HeroShader";
import Nav from "../dev/Nav";
import Preloader from "../dev/Preloader";
import { Counter, Marquee } from "../dev/Sections";
import { splitChars, useLocalTime, useMagnetic, useReveal } from "../dev/hooks";
import {
  consumeArrival,
  isFinePointer,
  prefersReducedMotion,
  scrollToTarget,
  startSmoothScroll,
} from "../dev/smooth";
import { DRIVE_PORTFOLIO, driveImg, process, profile, roles, skills, stats, works } from "./content";
import Wall from "./Wall";
import "../dev/dev.css";
import "./creative.css";

gsap.registerPlugin(ScrollTrigger);

const MiniPaint = lazy(() => import("./MiniPaint"));
const cssVars = (v: Record<string, string | number>) => v as React.CSSProperties;

const LINKS = [
  { id: "work", label: "Work" },
  { id: "about", label: "About" },
  { id: "wall", label: "Wall" },
  { id: "paint", label: "Play" },
  { id: "contact", label: "Contact" },
];

/* ═══════════════════════════════════════════════════════════════════════
   Hero
   ═══════════════════════════════════════════════════════════════════════ */
function Hero() {
  const ref = useRef<HTMLElement>(null);
  const primary = useMagnetic<HTMLAnchorElement>(0.3);
  const secondary = useMagnetic<HTMLAnchorElement>(0.3);
  const time = useLocalTime("Asia/Karachi");

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        el.style.setProperty("--hero-p", Math.min(1, window.scrollY / el.offsetHeight).toFixed(4));
      });
    };
    const onMove = (e: PointerEvent) => {
      el.style.setProperty("--px", (e.clientX / window.innerWidth - 0.5).toFixed(3));
      el.style.setProperty("--py", (e.clientY / window.innerHeight - 0.5).toFixed(3));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    if (isFinePointer()) window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  const lines = [
    { text: "I design", base: 0.05 },
    { text: "things that", base: 0.22 },
  ];

  return (
    <section className="dv-hero cr-hero" id="top" ref={ref}>
      <HeroShader palette={PALETTES.creative} />
      <div className="cr-hero-rings" aria-hidden="true">
        <i /><i /><i />
      </div>

      <div className="dv-hero-meta dv-wrap">
        <span className="dv-fade" style={cssVars({ "--d": "0.6s" })}>
          <b>Clients in</b> UK · US · Switzerland
        </span>
        <span className="dv-fade dv-hide-sm" style={cssVars({ "--d": "0.68s" })}>
          <b>Studio time</b> {time} PKT
        </span>
        <span className="dv-fade" style={cssVars({ "--d": "0.76s" })}>
          <b>Focus</b> Brand · AI video · Direction
        </span>
      </div>

      <div className="cr-stickers" aria-hidden="true">
        <span className="cr-sticker cr-sticker--1">Brand ✦</span>
        <span className="cr-sticker cr-sticker--2">AI Video</span>
        <span className="cr-sticker cr-sticker--3">Art Direction</span>
      </div>

      <div className="dv-hero-main dv-wrap">
        <p className="dv-hero-kicker dv-fade" style={cssVars({ "--d": "0.2s" })}>
          <span className="dv-chip-dot" /> {profile.role}
        </p>

        <h1 className="cr-title" aria-label="I design things that feel alive.">
          {lines.map((l) => (
            <span className="cr-title-line" aria-hidden="true" key={l.text}>
              {splitChars(l.text, l.base, 0.035).map((c) => (
                <span className="dv-char" key={c.key}>
                  <span style={{ transitionDelay: `${c.delay}s` }}>{c.ch}</span>
                </span>
              ))}
            </span>
          ))}
          <span className="cr-title-line cr-title-line--em" aria-hidden="true">
            {splitChars("feel ", 0.45, 0.04).map((c) => (
              <span className="dv-char" key={c.key}>
                <span style={{ transitionDelay: `${c.delay}s` }}>{c.ch}</span>
              </span>
            ))}
            <em>
              {splitChars("alive.", 0.62, 0.05).map((c) => (
                <span className="dv-char" key={c.key}>
                  <span style={{ transitionDelay: `${c.delay}s` }}>{c.ch}</span>
                </span>
              ))}
            </em>
          </span>
        </h1>

        <div className="dv-hero-bottom">
          <p className="dv-hero-lede dv-fade" style={cssVars({ "--d": "0.9s" })}>
            Brand identities, campaigns, <em>AI video</em> and motion for founders and
            brands across the UK, US &amp; Switzerland.
          </p>
          <div className="dv-hero-ctas dv-fade" style={cssVars({ "--d": "1.05s" })}>
            <a
              ref={primary}
              href="#work"
              className="dv-btn dv-btn--primary"
              onClick={(e) => { e.preventDefault(); scrollToTarget("#work"); }}
            >
              <span className="dv-btn-label"><span>See the work</span></span>
              <span className="dv-btn-icon" aria-hidden="true">↓</span>
            </a>
            <a
              ref={secondary}
              href={profile.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="dv-btn dv-btn--ghost"
            >
              <span className="dv-btn-label"><span>@onlyzainss</span></span>
              <span className="dv-btn-icon" aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   About — scroll-lit statement + counters
   ═══════════════════════════════════════════════════════════════════════ */
function About() {
  const textRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const el = textRef.current;
    if (!el || prefersReducedMotion()) return;
    const tween = gsap.fromTo(
      el.querySelectorAll(".dv-word"),
      { opacity: 0.14 },
      {
        opacity: 1,
        ease: "none",
        stagger: 0.1,
        scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 45%", scrub: true },
      }
    );
    return () => { tween.scrollTrigger?.kill(); tween.kill(); };
  }, []);

  return (
    <section className="dv-section cr-about" id="about">
      <div className="dv-wrap">
        <div className="dv-about-grid">
          <span className="dv-label" data-reveal>(01) The creative side</span>
          <div>
            <p className="dv-manifesto cr-manifesto" ref={textRef}>
              {profile.statement.split(" ").map((w, i) => (
                <span key={i} className="dv-word">{w} </span>
              ))}
            </p>
            <div className="dv-stats">
              {stats.map((s, i) => (
                <div className="dv-stat" key={s.label} data-reveal style={cssVars({ "--d": `${i * 0.08}s` })}>
                  <Counter value={s.value} suffix={s.suffix} />
                  <span className="dv-stat-l">{s.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   Work — horizontal gallery (desktop) / stacked cards (phones)
   ═══════════════════════════════════════════════════════════════════════ */
function WorkGallery() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  // Desktop: native CSS `position: sticky` holds the frame (no JS pinning,
  // so nothing switches to position:fixed mid-scroll), and the track's x is
  // computed from the live scroll position every frame — no scrub lag, so it
  // can't overshoot or "catch up" when the section starts or ends.
  useEffect(() => {
    const section = sectionRef.current, pin = pinRef.current, track = trackRef.current;
    if (!section || !pin || !track) return;
    const mq = window.matchMedia("(min-width: 901px)");
    const logos = Array.from(track.querySelectorAll<HTMLElement>(".cr-card-par"));
    const factors = logos.map((l) => Number(l.dataset.par || 36));
    let distance = 0, top = 0, raf = 0, lastIdx = -1;

    const measure = () => {
      if (!mq.matches) {
        section.style.height = "";
        track.style.transform = "";
        logos.forEach((l) => (l.style.transform = ""));
        return;
      }
      distance = Math.max(0, track.scrollWidth - window.innerWidth);
      section.style.height = `${distance + window.innerHeight}px`;
      top = section.getBoundingClientRect().top + window.scrollY;
      ScrollTrigger.refresh();
      update();
    };

    const update = () => {
      raf = 0;
      if (!mq.matches) return;
      const p = Math.min(1, Math.max(0, (window.scrollY - top) / Math.max(1, distance)));
      track.style.transform = `translate3d(${(-p * distance).toFixed(2)}px, 0, 0)`;

      if (!prefersReducedMotion()) {
        // logos drift against the travel direction for depth
        const vw = window.innerWidth;
        const rects = logos.map((l) => l.parentElement!.getBoundingClientRect());
        logos.forEach((l, i) => {
          const c = (rects[i].left + rects[i].width / 2) / vw - 0.5; // -0.5..0.5 across screen
          l.style.transform = `translate3d(${(c * -factors[i]).toFixed(2)}%, 0, 0)`;
        });
      }

      const idx = Math.min(works.length - 1, Math.round(p * (works.length - 1)));
      if (idx !== lastIdx) { lastIdx = idx; setActive(idx); }
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(track);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", onScroll, { passive: true });
    mq.addEventListener("change", measure);
    document.fonts?.ready.then(measure);
    const late = setTimeout(measure, 1800); // after the arrival landing settles
    return () => {
      clearTimeout(late);
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", onScroll);
      mq.removeEventListener("change", measure);
      section.style.height = "";
    };
  }, []);

  // Phones: highlight the card nearest the middle of the screen
  useEffect(() => {
    if (window.matchMedia("(min-width: 901px)").matches) return;
    const cards = trackRef.current?.querySelectorAll<HTMLElement>(".cr-card");
    if (!cards) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index));
      }),
      { rootMargin: "-45% 0px -45% 0px" }
    );
    cards.forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, []);

  return (
    <section className="cr-work" id="work" ref={sectionRef}>
      <div className="cr-work-pin" ref={pinRef}>
        <div className="cr-work-head dv-wrap">
          <div>
            <span className="dv-label" data-reveal>(02) Selected clients</span>
            <h2 className="dv-h2" data-reveal>
              Work that <em>moves</em>
            </h2>
          </div>
          <div className="cr-work-count" aria-hidden="true">
            <span className="cr-work-count-n">{String(active + 1).padStart(2, "0")}</span>
            <span className="dv-muted">/ {String(works.length).padStart(2, "0")}</span>
            <div className="cr-work-bar">
              <i style={{ transform: `scaleX(${(active + 1) / works.length})` }} />
            </div>
          </div>
        </div>

        <div className="cr-track" ref={trackRef}>
          {works.map((w, i) => (
            <article
              key={w.id}
              className={`cr-card${active === i ? " is-active" : ""}`}
              data-index={i}
              style={cssVars({ "--acc": w.accent })}
            >
              <div className="cr-card-art">
                <div className="cr-card-glow" aria-hidden="true" />
                <div className="cr-card-noise" aria-hidden="true" />
                {w.cover ? (
                  <div className="cr-card-par cr-card-cover" data-par="20">
                    <img src={driveImg(w.cover, 720)} alt={`${w.title} — work sample`} loading="lazy" decoding="async" />
                  </div>
                ) : w.logo ? (
                  <img
                    className={`cr-card-par cr-card-logo${w.plate ? " cr-card-logo--plate" : ""}`}
                    data-par="36"
                    src={w.logo}
                    alt={`${w.title} logo`}
                    loading="lazy"
                    decoding="async"
                    style={{ mixBlendMode: w.blend, filter: w.invert ? "invert(1) drop-shadow(0 20px 40px rgba(0,0,0,.5))" : undefined }}
                  />
                ) : (
                  <span className="cr-card-par cr-card-wordmark" data-par="36">{w.title}</span>
                )}
                {w.region && <span className="cr-card-region dv-mono">{w.region}</span>}
                <span className="cr-card-num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
              </div>
              <div className="cr-card-body">
                <div className="cr-card-meta">
                  <span className="dv-mono">{w.category}</span>
                  {w.year && <span className="dv-mono dv-muted">{w.year}</span>}
                </div>
                <h3>{w.title}</h3>
                <p>{w.description}</p>
                <div className="cr-card-foot">
                  <div className="dv-tags">
                    {w.tags.map((t) => <span key={t} className="dv-tag">{t}</span>)}
                  </div>
                  {w.drive && (
                    <a className="cr-card-link" href={w.drive} target="_blank" rel="noopener noreferrer" data-cursor="Watch">
                      View work <span aria-hidden="true">↗</span>
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
          <div className="cr-card cr-card--end" data-index={works.length - 1}>
            <span className="dv-mono dv-muted">Your brand next?</span>
            <h3>Let&apos;s make <em>something</em> together.</h3>
            <div className="cr-end-ctas">
              <a className="dv-btn dv-btn--primary" href={`mailto:${profile.email}`}>
                <span className="dv-btn-label"><span>Start a project</span></span>
                <span className="dv-btn-icon" aria-hidden="true">→</span>
              </a>
              <a className="dv-btn dv-btn--ghost" href={DRIVE_PORTFOLIO} target="_blank" rel="noopener noreferrer">
                <span className="dv-btn-label"><span>Full portfolio</span></span>
                <span className="dv-btn-icon" aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   Process, toolkit, journey
   ═══════════════════════════════════════════════════════════════════════ */
function Process() {
  return (
    <section className="dv-section cr-process" id="process">
      <div className="dv-wrap cr-process-grid">
        <div className="cr-process-intro">
          <span className="dv-label" data-reveal>(03) How I work</span>
          <h2 className="dv-h2" data-reveal>
            The creative <em>process</em>
          </h2>
          <p className="dv-head-note" data-reveal>
            Built like good software — with architecture, consistency and purpose.
          </p>
        </div>
        <ol className="cr-steps">
          {process.map((p, i) => (
            <li key={p.step} className="cr-step" data-reveal style={cssVars({ "--d": `${i * 0.06}s` })}>
              <span className="cr-step-n">{p.step}</span>
              <div>
                <h3>{p.title}</h3>
                <p>{p.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Toolkit() {
  return (
    <section className="dv-section cr-toolkit" aria-label="Toolkit">
      <div className="dv-wrap">
        <header className="dv-head">
          <span className="dv-label" data-reveal>(04) Tools & disciplines</span>
          <h2 className="dv-h2" data-reveal>
            Creative <em>toolkit</em>
          </h2>
        </header>
        <div className="cr-pills">
          {skills.map((s, i) => (
            <span
              key={s}
              className={`cr-pill cr-pill--${i % 4}`}
              data-reveal
              style={cssVars({ "--d": `${(i % 6) * 0.04}s` })}
            >
              {s}
            </span>
          ))}
        </div>

        <div className="cr-roles">
          <span className="dv-label" data-reveal>The journey</span>
          <ul>
            {roles.map((r) => (
              <li key={`${r.title}-${r.org}`} className="cr-role" data-reveal>
                <span className="cr-role-title">{r.title}</span>
                <span className="cr-role-org">{r.org}</span>
                <span className="cr-role-period dv-mono">{r.period}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function Paint() {
  return (
    <section className="dv-section cr-paint" id="paint">
      <div className="dv-wrap">
        <header className="dv-head">
          <span className="dv-label" data-reveal>(06) Interactive</span>
          <h2 className="dv-h2" data-reveal>
            Paint <em>with me</em>
          </h2>
          <p className="dv-head-note" data-reveal>Art is participation. Make something — download it, it&apos;s yours.</p>
        </header>
        <div data-reveal>
          <Suspense fallback={<div className="cr-paint-fallback" />}>
            <MiniPaint />
          </Suspense>
        </div>
      </div>
    </section>
  );
}

function Contact() {
  const mailRef = useMagnetic<HTMLAnchorElement>(0.18);
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  return (
    <section className="dv-contact cr-contact" id="contact">
      <div className="dv-contact-glow" aria-hidden="true" />
      <div className="dv-wrap">
        <span className="dv-label" data-reveal>(07) Let&apos;s collaborate</span>
        <h2 className="dv-contact-title" data-reveal>
          Got a vision? Let&apos;s make it <em>real.</em>
        </h2>
        <div className="dv-contact-mail" data-reveal>
          <a ref={mailRef} href={`mailto:${profile.email}`} data-cursor="Say hi">{profile.email}</a>
          <button type="button" className="dv-copy" onClick={copy} aria-live="polite">
            {copied ? "Copied ✓" : "Copy"}
          </button>
        </div>
        <div className="dv-contact-grid">
          <div data-reveal>
            <span className="dv-mono dv-muted">Follow</span>
            <ul>
              <li><a className="dv-ulink" href={profile.instagram} target="_blank" rel="noopener noreferrer">Instagram · @onlyzainss</a></li>
              <li><a className="dv-ulink" href={profile.instagramCreative} target="_blank" rel="noopener noreferrer">Art page · @c.art.___</a></li>
              <li><a className="dv-ulink" href={profile.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a></li>
            </ul>
          </div>
          <div data-reveal>
            <span className="dv-mono dv-muted">Other worlds</span>
            <ul>
              <li><Link className="dv-ulink" to="/dev">Developer portfolio →</Link></li>
              <li><Link className="dv-ulink" to="/">Back to the gateway</Link></li>
            </ul>
          </div>
          <div data-reveal>
            <span className="dv-mono dv-muted">Available for</span>
            <ul>
              <li>Brand & content partnerships</li>
              <li>AI video production</li>
            </ul>
          </div>
        </div>
      </div>
      <footer className="dv-footer">
        <div className="dv-wrap dv-footer-row">
          <span>© {new Date().getFullYear()} {profile.name}</span>
          <span className="dv-hide-sm">Designed with intent</span>
          <button type="button" className="dv-ulink" onClick={() => scrollToTarget(0)}>Back to top ↑</button>
        </div>
        <div className="dv-wordmark cr-wordmark" aria-hidden="true">
          <span>create</span>
        </div>
      </footer>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   Page
   ═══════════════════════════════════════════════════════════════════════ */
export default function CreativePortfolio() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [arrived] = useState(() => consumeArrival("creative"));
  const onDone = useCallback(() => setReady(true), []);

  useEffect(() => {
    const html = document.documentElement;
    html.classList.add("dv-page", "cr-page");
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    const stop = startSmoothScroll();
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => {
      stop();
      html.classList.remove("dv-page", "cr-page", "dv-locked");
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, []);

  useReveal(rootRef, ready);

  return (
    <div className={`dv-root cr-root${ready ? " is-ready" : ""}`} ref={rootRef}>
      {arrived && <Arrival world="creative" />}
      <Preloader onDone={onDone} skip={arrived} first="Creative" last="Studio" storageKey="cr-preloaded" />
      <Cursor />
      <Nav
        links={LINKS}
        status="Open for briefs"
        cta={{ label: "Email me", href: `mailto:${profile.email}`, cursor: "Hello" }}
      />
      <main>
        <Hero />
        <Marquee
          items={["Brand Identity", "AI Video", "Art Direction", "Motion", "Photography", "Content Strategy", "VFX & Sound", "Campaigns"]}
        />
        <About />
        <WorkGallery />
        <Process />
        <Toolkit />
        <Wall />
        <Paint />
        <Contact />
      </main>
      <div className="dv-grain" aria-hidden="true" />
    </div>
  );
}
