/**
 * Creative portfolio — the warm, editorial twin of the developer site.
 * Shares the engine (smooth scroll, reveal, cursor, shader, nav) and swaps
 * the palette: ember / amber, serif-led typography.
 */
import { Fragment, useCallback, useEffect, useRef, useState } from "react";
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
import { BRAND_MEDIA, type Clip, DRIVE_PORTFOLIO, driveImg, process, profile, roles, skills, stats, works } from "./content";
import Wall from "./Wall";
import { scrambleIn, useScrollMotion } from "../dev/motion";
import "../dev/dev.css";
import { createPaintPour, landAt, PAINTS } from "./paintPour";
import { createWalkerScene } from "./walker";
import "./creative.css";

gsap.registerPlugin(ScrollTrigger);

const cssVars = (v: Record<string, string | number>) => v as React.CSSProperties;

const LINKS = [
  { id: "work", label: "Work" },
  { id: "about", label: "About" },
  { id: "wall", label: "Wall" },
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
          <b>Clients in</b> UK · US · UAE · Switzerland · Pakistan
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
            brands across the UK, US, UAE, Switzerland &amp; Pakistan.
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
   About — counters
   ═══════════════════════════════════════════════════════════════════════ */
function About() {
  const ref = useRef<HTMLDivElement>(null);

  // Each number drops from a little above into its cell, with a small
  // bounce as it lands; the label fades in once its number has landed.
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const nums = el.querySelectorAll(".dv-stat-n");
    const labels = el.querySelectorAll(".dv-stat-l");
    gsap.set(nums, { yPercent: -90, autoAlpha: 0 });
    gsap.set(labels, { autoAlpha: 0, y: 8 });
    const tl = gsap.timeline({
      scrollTrigger: { trigger: el, start: "top 82%", once: true },
    });
    tl.to(nums, { yPercent: 0, autoAlpha: 1, duration: 0.9, ease: "bounce.out", stagger: 0.12 })
      .to(labels, { autoAlpha: 1, y: 0, duration: 0.5, ease: "power2.out", stagger: 0.12 }, 0.45);
    return () => { tl.scrollTrigger?.kill(); tl.kill(); };
  }, []);

  return (
    <section className="dv-section cr-about" id="about" data-sheet>
      <div className="dv-wrap">
        <div className="dv-stats cr-stats" ref={ref}>
          {stats.map((s) => (
            <div className="dv-stat" key={s.label}>
              <Counter value={s.value} suffix={s.suffix} />
              <span className="dv-stat-l">{s.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   Work — big brand names; hovering one swaps in its card beside the list
   ═══════════════════════════════════════════════════════════════════════ */

/* All brand cards sit stacked in one frame. When the focused brand changes,
   its card wipes in over the last one from the side it sits on in the list
   (later name → from the right), while the old card is pushed back. */
/* Plays a brand's clips back to back (one clip just loops). Only the focused
   card plays; the rest stay paused on their poster frame. */
function BrandVideo({ clips, active, label }: { clips: Clip[]; active: boolean; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [n, setN] = useState(0);
  const c = clips[n % clips.length];

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (active) v.play().catch(() => {});
    else v.pause();
  }, [active, n]);

  // Start from the first clip each time the brand comes back into focus.
  useEffect(() => {
    if (active) setN(0);
  }, [active]);

  return (
    <>
      <img className="cr-bcard-backdrop" src={c.poster} alt="" aria-hidden="true" loading="lazy" decoding="async" />
      <video
        ref={ref}
        key={c.src}
        src={c.src}
        poster={c.poster}
        muted
        playsInline
        loop={clips.length === 1}
        preload="none"
        aria-label={label}
        onEnded={() => setN((x) => x + 1)}
      />
    </>
  );
}

/* Cycles a brand's stills while its card is focused: each one fades in with
   a slow push-in, and the blurred backdrop follows the current image. */
function BrandSlides({ images, active, label }: { images: string[]; active: boolean; label: string }) {
  const [n, setN] = useState(0);

  useEffect(() => {
    if (!active) { setN(0); return; }
    if (prefersReducedMotion()) return;
    const id = setInterval(() => setN((x) => (x + 1) % images.length), 1800);
    return () => clearInterval(id);
  }, [active, images.length]);

  return (
    <>
      {images.map((src, i) => (
        <img
          key={`bg-${src}`}
          className={`cr-bcard-backdrop cr-slide-bg${i === n ? " is-on" : ""}`}
          src={src}
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
        />
      ))}
      {images.map((src, i) => (
        <img
          key={src}
          className={`cr-bcard-fit cr-slide${i === n ? " is-on" : ""}`}
          src={src}
          alt={i === n ? label : ""}
          aria-hidden={i !== n}
          loading="lazy"
          decoding="async"
        />
      ))}
    </>
  );
}

function BrandCard({ index, playing }: { index: number; playing: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const prev = useRef(index);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const layers = Array.from(root.querySelectorAll<HTMLElement>(".cr-bcard"));
    const from = prev.current;
    prev.current = index;
    const inL = layers[index], outL = layers[from];
    if (!inL) return;
    const art = (l: HTMLElement) => l.querySelector<HTMLElement>(".cr-bcard-media");
    const body = (l: HTMLElement) => Array.from(l.querySelectorAll<HTMLElement>(".cr-bcard-body > *"));

    // Hard-reset everything that isn't part of this swap, so a fast run of
    // hovers can never leave a half-wiped card behind.
    layers.forEach((l) => {
      gsap.killTweensOf([l, art(l), ...body(l)]);
      if (l !== inL && l !== outL) {
        gsap.set(l, { autoAlpha: 0, zIndex: 0, clipPath: "inset(0% 0% 0% 0%)" });
        gsap.set([art(l), ...body(l)], { clearProps: "transform,opacity" });
      }
    });

    if (from === index || !outL || prefersReducedMotion()) {
      layers.forEach((l, i) => gsap.set(l, { autoAlpha: i === index ? 1 : 0, zIndex: i === index ? 2 : 0, clipPath: "inset(0% 0% 0% 0%)" }));
      return;
    }

    const dir = index > from ? 1 : -1;
    gsap.set(outL, { zIndex: 1, autoAlpha: 1 });
    gsap.set(inL, { zIndex: 2, autoAlpha: 1 });

    const tl = gsap.timeline({
      defaults: { duration: 0.6, ease: "power3.out" },
      onComplete: () => {
        gsap.set(outL, { autoAlpha: 0, zIndex: 0 });
        gsap.set(art(outL), { clearProps: "transform,opacity" });
      },
    });
    tl.fromTo(
      inL,
      { clipPath: dir > 0 ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)" },
      { clipPath: "inset(0% 0% 0% 0%)" },
      0
    )
      .fromTo(art(inL), { xPercent: dir * 22, scale: 1.12 }, { xPercent: 0, scale: 1 }, 0)
      .fromTo(body(inL), { y: 12, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.03, duration: 0.45 }, 0.1)
      .to(art(outL), { xPercent: -dir * 14, scale: 0.95, opacity: 0.35 }, 0);
    return () => { tl.progress(1); };
  }, [index]);

  return (
    <div className="cr-bframe" ref={ref} aria-live="polite">
      {works.map((w, i) => {
        const m = BRAND_MEDIA[w.id];
        return (
          <article
            key={w.id}
            className="cr-bcard"
            style={cssVars({ "--acc": w.accent })}
            aria-hidden={i !== index}
          >
            <div className="cr-bcard-art">
              <div className="cr-bcard-media">
                {/* Media is fitted whole (no crop) at any screen size; a blurred
                    copy fills the leftover space so the frame never looks empty. */}
                {m?.clips?.length ? (
                  <BrandVideo clips={m.clips} active={playing && i === index} label={`${w.title} — work sample`} />
                ) : m?.images?.length ? (
                  <BrandSlides images={m.images} active={playing && i === index} label={`${w.title} — work sample`} />
                ) : m?.image || w.cover ? (
                  <>
                    <img className="cr-bcard-backdrop" src={m?.image ?? driveImg(w.cover!, 900)} alt="" aria-hidden="true" loading="lazy" decoding="async" />
                    <img className="cr-bcard-fit" src={m?.image ?? driveImg(w.cover!, 900)} alt={`${w.title} — work sample`} loading="lazy" decoding="async" />
                  </>
                ) : w.logo ? (
                  <img
                    className={`cr-bcard-logo${w.plate ? " cr-bcard-logo--plate" : ""}`}
                    src={w.logo}
                    alt={`${w.title} logo`}
                    loading="lazy"
                    decoding="async"
                    style={{ mixBlendMode: w.blend, filter: w.invert ? "invert(1)" : undefined }}
                  />
                ) : (
                  <span className="cr-bcard-word">{w.title}</span>
                )}
              </div>
              {w.region && <span className="cr-card-region dv-mono">{w.region}</span>}
              <span className="cr-bcard-num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
            </div>
            <div className="cr-bcard-body">
              <div className="cr-card-meta">
                <span className="dv-mono">{w.category}</span>
                {w.via && <span className="dv-mono cr-via">via {w.via}</span>}
                {w.year && <span className="dv-mono dv-muted">{w.year}</span>}
              </div>
              <div className="cr-bcard-row">
                <h3>{w.title}</h3>
                {w.drive && (
                  <a
                    className="cr-card-link"
                    href={w.drive}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="Watch"
                    tabIndex={i === index ? 0 : -1}
                  >
                    View work <span aria-hidden="true">↗</span>
                  </a>
                )}
              </div>
              <div className="dv-tags">
                {w.tags.slice(0, 3).map((t) => <span key={t} className="dv-tag">{t}</span>)}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}

function WorkGallery() {
  const [shown, setShown] = useState(0);
  const [hovering, setHovering] = useState(false);
  // Card is open while the pointer (or keyboard focus) is on the names or the
  // card itself; otherwise it collapses to a small lens. Touch screens have no
  // hover, so there it always stays open.
  const [engaged, setEngaged] = useState(false);
  // Only a brand name opens the card. Leaving the names closes it after a
  // short grace period, which the card cancels if the pointer lands on it
  // while open (so "View work" stays reachable). Hovering the closed lens or
  // the empty space around it never opens it.
  const closeT = useRef(0);
  const open = () => { clearTimeout(closeT.current); setEngaged(true); };
  const closeSoon = () => {
    clearTimeout(closeT.current);
    closeT.current = window.setTimeout(() => setEngaged(false), 320);
  };
  const keepIfOpen = () => { if (engaged) clearTimeout(closeT.current); };
  useEffect(() => () => clearTimeout(closeT.current), []);
  const [canHover] = useState(() => isFinePointer());
  const collapsed = canHover && !engaged;
  // American Darling and Vector lead, the brands done through Vector nest
  // under it, then independent clients.
  const lead = ["american-darling", "vector"];
  const brandGroups = [
    { key: "agency", label: "", items: lead.map((id) => works.findIndex((w) => w.id === id)) },
    { key: "via", label: "↳ Clients via Vector", items: works.flatMap((w, i) => (w.via === "Vector" ? [i] : [])) },
    { key: "own", label: "Independent", items: works.flatMap((w, i) => (!lead.includes(w.id) && !w.via ? [i] : [])) },
  ];
  const sectionRef = useRef<HTMLElement>(null);

  // Idle: while the lens is closed and the section is on screen, flick
  // through the brands on their own so the lens is always alive.
  useEffect(() => {
    const el = sectionRef.current;
    if (!collapsed || !el || prefersReducedMotion()) return;
    let id = 0;
    const io = new IntersectionObserver(([e]) => {
      clearInterval(id);
      if (e.isIntersecting) id = window.setInterval(() => setShown((x) => (x + 1) % works.length), 1400);
    }, { threshold: 0.25 });
    io.observe(el);
    return () => { io.disconnect(); clearInterval(id); };
  }, [collapsed]);
  const nowRef = useRef<HTMLSpanElement>(null);

  // Same opening as the creative process: the title fills the screen, the
  // scroll flies the camera through it, and the brands + lens grow out of
  // the depth behind it. Then the section unpins and scrolls on as normal.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || prefersReducedMotion()) return;
    const title = section.querySelector<HTMLElement>(".cr-work-dive .cr-dive-title");
    const content = section.querySelector<HTMLElement>(".cr-work-content");
    if (!title || !content) return;
    section.classList.add("is-diving");
    const ctx = gsap.context(() => {
      gsap.set(content, { autoAlpha: 0, scale: 0.12, force3D: true });
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => `+=${window.innerHeight * 1.5}`,
          pin: true,
          scrub: 1.6,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });
      tl.to(title, { scale: 7, autoAlpha: 0, duration: 1, ease: "power2.in" });
      tl.to(content, { autoAlpha: 1, scale: 1, duration: 1.2, ease: "sine.out" }, "-=0.45");
      tl.to({}, { duration: 0.25 }); // a beat to settle before it scrolls on
    }, section);
    return () => { ctx.revert(); section.classList.remove("is-diving"); };
  }, []);

  // "[CLIENT]" label decodes to whichever brand is in focus.
  useEffect(() => {
    const el = nowRef.current;
    if (!el) return;
    el.dataset.final = `[${works[shown].title}]`;
    if (prefersReducedMotion()) { el.textContent = el.dataset.final; return; }
    return scrambleIn(el, 0.45);
  }, [shown]);

  return (
    <section className="dv-section cr-work" id="work" ref={sectionRef}>
      {/* the big centred title you dive through (same as the process) */}
      <div className="cr-work-dive" aria-hidden="true">
        <div className="cr-dive-title">
          <span className="dv-label">(01) Selected clients</span>
          <h2>
            Work that <em>moves</em>
          </h2>
          <span className="cr-dive-hint dv-mono">Scroll to dive in ↓</span>
        </div>
      </div>
      <div className="dv-wrap cr-work-content">
        <header className="cr-work-head">
          <div>
            <span className="dv-label" data-reveal>(01) Selected clients</span>
            <h2 className="dv-h2" data-words>
              Work that <em>moves</em>
            </h2>
          </div>
          <div className="cr-work-count" aria-hidden="true">
            <span className="cr-work-count-n">{String(shown + 1).padStart(2, "0")}</span>
            <span className="dv-muted">/ {String(works.length).padStart(2, "0")}</span>
            <div className="cr-work-bar">
              <i style={{ transform: `scaleX(${(shown + 1) / works.length})` }} />
            </div>
          </div>
        </header>

        <div
          className="cr-brands"
          onFocusCapture={() => open()}
          onBlurCapture={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node)) setEngaged(false);
          }}
        >
          <div className="cr-brands-list">
            <span className="cr-brands-now dv-mono" ref={nowRef} aria-hidden="true" />
            <div
              className={`cr-brands-names${hovering ? " is-hovering" : ""}`}
              aria-label="Clients — hover or select one to see the work"
              onMouseEnter={() => setHovering(true)}
              onMouseLeave={() => { setHovering(false); closeSoon(); }}
            >
              {brandGroups.map((g) => (
                <div key={g.key} className={`cr-brands-group cr-brands-group--${g.key}`}>
                  {g.label && <span className="cr-brands-glabel dv-mono">{g.label}</span>}
                  <p className="cr-brands-line">
                    {g.items.map((i, n) => {
                      const w = works[i];
                      return (
                        <Fragment key={w.id}>
                          <span className="cr-brands-item">
                            <button
                              type="button"
                              className={`${i === shown ? "is-on" : ""}${w.cover ? " is-feat" : ""}`}
                              style={cssVars({ "--acc": w.accent })}
                              aria-pressed={i === shown}
                              onMouseEnter={() => { setShown(i); open(); }}
                              onFocus={() => setShown(i)}
                              onClick={() => setShown(i)}
                            >
                              {w.title}
                            </button>
                            {n < g.items.length - 1 && (
                              <span className="cr-brands-sep" aria-hidden="true">{"\u00a0/"}</span>
                            )}
                          </span>{" "}
                        </Fragment>
                      );
                    })}
                  </p>
                </div>
              ))}
            </div>
            <div className="cr-brands-cta" data-reveal>
              <span className="dv-mono dv-muted">Your brand next?</span>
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

          <div
            className={`cr-brands-card${collapsed ? " is-collapsed" : ""}`}
            onMouseEnter={keepIfOpen}
            onMouseLeave={() => { if (engaged) closeSoon(); }}
            style={cssVars({ "--acc": works[shown].accent })}
          >
            {/* Closed-lens dressing: brand-colour glow + spinning text ring */}
            <div className="cr-lens-deco" aria-hidden="true">
              <span className="cr-lens-glow" />
              <svg className="cr-lens-ring" viewBox="0 0 200 200">
                <defs>
                  <path id="cr-lens-path" d="M100,100 m-86,0 a86,86 0 1,1 172,0 a86,86 0 1,1 -172,0" />
                </defs>
                <text>
                  <textPath href="#cr-lens-path" startOffset="0">
                    Hover a brand ✦ Selected clients ✦ Hover a brand ✦ Selected clients ✦
                  </textPath>
                </text>
              </svg>
              {/* Closed lens shows the brand's logo; the video only plays once
                  a name is hovered and the card opens. */}
              <div className="cr-lens-logos">
                {works.map((w, i) => (
                  <div key={w.id} className={`cr-lens-logo${i === shown ? " is-on" : ""}`} style={cssVars({ "--acc": w.accent })}>
                    {w.logo ? (
                      <img
                        src={w.logo}
                        alt=""
                        className={w.plate ? "is-plate" : undefined}
                        loading="lazy"
                        decoding="async"
                        style={{ filter: w.invert ? "invert(1)" : undefined }}
                      />
                    ) : (
                      <span className="cr-lens-word">{w.title}</span>
                    )}
                  </div>
                ))}
              </div>
              <span className="cr-lens-name dv-mono">{works[shown].title}</span>
            </div>
            <BrandCard index={shown} playing={!collapsed} />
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
  const sectionRef = useRef<HTMLElement>(null);
  const [still, setStill] = useState(false);

  // Pinned "dive": the title fills the screen, scrolling flies the camera
  // through it, and each step grows out of the depth of the screen (small →
  // full size), holds, then is flown through to reveal the next one.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (prefersReducedMotion()) { setStill(true); return; }
    const title = section.querySelector<HTMLElement>(".cr-dive-title");
    const steps = Array.from(section.querySelectorAll<HTMLElement>(".cr-dive-step"));
    const dots = Array.from(section.querySelectorAll<HTMLElement>(".cr-dive-dots i"));
    const canvas = section.querySelector<HTMLCanvasElement>(".cr-dive-scene");
    if (!title || !steps.length) return;
    const scene = canvas ? createWalkerScene(canvas) : null;

    const ctx = gsap.context(() => {
      gsap.set(steps, { autoAlpha: 0, scale: 0.12, force3D: true });
      const starts: number[] = []; // timeline time each step starts arriving
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => `+=${window.innerHeight * (1.6 + steps.length * 1.5)}`,
          pin: true,
          scrub: 1.6, // heavier smoothing: the dive glides behind the scroll
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            // which step is on screen → progress dots
            const t = self.progress * tl.duration();
            let cur = -1;
            starts.forEach((st, i) => { if (t >= st) cur = i; });
            dots.forEach((d, i) => d.classList.toggle("is-on", i === cur));
            dots.forEach((d, i) => d.classList.toggle("is-past", i < cur));
            // the stick-figure scene: 0 → 4 across the four steps
            if (scene && starts.length) {
              let sp = 0;
              starts.forEach((st, i) => {
                const end = starts[i + 1] ?? tl.duration();
                if (t >= st) sp = i + Math.min(1, (t - st) / (end - st));
              });
              scene.set(sp);
            }
          },
        },
      });

      // 1 — dive into the title
      tl.to(title, { scale: 7, autoAlpha: 0, duration: 1, ease: "power2.in" });
      if (canvas) tl.fromTo(canvas, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6 }, "-=0.5");

      // 2 — each step emerges from the depth, holds, then is flown through
      steps.forEach((step, i) => {
        // the next step starts growing while the last one is still flying
        // past, so there is never an empty frame between them
        const at = i === 0 ? "-=0.4" : "-=0.7";
        tl.addLabel(`step${i}`, at);
        tl.to(step, { autoAlpha: 1, scale: 1, duration: 1.2, ease: "sine.out" }, `step${i}`);
        starts.push(tl.labels[`step${i}`]);
        tl.to({}, { duration: 0.9 }); // hold while the figure acts it out
        if (i < steps.length - 1) {
          // fly through gently: a modest zoom + fade is smoother than a huge one
          tl.to(step, { scale: 2.4, autoAlpha: 0, duration: 1.1, ease: "sine.in" });
        } else {
          tl.to({}, { duration: 1.6 }); // room for the delivery at the end
        }
      });
    }, section);

    return () => { ctx.revert(); scene?.destroy(); };
  }, []);

  return (
    <section className={`cr-process cr-dive${still ? " is-still" : ""}`} id="process" ref={sectionRef}>
      <div className="cr-dive-stage">
        <div className="cr-dive-title">
          <span className="dv-label">(02) How I work</span>
          <h2>
            The creative <em>process</em>
          </h2>
          <span className="cr-dive-hint dv-mono" aria-hidden="true">Scroll to dive in ↓</span>
        </div>

        {/* top-down stick figure acting out each step */}
        <canvas className="cr-dive-scene" aria-hidden="true" />

        {process.map((p) => (
          <article key={p.step} className="cr-dive-step has-bg">
            <div className="cr-dive-text">
              <span className="cr-dive-n">{p.step}</span>
              <h3>{p.title}</h3>
              <p>{p.body}</p>
            </div>
          </article>
        ))}

        <div className="cr-dive-dots" aria-hidden="true">
          {process.map((p) => (
            <i key={p.step}>{p.step}</i>
          ))}
        </div>
      </div>
    </section>
  );
}

