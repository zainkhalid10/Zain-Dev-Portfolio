/**
 * The Wall — an Instagram-style living gallery.
 *
 * Drop any .jpg / .png / .webp / .avif into `src/creative/wall/` and it
 * appears here automatically (sorted by filename), mixed in with my
 * Instagram posts (POSTS below). Every tile links to Instagram.
 *
 * Columns drift endlessly in opposite directions (pure CSS), lean with the
 * scroll on desktop, and pause whenever the wall is off-screen.
 */
import { useEffect, useMemo, useRef } from "react";
import { createPortal } from "react-dom";
import { FaInstagram } from "react-icons/fa6";
import { isFinePointer, onScrollVelocity, prefersReducedMotion } from "../dev/smooth";
import { profile, works } from "./content";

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

/**
 * My own Instagram posts (images saved from the feed into
 * public/images/ig/<shortcode>.webp). Each tile opens its post.
 * Newest first.
 */
const POSTS: { code: string; path: string; alt: string }[] = [
  { code: "DguM3SZAfPQ", path: "onlyzainss/p", alt: "RGB? — feet up against the sky" },
  { code: "Dfwg9ULm-d3", path: "onlyzainss/p", alt: "Flash cards from the Billie Jean King Cup" },
  { code: "DfQCgVNuAPm", path: "onlyzainss/reel", alt: "Dream — a road through fog at night" },
  { code: "DeJkxoZjgyo", path: "onlyzainss/p", alt: "Flash me — lightning in a purple storm" },
  { code: "Db_8KQZitDd", path: "onlyzainss/p", alt: "fo.REST — Kumrat forest" },
  { code: "DW6GQLTjPLK", path: "onlyzainss/reel", alt: "Grown up in nature" },
  { code: "DRhWZTzDNcJ", path: "takhleeqfast/reel", alt: "With Takhleeq — the team behind it" },
  { code: "DOXZewwgS6S", path: "onlyzainss/p", alt: "Moments camera can't capture" },
  { code: "DN05P8GWGF6", path: "onlyzainss/p", alt: "God is everywhere — mountain valley" },
  { code: "DC9ui4KuAMn", path: "onlyzainss/p", alt: "Beginning of the end" },
  { code: "C9p0LkNNPN4", path: "onlyzainss/p", alt: "digicam files." },
];

/**
 * Reel videos: drop `<shortcode>.mp4` into src/creative/wall/reels/ and that
 * reel's card plays it (muted, looping, only while on screen).
 */
const REEL_VIDEOS = Object.fromEntries(
  Object.entries(
    import.meta.glob("./wall/reels/*.mp4", { eager: true, query: "?url", import: "default" }) as Record<string, string>
  ).map(([path, url]) => [path.split("/").pop()!.replace(/\.mp4$/, ""), url])
);

/** brands I've collaborated with on Instagram (logos are their IG profile
 *  pictures). `post` is the piece made with them; `peek` is its preview,
 *  shown floating by the cursor on hover. */
