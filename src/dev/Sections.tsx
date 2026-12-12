import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { config } from "../config";
import { useLocalTime, useMagnetic } from "./hooks";
import { isFinePointer, onScrollVelocity, prefersReducedMotion, scrollToTarget } from "./smooth";

gsap.registerPlugin(ScrollTrigger);

const cssVars = (v: Record<string, string | number>) => v as React.CSSProperties;

/* ═══════════════════════════════════════════════════════════════════════
   Marquee — skews with scroll velocity
   ═══════════════════════════════════════════════════════════════════════ */
const MARQUEE = [
  "AI Engineering",
  "LLM Agents",
  "Full-Stack",
  "Computer Vision",
  "ML Pipelines",
  "Automation",
  "Brand Content",
  "Motion & Video",
];

export function Marquee({ items = MARQUEE }: { items?: string[] }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    let target = 0, current = 0, raf = 0;
    const off = onScrollVelocity((v) => { target = Math.max(-1, Math.min(1, v / 30)); });
    const loop = () => {
      current += (target - current) * 0.08;
      target *= 0.92;
      el.style.setProperty("--skew", `${(current * -8).toFixed(2)}deg`);
      el.style.setProperty("--boost", (1 + Math.abs(current) * 3).toFixed(2));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { off(); cancelAnimationFrame(raf); };
  }, []);

  const row = (
    <>
      {items.map((m) => (
        <span key={m} className="dv-marquee-item">
          {m}
          <i aria-hidden="true">✳</i>
        </span>
      ))}
    </>
  );

  return (
    <div className="dv-marquee" ref={ref} aria-label={items.join(", ")}>
      <div className="dv-marquee-track" aria-hidden="true">
        <div>{row}</div>
        <div>{row}</div>
      </div>
      <div className="dv-marquee-track dv-marquee-track--rev" aria-hidden="true">
        <div>{row}</div>
        <div>{row}</div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   About — scroll-scrubbed manifesto + counters
   ═══════════════════════════════════════════════════════════════════════ */
export function Counter({ value, suffix }: { value: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion()) { setN(value); return; }
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const step = (now: number) => {
        const p = Math.min(1, (now - t0) / 1400);
        setN(Math.round((1 - Math.pow(1 - p, 4)) * value));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, { threshold: 0.6 });
    io.observe(el);
    return () => io.disconnect();
  }, [value]);
  return (
    <span ref={ref} className="dv-stat-n">
      {String(n).padStart(2, "0")}
      <sup>{suffix}</sup>
    </span>
  );
}

