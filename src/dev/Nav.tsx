import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { config } from "../config";
import { lockScroll, scrollToTarget } from "./smooth";

export interface NavLink { id: string; label: string }

const DEV_LINKS: NavLink[] = [
  { id: "work", label: "Work" },
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "stack", label: "Stack" },
  { id: "contact", label: "Contact" },
];

interface Props {
  links?: NavLink[];
  /** no longer shown: the badge is now a Back button */
  mark?: string;
  status?: string;
  cta?: { label: string; href: string; cursor?: string };
  /** where "Gateway"/home links go */
  homeLabel?: string;
}

export default function Nav({
  links: LINKS = DEV_LINKS,
  status = "Available",
  cta = { label: "Resume", href: config.contact.resume, cursor: "CV" },
  homeLabel = "Gateway",
}: Props) {
  const [active, setActive] = useState("");
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [progress, setProgress] = useState(0);

  // Hide on scroll down, reveal on scroll up; track page progress.
  useEffect(() => {
    let last = window.scrollY;
    let ticking = false;
    const update = () => {
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScrolled(y > 40);
      setHidden(y > last && y > 320);
      setProgress(max > 0 ? y / max : 0);
      last = y;
      ticking = false;
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    update();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Active section
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    LINKS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    lockScroll(open);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => () => lockScroll(false), []);

  const go = (id: string) => {
    setOpen(false);
    // let the menu start closing before scrolling
    setTimeout(() => scrollToTarget(`#${id}`), open ? 350 : 0);
  };

  return (
    <>
      <div className="dv-progress" style={{ transform: `scaleX(${progress})` }} aria-hidden="true" />
      <header
        className={`dv-nav${hidden && !open ? " is-hidden" : ""}${scrolled ? " is-scrolled" : ""}${open ? " is-open" : ""}`}
      >
        {/* Back to the main screen (the world picker) */}
        <Link to="/" className="dv-nav-logo dv-nav-back" aria-label="Back to the main screen" data-cursor="Back">
          <span className="dv-logo-mark" aria-hidden="true">
            <span className="dv-back-arrow">←</span>
          </span>
          <span className="dv-logo-text">Back</span>
        </Link>

        <nav className="dv-nav-links" aria-label="Sections">
          {LINKS.map(({ id, label }) => (
            <a
              key={id}
              href={`#${id}`}
              className={active === id ? "is-active" : ""}
              onClick={(e) => { e.preventDefault(); go(id); }}
            >
              <span data-text={label}>{label}</span>
            </a>
          ))}
        </nav>

        <div className="dv-nav-right">
          <span className="dv-status">
            <i /> {status}
          </span>
          <a className="dv-nav-cta" href={cta.href} target="_blank" rel="noopener noreferrer" data-cursor={cta.cursor}>
            {cta.label} <span aria-hidden="true">↗</span>
          </a>
          <button
            type="button"
            className="dv-burger"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="dv-menu"
            onClick={() => setOpen((v) => !v)}
          >
            <span />
            <span />
          </button>
        </div>
      </header>

      <div id="dv-menu" className={`dv-menu${open ? " is-open" : ""}`} aria-hidden={!open}>
        <nav className="dv-menu-links" aria-label="Menu">
          {LINKS.map(({ id, label }, i) => (
            <a
              key={id}
              href={`#${id}`}
              style={{ transitionDelay: open ? `${0.12 + i * 0.05}s` : "0s" }}
              onClick={(e) => { e.preventDefault(); go(id); }}
              tabIndex={open ? 0 : -1}
            >
              <small>0{i + 1}</small>
              {label}
            </a>
          ))}
        </nav>
        <div className="dv-menu-foot">
          <a href={`mailto:${config.contact.email}`} tabIndex={open ? 0 : -1}>{config.contact.email}</a>
          <div>
            <a href={config.contact.github} target="_blank" rel="noopener noreferrer" tabIndex={open ? 0 : -1}>GitHub</a>
            <a href={config.contact.linkedin} target="_blank" rel="noopener noreferrer" tabIndex={open ? 0 : -1}>LinkedIn</a>
            <a href={config.contact.resume} target="_blank" rel="noopener noreferrer" tabIndex={open ? 0 : -1}>Resume</a>
            <Link to="/" tabIndex={open ? 0 : -1}>{homeLabel}</Link>
          </div>
        </div>
      </div>
    </>
  );
}