type Collab = {
  name: string;
  handle: string;
  logo: string;
  post?: string;
  peek: string;
  /** views from the post's Instagram insights */
  views?: number;
  date?: string;
  caption?: string;
};
const COLLAB_LIST: Collab[] = [
  { name: "Rove Lounge & Restaurant", handle: "roveloungeoffical", logo: "/images/collabs/rove-lounge.jpg", post: "p/DguM3SZAfPQ", peek: "/images/collabs/work/DguM3SZAfPQ.jpg", views: 2587, date: "Dec 2026", caption: "RGB?" },
  { name: "Monal Islamabad", handle: "themonalislamabad", logo: "/images/collabs/themonalislamabad.jpg", post: "p/DahTGA7DEDm", peek: "/images/collabs/work/DahTGA7DEDm.jpg", views: 2906, date: "Jul 2026", caption: "Tiktok" },
  { name: "Asian Wok", handle: "asianwokpk", logo: "/images/collabs/asianwokpk.jpg", post: "p/DVqRF9OjHvU", peek: "/images/collabs/work/DVqRF9OjHvU.jpg", views: 2376, date: "Mar 2026", caption: "Iftar diary." },
  { name: "Chiktok", handle: "chiktokbymonalgroup", logo: "/images/collabs/chiktokbymonalgroup.jpg", post: "p/DahTGA7DEDm", peek: "/images/collabs/work/DahTGA7DEDm.jpg", views: 2906, date: "Jul 2026", caption: "Tiktok" },
  { name: "Broadway Pizza", handle: "broadwaypizzaa", logo: "/images/collabs/broadwaypizzaa.jpg", post: "p/DXB8exbDIrE", peek: "/images/collabs/work/DXB8exbDIrE.jpg", views: 3277, date: "Apr 2026", caption: "Mid night runs." },
  { name: "Cinnabon Pakistan", handle: "cinnabonpk", logo: "/images/collabs/cinnabonpk.jpg", post: "p/DPhiW4zjPZq", peek: "/images/collabs/work/DPhiW4zjPZq.jpg", views: 6881, date: "Oct 2025", caption: "Slice of life." },
  { name: "Eggspectation", handle: "eggspectationpk", logo: "/images/collabs/eggspectationpk.jpg", post: "p/DVtf6GWjJsH", peek: "/images/collabs/work/DVtf6GWjJsH.jpg", views: 3934, date: "Mar 2026", caption: "Take me home." },
  { name: "The Coffee Bean & Tea Leaf", handle: "cbtlph", logo: "/images/collabs/cbtlph.jpg", post: "p/DdjLBigCiV_", peek: "/images/collabs/work/DdjLBigCiV_.jpg", views: 2435, date: "Sep 2026", caption: "Bad beans." },
  { name: "Cinco Coffee & Cafe", handle: "cincocoffeeandcafe", logo: "/images/collabs/cincocoffeeandcafe.jpg", post: "p/DTA5gnHDGH-", peek: "/images/collabs/work/DTA5gnHDGH-.jpg", views: 2893, date: "Jan 2026", caption: "Sip me slow." },
  { name: "Charcoal", handle: "charcoal.official", logo: "/images/collabs/charcoal-official.jpg", post: "p/DN-yShUjMI4", peek: "/images/collabs/work/DN-yShUjMI4.jpg", views: 7925, date: "Aug 2025", caption: "This suit never goes off." },
  { name: "The Guy Who Cooks", handle: "cafe_theguywhocooks", logo: "/images/collabs/cafe-theguywhocooks.jpg", post: "p/DV7aimDir1L", peek: "/images/collabs/work/DV7aimDir1L.jpg", views: 5327, date: "Mar 2026", caption: "The guy cooked." },
  { name: "TLT Restaurant", handle: "find.tlt", logo: "/images/collabs/find-tlt.jpg", post: "p/DORuF-SDGIi", peek: "/images/collabs/work/DORuF-SDGIi.jpg", views: 7669, date: "Sep 2025", caption: "Art" },
  { name: "Le Balto", handle: "lebaltoofficial", logo: "/images/collabs/lebaltoofficial.jpg", post: "p/DYKZkEOCspb", peek: "/images/collabs/work/DYKZkEOCspb.jpg", views: 4715, date: "May 2026", caption: "Place soo perfect" },
  { name: "Parched Islamabad", handle: "parched_islamabad", logo: "/images/collabs/parched-islamabad.jpg", post: "p/DZm-xqGimcj", peek: "/images/collabs/work/DZm-xqGimcj.jpg", views: 2651, date: "Jun 2026", caption: "Jhonwich" },
  { name: "Shaghf", handle: "shaghf_isb", logo: "/images/collabs/shaghf-isb.jpg", post: "p/DS0cXD3jniN", peek: "/images/collabs/work/DS0cXD3jniN.jpg", views: 3170, date: "Dec 2025", caption: "B day" },
  { name: "Billie Jean King Cup", handle: "billiejeankingcup", logo: "/images/collabs/billie-jean-king-cup.jpg", post: "p/Dfwg9ULm-d3", peek: "/images/collabs/work/Dfwg9ULm-d3.jpg", views: 3152, date: "Nov 2026", caption: "Flash cards from the BJK Cup" },
  { name: "Pakistan Tennis Federation", handle: "ptftourevents", logo: "/images/collabs/ptf-tour-events.jpg", post: "p/Dfwg9ULm-d3", peek: "/images/collabs/work/Dfwg9ULm-d3.jpg", views: 3152, date: "Nov 2026", caption: "Flash cards from the BJK Cup" },
  { name: "Vector", handle: "vectoraico", logo: "/images/collabs/vector.jpg", peek: "/videos/work/fyytr-1.webp", caption: "Brand work for Vector clients" },
  { name: "Teen Musafir", handle: "teen_musafir", logo: "/images/collabs/teen-musafir.jpg", post: "p/DQPKDxcjOEe", peek: "/images/collabs/work/DQPKDxcjOEe.jpg", date: "Oct 2025", caption: "Meet Muhammad Zain, ambassador" },
  { name: "Takhleeq", handle: "takhleeqfast", logo: "/images/collabs/takhleeq.jpg", post: "reel/DRhWZTzDNcJ", peek: "/images/collabs/work/DRhWZTzDNcJ.jpg", views: 9860, date: "Nov 2025", caption: "Leading with vision, driven by passion" },
  { name: "Karvaan Resorts", handle: "karvaanresorts", logo: "/images/collabs/karvaan-resorts.jpg", post: "p/Db_8KQZitDd", peek: "/images/collabs/work/Db_8KQZitDd.jpg", views: 6012, date: "Aug 2026", caption: "fo.REST" },
  { name: "FAST Adventure Society", handle: "fast_adventuresociety", logo: "/images/collabs/fast-adventure-society.jpg", post: "reel/DAs6I9LyNYO", peek: "/images/collabs/work/DAs6I9LyNYO.jpg", views: 12061, date: "Oct 2024", caption: "Presenting EC'24 in style!" },
  { name: "Best Western Premier Islamabad", handle: "bestwesternpremierislamabad", logo: "/images/collabs/bestwesternpremierislamabad.jpg", post: "p/DREjbJ8jIWv", peek: "/images/collabs/work/DREjbJ8jIWv.jpg", views: 4387, date: "Nov 2025", caption: "Went there to use ATM." },
  { name: "Megazone", handle: "megazone_f9", logo: "/images/collabs/megazone-f9.jpg", post: "p/DWitYiRjD9X", peek: "/images/collabs/work/DWitYiRjD9X.jpg", views: 2945, date: "Mar 2026", caption: "We bawl." },
  { name: "Eagles Elite Tours", handle: "eagleselitepk", logo: "/images/collabs/eagleselitepk.jpg", post: "p/DUkk2sbDP_A", peek: "/images/collabs/work/DUkk2sbDP_A.jpg", views: 4302, date: "Feb 2026", caption: "God first." },
  { name: "Yaar Chalo", handle: "yaar_chalo", logo: "/images/collabs/yaar-chalo.jpg", post: "p/Cyfq7RsNRXi", peek: "/images/collabs/work/Cyfq7RsNRXi.jpg", date: "Oct 2023", caption: "The boys, the views" },
];

