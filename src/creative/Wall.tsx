/**
 * The Wall — an Instagram-style living gallery.
 *
 * Drop any .jpg / .png / .webp / .avif into `src/creative/wall/` and it
 * appears here automatically (sorted by filename). Every tile links to
 * Instagram. Until photos are added, the wall fills itself with the real
 * client-work tiles so it never looks empty.
 *
 * Columns drift endlessly in opposite directions (pure CSS), lean with the
 * scroll on desktop, and pause whenever the wall is off-screen.
 */
import { useEffect, useMemo, useRef } from "react";
import { FaInstagram } from "react-icons/fa6";
import { isFinePointer, onScrollVelocity, prefersReducedMotion } from "../dev/smooth";
import { driveImg, profile, wallPhotos, works } from "./content";

const photos = Object.entries(
  import.meta.glob("./wall/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP}", {
    eager: true,
    query: "?url",
    import: "default",
  }) as Record<string, string>
)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([path, url]) => ({
    url,
    alt: path
      .split("/")
      .pop()!
      .replace(/\.[^.]+$/, "")
      .replace(/^\d+[-_ ]*/, "")
      .replace(/[-_]+/g, " ")
      .trim(),
  }));

const HANDLES = [
  { handle: "onlyzainss", label: "Personal", url: profile.instagram },
  { handle: "c.art.___", label: "Art page", url: profile.instagramCreative },
];

type Tile =
  | { kind: "photo"; url: string; alt: string; href: string }
  | { kind: "work"; title: string; category: string; logo: string; accent: string; invert?: boolean; plate?: boolean; href: string }
  | { kind: "handle"; handle: string; label: string; href: string }
  | { kind: "quote"; text: string; href: string };

function buildTiles(): Tile[] {
  // Local drop-ins first, then the curated Drive portfolio images,
  // with handle + quote cards sprinkled through so the wall feels social.
  const personal: Tile[] = photos.map((p, i) => ({
    kind: "photo" as const,
    url: p.url,
    alt: p.alt || `Instagram post ${i + 1}`,
    href: profile.instagram,
  }));
  const work: Tile[] = wallPhotos.map((p) => ({
    kind: "photo" as const,
    url: driveImg(p.id, 420),
    alt: `${p.brand} — content by Muhammad Zain`,
    href: profile.instagram,
  }));
  // Spread personal photos evenly through the work so both read as one feed.
  const imgs: Tile[] = [];
  const step = personal.length ? Math.max(1, Math.round(work.length / personal.length)) : Infinity;
  let pi = 0;
  work.forEach((t, i) => {
    if (i % step === 0 && pi < personal.length) imgs.push(personal[pi++]);
    imgs.push(t);
  });
  while (pi < personal.length) imgs.push(personal[pi++]);
  if (imgs.length) {
    const sprinkles: Tile[] = [
      { kind: "handle", ...HANDLES[0], href: HANDLES[0].url },
      { kind: "quote", text: "Behind the lens, every frame is a decision.", href: profile.instagram },
      { kind: "handle", ...HANDLES[1], href: HANDLES[1].url },
      { kind: "quote", text: "AI video · brand stories · Kumrat sunsets.", href: profile.instagramCreative },
    ];
    const out: Tile[] = [];
    imgs.forEach((t, i) => {
      out.push(t);
      if (i % 7 === 3 && sprinkles.length) out.push(sprinkles.shift()!);
    });
    return out.concat(sprinkles);
  }
  const workTiles: Tile[] = works.filter((w) => w.logo).map((w) => ({
    kind: "work",
    title: w.title,
    category: w.category,
    logo: w.logo!,
    accent: w.accent,
    invert: w.invert,
    plate: w.plate,
    href: profile.instagram,
  }));
  const extras: Tile[] = [
    { kind: "handle", ...HANDLES[0], href: HANDLES[0].url },
    { kind: "quote", text: "Behind the lens, every frame is a decision.", href: profile.instagram },
    { kind: "handle", ...HANDLES[1], href: HANDLES[1].url },
    { kind: "quote", text: "AI video · brand stories · Kumrat sunsets.", href: profile.instagramCreative },
  ];
  // interleave extras between work tiles
  const out: Tile[] = [];
  workTiles.forEach((t, i) => {
    out.push(t);
    if (i % 2 === 1 && extras.length) out.push(extras.shift()!);
  });
  return out.concat(extras);
}

