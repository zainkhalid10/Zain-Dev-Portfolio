import { useEffect } from "react";
import { Link } from "react-router-dom";
import { config } from "../config";
import "../dev/dev.css";
import "./MyWorks.css";

const MyWorks = () => {
  useEffect(() => {
    const html = document.documentElement;
    html.classList.add("dv-page");
    window.scrollTo(0, 0);
    return () => html.classList.remove("dv-page");
  }, []);

  return (
    <div className="dv-root mw-page">
      <div className="dv-wrap">
        <header className="mw-head">
          <Link to="/dev" viewTransition className="mw-back">
            <span aria-hidden="true">←</span> Back to portfolio
          </Link>
          <span className="dv-label">Archive</span>
          <h1 className="dv-h2">
            All <em>work</em>
            <sup>{String(config.projects.length).padStart(2, "0")}</sup>
          </h1>
        </header>

        <div className="mw-grid">
          {config.projects.map((p, i) => (
            <a
              key={p.id}
              href={p.live || p.github}
              target="_blank"
              rel="noopener noreferrer"
              className="mw-card"
              style={{ ["--hue" as string]: p.hue, animationDelay: `${i * 0.06}s` } as React.CSSProperties}
            >
              <div className="mw-visual">
                {p.image ? (
                  <img src={p.image} alt="" loading="lazy" decoding="async" />
                ) : (
                  <span className="mw-word">{p.title}</span>
                )}
              </div>
              <div className="mw-info">
                <div className="mw-top">
                  <span className="dv-mono">{String(i + 1).padStart(2, "0")}</span>
                  <span className="dv-mono dv-muted">{p.category} · {p.year}</span>
                </div>
                <h2>{p.title}</h2>
                <p>{p.description}</p>
                <div className="dv-tags">
                  {p.stack.map((s) => (
                    <span key={s} className="dv-tag">{s}</span>
                  ))}
                </div>
              </div>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MyWorks;