/** most-viewed first; brands without view numbers go last */
const COLLABS = [...COLLAB_LIST].sort((a, b) => (b.views ?? -1) - (a.views ?? -1));

const HANDLES = [
  { handle: "onlyzainss", label: "Personal", url: profile.instagram },
  { handle: "c.art.___", label: "Art page", url: profile.instagramCreative },
];

type Tile =
  | { kind: "photo"; url: string; alt: string; href: string; reel?: boolean; video?: string }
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
  const work: Tile[] = POSTS.map((p) => ({
    kind: "photo" as const,
    url: `/images/ig/${p.code}.webp`,
    alt: p.alt,
    href: `https://www.instagram.com/${p.path}/${p.code}/`,
    reel: p.path.endsWith("/reel"),
    video: REEL_VIDEOS[p.code],
  }));
  // Spread local drop-ins evenly through the feed posts.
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

/** a reel playing inside its card: muted, looping, paused when off-screen */
function ReelVideo({ src, poster }: { src: string; poster: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (prefersReducedMotion()) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) v.play().catch(() => {});
      else v.pause();
    }, { threshold: 0.2 });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return <video ref={ref} src={src} poster={poster} muted loop playsInline preload="metadata" aria-hidden="true" />;
}

function TileView({ tile }: { tile: Tile }) {
  const common = {
    href: tile.href,
    target: "_blank",
    rel: "noopener noreferrer",
    "data-cursor": "Open",
  } as const;

  if (tile.kind === "photo" && tile.video) {
    return (
      <a className="cr-tile cr-tile--photo cr-tile--reel" {...common} aria-label={`${tile.alt} — watch on Instagram`}>
        <ReelVideo src={tile.video} poster={tile.url} />
        <span className="cr-tile-badge" aria-hidden="true">▶ Reel</span>
        <span className="cr-tile-over"><FaInstagram /> Watch on Instagram</span>
      </a>
    );
  }
  if (tile.kind === "photo") {
    return (
      <a className={`cr-tile cr-tile--photo${tile.reel ? " cr-tile--reel" : ""}`} {...common} aria-label={`${tile.alt} — view on Instagram`}>
        {tile.reel && <span className="cr-tile-badge" aria-hidden="true">▶ Reel</span>}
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

/** A floating preview that trails the cursor (or sits by a focused link). */
function usePeek() {
  const ref = useRef<HTMLDivElement>(null);
  const api = useMemo(() => {
    let x = 0, y = 0, tx = 0, ty = 0, vx = 0, raf = 0, on = false;
    const tick = () => {
      const el = ref.current;
      if (!el) return;
      const nx = x + (tx - x) * 0.18, ny = y + (ty - y) * 0.18;
      vx = vx * 0.8 + (nx - x) * 0.2;
      x = nx; y = ny;
      el.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${Math.max(-12, Math.min(12, vx * 0.9))}deg)`;
      if (on || Math.abs(tx - x) > 0.3 || Math.abs(vx) > 0.05) raf = requestAnimationFrame(tick);
      else raf = 0;
    };
    const move = (e: PointerEvent) => {
      tx = e.clientX + 26;
      ty = e.clientY - 60;
      // keep it on screen: flip to the left / up near the edges
      const el = ref.current;
      if (el) {
        if (tx + el.offsetWidth > window.innerWidth - 12) tx = e.clientX - el.offsetWidth - 26;
        if (ty + el.offsetHeight > window.innerHeight - 12) ty = window.innerHeight - el.offsetHeight - 12;
        if (ty < 12) ty = 12;
      }
      if (!raf) raf = requestAnimationFrame(tick);
    };
    return {
      ref,
      show(c: Collab, e: React.PointerEvent | React.FocusEvent) {
        const el = ref.current;
        if (!el) return;
        if ("pointerType" in e && e.pointerType === "touch") return; // taps just open the post
        const q = (k: string) => el.querySelector<HTMLElement>(`[data-k="${k}"]`)!;
        const img = el.querySelector<HTMLImageElement>(".cr-peek-media img")!;
        if (img.getAttribute("src") !== c.peek) {
          img.classList.remove("is-loaded");
          img.onload = () => img.classList.add("is-loaded");
          img.src = c.peek;
          if (img.complete) img.classList.add("is-loaded");
        }
        (q("logo") as HTMLImageElement).src = c.logo;
        q("name").textContent = c.name;
        q("handle").textContent = `@${c.handle}`;
        q("kind").textContent = c.post?.startsWith("reel/") ? "▶ Reel" : c.post ? "Post" : "Client work";
        q("caption").textContent = c.caption ?? "";
        const stat = (k: "views" | "date", v?: number | string) => {
          q(`${k}-li`).hidden = v === undefined;
          q(k).textContent = typeof v === "number" ? v.toLocaleString("en") : (v ?? "");
        };
        stat("views", c.views);
        stat("date", c.date);
        el.classList.toggle("has-stats", c.views !== undefined || c.date !== undefined);
        const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
        const fresh = !on;
        on = true;
        if ("clientX" in e) {
          move(e.nativeEvent as PointerEvent);
        } else {
          tx = r.left; ty = r.top - el.offsetHeight - 14;
          if (ty < 12) ty = r.bottom + 14;
        }
        if (fresh) { x = tx; y = ty; vx = 0; }
        el.classList.add("is-on");
        window.addEventListener("pointermove", move, { passive: true });
        if (!raf) raf = requestAnimationFrame(tick);
      },
      hide() {
        on = false;
        ref.current?.classList.remove("is-on");
        window.removeEventListener("pointermove", move);
      },
    };
  }, []);
  useEffect(() => api.hide, [api]);
  return api;
}

export default function Wall() {
  const peek = usePeek();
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
    <section className="dv-section cr-wall-sec" id="wall" data-sheet>
      {/* the piece made with a collab, floating by the cursor. Portalled to
          <body>: this section slides in with a transform, which would pin a
          fixed element to the section instead of the screen. */}
      {createPortal(
        <div className="cr-peek" ref={peek.ref} aria-hidden="true">
          <div className="cr-peek-media">
            <img alt="" decoding="async" />
            <span className="cr-peek-kind dv-mono" data-k="kind" />
          </div>
          <div className="cr-peek-body">
            <div className="cr-peek-head">
              <img className="cr-peek-logo" alt="" data-k="logo" />
              <span>
                <strong data-k="name" />
                <small className="dv-mono" data-k="handle" />
              </span>
            </div>
            <p data-k="caption" />
            <ul className="cr-peek-stats">
              <li data-k="views-li"><b data-k="views" /><small>views</small></li>
              <li data-k="date-li"><b data-k="date" /><small>posted</small></li>
            </ul>
          </div>
        </div>,
        document.body,
      )}
      <div className="dv-wrap">
        <header className="cr-wall-head">
          <div>
            <span className="dv-label" data-reveal>(04) The wall</span>
            <h2 className="dv-h2" data-words>
              Life on the <em>gram</em>
            </h2>
            <p className="dv-head-note" data-reveal>
              Shoots, edits, AI experiments and the moments between — straight from my Instagram.
            </p>
          </div>
          <div className="cr-wall-side">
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

          {/* collabs: brands I've posted with */}
          <div className="cr-collabs" data-reveal>
            <span className="dv-mono cr-collabs-label">Collabs</span>
            <ul>
              {COLLABS.map((c, i) => (
                <li key={c.handle} style={{ "--i": i } as React.CSSProperties}>
                  <a
                    href={c.post ? `https://www.instagram.com/${c.post}/` : `https://instagram.com/${c.handle}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="View"
                    aria-label={`${c.post ? "The post with" : ""} ${c.name} on Instagram`.trim()}
                    onPointerEnter={(e) => peek.show(c, e)}
                    onPointerLeave={peek.hide}
                    onFocus={(e) => peek.show(c, e)}
                    onBlur={peek.hide}
                  >
                    <img src={c.logo} alt="" width={56} height={56} loading="lazy" decoding="async" />
                    <span>{c.name}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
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