function TileView({ tile }: { tile: Tile }) {
  const common = {
    href: tile.href,
    target: "_blank",
    rel: "noopener noreferrer",
    "data-cursor": "Open",
  } as const;

  if (tile.kind === "photo") {
    return (
      <a className="cr-tile cr-tile--photo" {...common} aria-label={`${tile.alt} — view on Instagram`}>
        <img
          src={tile.url}
          alt={tile.alt}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={(e) => ((e.currentTarget.parentElement as HTMLElement).style.display = "none")}
        />
        <span className="cr-tile-over"><FaInstagram /> View on Instagram</span>
      </a>
    );
  }
  if (tile.kind === "work") {
    return (
      <a className="cr-tile cr-tile--work" {...common} style={{ ["--acc" as string]: tile.accent }} aria-label={`${tile.title} on Instagram`}>
        <span className="cr-tile-glow" aria-hidden="true" />
        <img
          src={tile.logo}
          alt=""
          loading="lazy"
          decoding="async"
          className={tile.plate ? "is-plate" : undefined}
          style={tile.invert ? { filter: "invert(1)" } : undefined}
        />
        <span className="cr-tile-meta">
          <strong>{tile.title}</strong>
          <em>{tile.category}</em>
        </span>
        <span className="cr-tile-over"><FaInstagram /> See it on Instagram</span>
      </a>
    );
  }
  if (tile.kind === "handle") {
    return (
      <a className="cr-tile cr-tile--handle" {...common} aria-label={`@${tile.handle} on Instagram`}>
        <FaInstagram className="cr-tile-ig" aria-hidden="true" />
        <span className="dv-mono">{tile.label}</span>
        <strong>@{tile.handle}</strong>
        <span className="cr-tile-follow">Follow ↗</span>
      </a>
    );
  }
  return (
    <a className="cr-tile cr-tile--quote" {...common}>
      <span aria-hidden="true">“</span>
      <p>{tile.text}</p>
      <em className="dv-mono">@{HANDLES[0].handle}</em>
    </a>
  );
}

export default function Wall() {
  const wallRef = useRef<HTMLDivElement>(null);
  const tiles = useMemo(buildTiles, []);

  // Split tiles into columns; repeat so every column is long enough to loop.
  const columns = useMemo(() => {
    const COLS = 8; // CSS shows 8 / 5 / 4 depending on width
    const minPerCol = 7;
    // Each column takes its own consecutive run of tiles, so a column never
    // repeats a tile and repeats only appear several columns apart.
    const n = tiles.length;
    const perCol = Math.max(minPerCol, Math.ceil(n / COLS));
    return Array.from({ length: COLS }, (_, c) =>
      Array.from({ length: perCol }, (_, j) => tiles[(c * perCol + j) % n])
    );
  }, [tiles]);

  // Pause drift off-screen; lean the wall with scroll velocity on desktop.
  useEffect(() => {
    const el = wallRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => el.classList.toggle("is-live", e.isIntersecting), {
      rootMargin: "10% 0px",
    });
    io.observe(el);

    let off = () => {};
    let raf = 0;
    if (isFinePointer() && !prefersReducedMotion()) {
      let target = 0, cur = 0;
      off = onScrollVelocity((v) => { target = Math.max(-1, Math.min(1, v / 25)); });
      const loop = () => {
        cur += (target - cur) * 0.06;
        target *= 0.9;
        el.style.setProperty("--lean", cur.toFixed(3));
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    }
    return () => { io.disconnect(); off(); cancelAnimationFrame(raf); };
  }, []);

  return (
    <section className="dv-section cr-wall-sec" id="wall">
      <div className="dv-wrap">
        <header className="cr-wall-head">
          <div>
            <span className="dv-label" data-reveal>(05) The wall</span>
            <h2 className="dv-h2" data-reveal>
              Life on the <em>gram</em>
            </h2>
            <p className="dv-head-note" data-reveal>
              Shoots, edits, AI experiments and the moments between — straight from my Instagram.
            </p>
          </div>
          <div className="cr-handles" data-reveal>
            {HANDLES.map((h) => (
              <a key={h.handle} className="cr-handle" href={h.url} target="_blank" rel="noopener noreferrer" data-cursor="Follow">
                <span className="cr-handle-ig" aria-hidden="true"><FaInstagram /></span>
                <span className="cr-handle-text">
                  <small className="dv-mono">{h.label}</small>
                  <strong>@{h.handle}</strong>
                </span>
                <span className="cr-handle-arrow" aria-hidden="true">↗</span>
              </a>
            ))}
          </div>
        </header>
      </div>

      <div className="cr-wall" ref={wallRef} data-reveal>
        <div className="cr-wall-plane">
          {columns.map((col, ci) => (
            <div
              key={ci}
              className={`cr-wall-col${ci % 2 ? " cr-wall-col--down" : ""}`}
              style={{ ["--dur" as string]: `${46 + ci * 9}s` }}
            >
              <div className="cr-wall-strip">
                {col.concat(col).map((t, ti) => (
                  <TileView key={`${ci}-${ti}`} tile={t} />
                ))}
              </div>
            </div>
          ))}
        </div>

        <a className="cr-wall-cta" href={profile.instagram} target="_blank" rel="noopener noreferrer" data-cursor="Follow">
          <FaInstagram aria-hidden="true" />
          <span>
            <small className="dv-mono">Follow along</small>
            @{HANDLES[0].handle}
          </span>
        </a>
      </div>
    </section>
  );
}