function Toolkit() {
  const pillsRef = useRef<HTMLDivElement>(null);
  const journeyRef = useRef<HTMLOListElement>(null);

  // Journey: oldest role at the top. A glowing dot floats down the rail
  // with the scroll and lights each stop as it passes. At "Currently" the
  // rail forks into three branches; the dot splits and one runs down each
  // branch to a current role, all landing on the same level.
  useEffect(() => {
    const list = journeyRef.current;
    if (!list) return;
    const stops = Array.from(list.querySelectorAll<HTMLElement>(".cr-jstop"));
    const now = list.querySelector<HTMLElement>(".cr-jnow");
    const rail = list.querySelector<HTMLElement>(".cr-journey-rail");
    const svg = list.querySelector<SVGSVGElement>(".cr-jfork-svg");
    const branches = Array.from(list.querySelectorAll<HTMLElement>(".cr-jbranch"));
    if (!now || !rail || !svg) return;
    const base = Array.from(svg.querySelectorAll<SVGPathElement>(".cr-jfork-base"));
    const trail = Array.from(svg.querySelectorAll<SVGPathElement>(".cr-jfork-trail"));
    const dots = Array.from(svg.querySelectorAll<SVGCircleElement>(".cr-jfork-dot"));
    const fill = rail.querySelector<HTMLElement>(".cr-journey-fill");
    const dot = rail.querySelector<HTMLElement>(".cr-journey-dot");
    let forked = false;
    let nodeYs: number[] = []; // stop centres, measured on layout, not per frame
    let forkY = 0; // where the rail ends and the branches start
    let endY = 0; // level of the three current nodes
    let lens: number[] = [];
    let progress = 0;

    const center = (el: HTMLElement) => {
      let y = el.offsetHeight / 2;
      let x = el.offsetWidth / 2;
      for (let n: HTMLElement | null = el; n && n !== list; n = n.offsetParent as HTMLElement | null) {
        y += n.offsetTop;
        x += n.offsetLeft;
      }
      return { x, y };
    };

    const paint = () => {
      const y = progress * endY;
      const onRail = Math.min(1, y / forkY);
      // move only the fill and the dot (compositor transforms), instead of a
      // CSS variable on the list that restyles every row each frame
      if (fill) fill.style.transform = `scaleY(${onRail})`;
      if (dot) dot.style.transform = `translate3d(0, ${onRail * forkY}px, 0)`;
      if (forked !== y > forkY) {
        forked = y > forkY;
        list.classList.toggle("is-forked", forked);
      }
      stops.forEach((s, i) => {
        const on = y >= nodeYs[i] - 4;
        if (s.classList.contains("is-reached") !== on) s.classList.toggle("is-reached", on);
      });
      const f = Math.max(0, Math.min(1, (y - forkY) / Math.max(1, endY - forkY)));
      base.forEach((p, i) => {
        const at = lens[i] * f;
        trail[i].style.strokeDashoffset = String(lens[i] - at);
        const pt = p.getPointAtLength(at);
        dots[i].setAttribute("cx", String(pt.x));
        dots[i].setAttribute("cy", String(pt.y));
        dots[i].style.opacity = f > 0 && f < 1 ? "1" : "0";
        branches[i]?.classList.toggle("is-reached", f >= 0.999);
      });
    };

    const layout = () => {
      nodeYs = stops.map((s) => center(s.querySelector<HTMLElement>(".cr-jnode")!).y);
      const start = center(now.querySelector<HTMLElement>(".cr-jnode")!);
      forkY = start.y;
      rail.style.bottom = `${list.offsetHeight - forkY}px`;
      const ends = branches.map((b) => center(b.querySelector<HTMLElement>(".cr-jnode")!));
      endY = Math.max(...ends.map((e) => e.y), forkY + 1);
      ends.forEach((e, i) => {
        const mid = (forkY + e.y) / 2;
        const d = `M ${start.x} ${forkY} C ${start.x} ${mid}, ${e.x} ${mid}, ${e.x} ${e.y}`;
        base[i].setAttribute("d", d);
        trail[i].setAttribute("d", d);
      });
      lens = base.map((p) => p.getTotalLength());
      trail.forEach((t, i) => (t.style.strokeDasharray = String(lens[i])));
      paint();
    };

    layout();
    const ro = new ResizeObserver(layout);
    ro.observe(list);

    if (prefersReducedMotion()) {
      progress = 1;
      paint();
      return () => ro.disconnect();
    }
    const st = ScrollTrigger.create({
      trigger: list,
      start: "top 70%",
      end: "bottom 60%",
      scrub: 0.6,
      onUpdate: (self) => {
        progress = self.progress;
        paint();
      },
    });
    return () => {
      ro.disconnect();
      st.kill();
    };
  }, []);

  // Paint pours down from the Van Gogh piece above: a ribbon of paint runs
  // to each pill and lands with a splash, and the splash "writes" the pill
  // (it pops in, bordered in that paint). Scrubbed to the scroll.
  useEffect(() => {
    const el = pillsRef.current;
    const section = el?.closest<HTMLElement>(".cr-toolkit");
    const canvas = section?.querySelector<HTMLCanvasElement>(".cr-pour");
    if (!el || !section || !canvas || prefersReducedMotion()) return;
    const pills = Array.from(el.querySelectorAll<HTMLElement>(".cr-pill"));
    pills.forEach((p, i) => p.style.setProperty("--paint", PAINTS[i % PAINTS.length]));
    const pour = createPaintPour(canvas, section, pills);
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top 85%",
          endTrigger: el,
          end: "bottom 68%", // every pill is painted while it's still well in view
          scrub: 1,
          invalidateOnRefresh: true,
          onRefresh: () => pour.layout(),
        },
        onUpdate: () => pour.set(tl.progress()),
      });
      tl.to({}, { duration: 1 }, 0);
      pills.forEach((p, i) => {
        tl.fromTo(
          p,
          { autoAlpha: 0, scale: 0.4, rotation: gsap.utils.random(-12, 12) },
          { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.07, ease: "back.out(3)" },
          landAt(i, pills.length),
        );
      });
    }, section);
    return () => { ctx.revert(); pour.destroy(); };
  }, []);

  return (
    <section className="dv-section cr-toolkit" aria-label="Toolkit" data-sheet>
      {/* paint pouring down from the painting above */}
      <canvas className="cr-pour" aria-hidden="true" />
      <div className="dv-wrap">
        <header className="dv-head">
          <span className="dv-label" data-reveal>(03) Tools & disciplines</span>
          <h2 className="dv-h2" data-words>
            Creative <em>toolkit</em>
          </h2>
        </header>
        <div className="cr-pills" ref={pillsRef}>
          {skills.map((s, i) => (
            <span
              key={s}
              className={`cr-pill cr-pill--${i % 4}`}
            >
              {s}
            </span>
          ))}
        </div>

        <div className="cr-roles">
          <span className="dv-label" data-reveal>The journey</span>
          <ol className="cr-journey" ref={journeyRef}>
            <span className="cr-journey-rail" aria-hidden="true">
              <i className="cr-journey-fill" />
              <b className="cr-journey-dot" />
            </span>
            {[...roles]
              .filter((r) => !("current" in r))
              .reverse()
              .sort((a, b) => parseInt(a.period) - parseInt(b.period)) /* oldest first */
              .map((r) => (
                <li key={`${r.title}-${r.org}`} className="cr-jstop">
                  <span className="cr-jdate dv-mono">{r.period}</span>
                  <span className="cr-jnode" aria-hidden="true" />
                  <div className="cr-jbody">
                    <span className="cr-role-title">{r.title}</span>
                    <span className="cr-role-org">{r.org}</span>
                  </div>
                </li>
              ))}
            {/* The dot ends at "Currently", then the roles running today */}
            <li className="cr-jstop cr-jnow">
              <span className="cr-jdate dv-mono">Today</span>
              <span className="cr-jnode" aria-hidden="true" />
              <div className="cr-jbody">
                <span className="cr-role-title">
                  <em>Currently</em>
                </span>
              </div>
            </li>
            <li className="cr-jfork">
              <svg className="cr-jfork-svg" aria-hidden="true">
                {roles
                  .filter((r) => "current" in r)
                  .map((r) => (
                    <g key={r.org}>
                      <path className="cr-jfork-base" />
                      <path className="cr-jfork-trail" />
                      <circle className="cr-jfork-dot" r="6" />
                    </g>
                  ))}
              </svg>
              <div className="cr-jfork-row">
                {roles
                  .filter((r) => "current" in r)
                  .map((r) => (
                    <div key={`${r.title}-${r.org}`} className="cr-jbranch">
                      <span className="cr-jnode" aria-hidden="true" />
                      <span className="cr-jdate dv-mono">{r.period}</span>
                      <span className="cr-role-title">{r.title}</span>
                      <span className="cr-role-org">{r.org}</span>
                    </div>
                  ))}
              </div>
            </li>
          </ol>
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
    <section className="dv-contact cr-contact" id="contact" data-sheet>
      <div className="dv-contact-glow" aria-hidden="true" />
      <div className="dv-wrap">
        <span className="dv-label" data-reveal>(05) Let&apos;s collaborate</span>
        <h2 className="dv-contact-title" data-words>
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
  useScrollMotion(rootRef, ready);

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
        <Contact />
      </main>
      <div className="dv-grain" aria-hidden="true" />
    </div>
  );
}