export function About() {
  const textRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const el = textRef.current;
    if (!el || prefersReducedMotion()) return;
    const words = el.querySelectorAll(".dv-word");
    const tween = gsap.fromTo(
      words,
      { opacity: 0.14 },
      {
        opacity: 1,
        ease: "none",
        stagger: 0.1,
        scrollTrigger: {
          trigger: el,
          start: "top 80%",
          end: "bottom 45%",
          scrub: true,
        },
      }
    );
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, []);

  const words = config.about.statement.split(" ");

  return (
    <section className="dv-section dv-about" id="about" data-sheet>
      <div className="dv-wrap">
        <div className="dv-about-grid">
          <span className="dv-label" data-reveal>(01) About</span>

          <div>
            <p className="dv-manifesto" ref={textRef}>
              {words.map((w, i) => (
                <span key={i} className="dv-word">
                  {w}{" "}
                </span>
              ))}
            </p>

            <div className="dv-stats">
              {config.about.stats.map((s, i) => (
                <div className="dv-stat" key={s.label} data-reveal style={cssVars({ "--d": `${i * 0.08}s` })}>
                  <Counter value={s.value} suffix={s.suffix} />
                  <span className="dv-stat-l">{s.label}</span>
                </div>
              ))}
            </div>

            <div className="dv-edu" data-reveal>
              <div className="dv-edu-icon" aria-hidden="true">🎓</div>
              <div>
                <span className="dv-mono dv-muted">Education</span>
                <h3>{config.education.degree}</h3>
                <p>{config.education.school}</p>
              </div>
              <span className="dv-mono dv-edu-period">{config.education.period}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   Experience — accordion timeline
   ═══════════════════════════════════════════════════════════════════════ */
export function Experience() {
  const [open, setOpen] = useState(0);

  return (
    <section className="dv-section dv-exp" id="experience" data-sheet>
      <div className="dv-wrap">
        <header className="dv-head">
          <span className="dv-label" data-reveal>(03) Experience</span>
          <h2 className="dv-h2" data-words>
            Where I&apos;ve <em>worked</em>
          </h2>
        </header>

        <ol className="dv-jobs">
          {config.experiences.map((job, i) => {
            const isOpen = open === i;
            return (
              <li key={job.company} className={`dv-job${isOpen ? " is-open" : ""}`} data-reveal>
                <button
                  type="button"
                  className="dv-job-head"
                  aria-expanded={isOpen}
                  onClick={() => setOpen(isOpen ? -1 : i)}
                >
                  <span className="dv-job-period dv-mono">
                    {job.current && <i className="dv-live" aria-hidden="true" />}
                    {job.period}
                  </span>
                  <span className="dv-job-role">{job.role}</span>
                  <span className="dv-job-company">
                    {job.company} <small>{job.country} · {job.mode}</small>
                  </span>
                  <span className="dv-job-toggle" aria-hidden="true" />
                </button>
                <div className="dv-job-body">
                  <div>
                    <ul>
                      {job.points.map((p) => (
                        <li key={p}>{p}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>

        <div className="dv-lead">
          <span className="dv-label" data-reveal>Leadership & community</span>
          <div className="dv-lead-list">
            {config.coCurricular.map((c, i) => (
              <div key={`${c.role}-${c.org}`} className="dv-lead-item" data-reveal style={cssVars({ "--d": `${i * 0.05}s` })}>
                <span>{c.role}</span>
                <strong>{c.org}</strong>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   Stack — bento grid with cursor spotlight + live GitHub card
   ═══════════════════════════════════════════════════════════════════════ */
interface GhRepo { name: string; language: string | null; html_url: string; pushed_at: string; fork: boolean }

function GitHubCard() {
  const [repos, setRepos] = useState<GhRepo[] | null>(null);
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    const user = config.social.github;
    fetch(`https://api.github.com/users/${user}/repos?per_page=100&sort=pushed`)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((data: GhRepo[]) => {
        if (cancelled || !Array.isArray(data)) return;
        const own = data.filter((r) => !r.fork);
        setCount(own.length);
        setRepos(own.slice(0, 3));
      })
      .catch(() => { /* keep the static fallback */ });
    return () => { cancelled = true; };
  }, []);

  return (
    <a
      className="dv-bento-card dv-bento-gh"
      href={config.contact.github}
      target="_blank"
      rel="noopener noreferrer"
      data-cursor="GitHub"
      data-reveal
    >
      <div className="dv-bento-top">
        <span className="dv-mono dv-muted">Open source</span>
        <span aria-hidden="true">↗</span>
      </div>
      <div className="dv-gh-count">
        {count ?? config.about.stats[3].value}
        <span>public repos</span>
      </div>
      <ul className="dv-gh-list">
        {(repos ?? []).map((r) => (
          <li key={r.name}>
            <span>{r.name.replace(/[-_]/g, " ")}</span>
            <em>{r.language ?? "—"}</em>
          </li>
        ))}
        {!repos && <li><span>@{config.social.github}</span><em>GitHub</em></li>}
      </ul>
    </a>
  );
}

export function Stack() {
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid || !isFinePointer()) return;
    const onMove = (e: PointerEvent) => {
      grid.querySelectorAll<HTMLElement>(".dv-bento-card").forEach((card) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - r.left}px`);
        card.style.setProperty("--my", `${e.clientY - r.top}px`);
      });
    };
    grid.addEventListener("pointermove", onMove);
    return () => grid.removeEventListener("pointermove", onMove);
  }, []);

  const icons = ["{ }", "◎", "▤", "⟳", "✦"];

  return (
    <section className="dv-section dv-stack-sec" id="stack" data-sheet>
      <div className="dv-wrap">
        <header className="dv-head">
          <span className="dv-label" data-reveal>(04) Capabilities</span>
          <h2 className="dv-h2" data-words>
            The <em>toolkit</em>
          </h2>
        </header>

        <div className="dv-bento" ref={gridRef}>
          {config.skills.map((s, i) => (
            <div
              key={s.group}
              className={`dv-bento-card dv-bento-${i}`}
              data-reveal
              style={cssVars({ "--d": `${i * 0.06}s` })}
            >
              <div className="dv-bento-top">
                <span className="dv-bento-icon" aria-hidden="true">{icons[i]}</span>
                <span className="dv-mono dv-muted">{String(s.items.length).padStart(2, "0")}</span>
              </div>
              <h3>{s.group}</h3>
              <div className="dv-tags">
                {s.items.map((it) => (
                  <span className="dv-tag" key={it}>{it}</span>
                ))}
              </div>
            </div>
          ))}
          <GitHubCard />
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   Beyond — links to Play & Creative
   ═══════════════════════════════════════════════════════════════════════ */
export function Beyond() {
  return (
    <section className="dv-section dv-beyond" aria-label="Beyond the portfolio">
      <div className="dv-wrap">
        <span className="dv-label" data-reveal>(05) Beyond the code</span>
        <div className="dv-beyond-grid">
          <Link to="/play" viewTransition className="dv-beyond-card" data-reveal data-cursor="Play">
            <span className="dv-beyond-glyph" aria-hidden="true">♞</span>
            <span className="dv-mono dv-muted">Interactive</span>
            <h3>Play chess <em>against me</em></h3>
            <p>Take on my engine — and chat with my AI twin while you think.</p>
            <span className="dv-beyond-arrow" aria-hidden="true">→</span>
          </Link>
          <Link to="/creative" viewTransition className="dv-beyond-card dv-beyond-card--warm" data-reveal data-cursor="Enter">
            <span className="dv-beyond-glyph" aria-hidden="true">✦</span>
            <span className="dv-mono dv-muted">Portfolio</span>
            <h3>The <em>creative</em> side</h3>
            <p>Brand content, AI video and art direction for clients in the UK, US, UAE, Switzerland & Pakistan.</p>
            <span className="dv-beyond-arrow" aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   Contact + footer
   ═══════════════════════════════════════════════════════════════════════ */
export function Contact() {
  const time = useLocalTime(config.social.timezone);
  const mailRef = useMagnetic<HTMLAnchorElement>(0.18);
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(config.contact.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${config.contact.email}`;
    }
  };

  const socials = [
    { label: "GitHub", href: config.contact.github },
    { label: "LinkedIn", href: config.contact.linkedin },
    { label: "X / Twitter", href: config.contact.twitter },
    { label: "Instagram", href: config.contact.instagram },
    { label: "WhatsApp", href: config.contact.whatsapp },
  ];

  return (
    <section className="dv-contact" id="contact" data-sheet>
      <div className="dv-contact-glow" aria-hidden="true" />
      <div className="dv-wrap">
        <span className="dv-label" data-reveal>(06) Contact</span>
        <h2 className="dv-contact-title" data-words>
          Let&apos;s build something <em>remarkable.</em>
        </h2>

        <div className="dv-contact-mail" data-reveal>
          <a ref={mailRef} href={`mailto:${config.contact.email}`} data-cursor="Say hi">
            {config.contact.email}
          </a>
          <button type="button" className="dv-copy" onClick={copy} aria-live="polite">
            {copied ? "Copied ✓" : "Copy"}
          </button>
        </div>

        <div className="dv-contact-grid">
          <div data-reveal>
            <span className="dv-mono dv-muted">Socials</span>
            <ul>
              {socials.map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className="dv-ulink">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div data-reveal>
            <span className="dv-mono dv-muted">Direct</span>
            <ul>
              <li><a href={`tel:${config.contact.phone.replace(/\s/g, "")}`} className="dv-ulink">{config.contact.phone}</a></li>
              <li><a href={config.contact.resume} target="_blank" rel="noopener noreferrer" className="dv-ulink">Resume (PDF)</a></li>
            </ul>
          </div>
          <div data-reveal>
            <span className="dv-mono dv-muted">Location</span>
            <ul>
              <li>{config.social.location}</li>
              <li>{time} PKT · GMT+5</li>
            </ul>
          </div>
        </div>
      </div>

      <footer className="dv-footer">
        <div className="dv-wrap dv-footer-row">
          <span>© {new Date().getFullYear()} {config.developer.name}</span>
          <span className="dv-hide-sm">Designed & engineered in Islamabad</span>
          <button type="button" className="dv-ulink" onClick={() => scrollToTarget(0)}>
            Back to top ↑
          </button>
        </div>
        <div className="dv-wordmark" aria-hidden="true">
          <span>ZAIN</span>
        </div>
      </footer>
    </section>
  );
}
