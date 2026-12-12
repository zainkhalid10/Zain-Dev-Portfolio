/**
 * Scroll choreography inspired by lasmentes.com:
 *  - [data-sheet]  sections slide up tilted, like a sheet of paper laid over
 *                  the previous section, and settle flat as they reach the top.
 *  - [data-words]  headings split into words that go blurred → sharp, scrubbed
 *                  to the scrollbar.
 *  - .dv-label     small labels "decode" from random glyphs when they enter.
 *
 * Everything runs on GSAP's ticker, which also drives Lenis (see smooth.ts),
 * so scroll position and animation always land on the same frame.
 */
import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+/<>";

/** Letters resolve left → right out of random glyphs. Spaces stay put. */
export function scrambleIn(el: HTMLElement, duration = 0.9) {
  const final = el.dataset.final ?? el.textContent ?? "";
  el.dataset.final = final;
  const chars = Array.from(final);
  const start = gsap.ticker.time;
  let last = -1;

  const tick = () => {
    const p = Math.min(1, (gsap.ticker.time - start) / duration);
    // Re-roll glyphs ~25 times a second, not every frame, so it reads as text.
    const step = Math.floor((gsap.ticker.time - start) * 25);
    if (step === last && p < 1) return;
    last = step;
    const shown = Math.floor(p * chars.length);
    el.textContent = chars
      .map((c, i) =>
        i < shown || c === " " ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0]
      )
      .join("");
    if (p >= 1) {
      el.textContent = final;
      gsap.ticker.remove(tick);
    }
  };
  gsap.ticker.add(tick);
  return () => gsap.ticker.remove(tick);
}

/** Wrap every word in a heading's text nodes (keeps <em>, <sup> etc.). */
function splitWords(root: HTMLElement) {
  if (root.dataset.split) return Array.from(root.querySelectorAll<HTMLElement>(".dv-w"));
  root.dataset.split = "1";
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  while (walker.nextNode()) nodes.push(walker.currentNode as Text);
  nodes.forEach((node) => {
    const parts = (node.textContent ?? "").split(/(\s+)/);
    const frag = document.createDocumentFragment();
    parts.forEach((part) => {
      if (!part) return;
      if (/^\s+$/.test(part)) {
        frag.appendChild(document.createTextNode(part));
      } else {
        const s = document.createElement("span");
        s.className = "dv-w";
        s.textContent = part;
        frag.appendChild(s);
      }
    });
    node.replaceWith(frag);
  });
  return Array.from(root.querySelectorAll<HTMLElement>(".dv-w"));
}

export function useScrollMotion(root: React.RefObject<HTMLElement>, ready: boolean) {
  useEffect(() => {
    const el = root.current;
    if (!el || !ready) return;

    const mm = gsap.matchMedia();
    const stops: (() => void)[] = [];

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      /* ── Sheets ─────────────────────────────────────────────────── */
      const sheets = gsap.utils.toArray<HTMLElement>("[data-sheet]", el);
      const sheetTweens: gsap.core.Tween[] = [];
      // Everything inside a sheet (paint pour, journey, reveals) measures its
      // scroll positions while ScrollTrigger refreshes. If the sheet is still
      // shifted down and tilted at that moment, every one of those triggers
      // lands late. So lay the sheets flat while measuring, then put them back.
      const flatten = () => { gsap.set(sheets, { y: 0, rotate: 0 }); };
      const restore = () =>
        sheetTweens.forEach((t) => t.scrollTrigger && t.progress(t.scrollTrigger.progress));
      ScrollTrigger.addEventListener("refreshInit", flatten);
      ScrollTrigger.addEventListener("refresh", restore);
      stops.push(() => {
        ScrollTrigger.removeEventListener("refreshInit", flatten);
        ScrollTrigger.removeEventListener("refresh", restore);
      });
      sheets.forEach((sheet) => {
        const tw = gsap.fromTo(
          sheet,
          {
            y: () => window.innerHeight * 0.22,
            rotate: -3.2,
            transformOrigin: "0% 0%",
          },
          {
            y: 0,
            rotate: 0,
            ease: "none",
            force3D: true,
            scrollTrigger: {
              trigger: sheet,
              start: "top bottom",
              end: "top 18%",
              scrub: true,
              invalidateOnRefresh: true,
            },
          }
        );
        sheetTweens.push(tw);
      });

      /* ── Blur → sharp words ─────────────────────────────────────── */
      gsap.utils.toArray<HTMLElement>("[data-words]", el).forEach((heading) => {
        const words = splitWords(heading);
        gsap.fromTo(
          words,
          { opacity: 0, filter: "blur(14px)", y: 24 },
          {
            opacity: 1,
            filter: "blur(0px)",
            y: 0,
            ease: "none",
            stagger: 0.06,
            scrollTrigger: {
              trigger: heading,
              start: "top 92%",
              end: "top 52%",
              scrub: true,
              // Drop the filter once settled so text stays crisp and cheap.
              onLeave: () => gsap.set(words, { filter: "none" }),
            },
          }
        );
      });

      /* ── Scramble labels ────────────────────────────────────────── */
      gsap.utils.toArray<HTMLElement>(".dv-label", el).forEach((label) => {
        // Only plain-text labels; never rewrite ones with child elements.
        if (label.children.length) return;
        ScrollTrigger.create({
          trigger: label,
          start: "top 90%",
          once: true,
          onEnter: () => stops.push(scrambleIn(label)),
        });
      });
    });

    // Headings are now in their final size; re-measure everything.
    ScrollTrigger.refresh();

    return () => {
      stops.forEach((s) => s());
      mm.revert();
    };
  }, [root, ready]);
}
