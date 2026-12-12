/** Creative portfolio content — brand, content & art-direction work. */

export const profile = {
  name: "Muhammad Zain",
  role: "Designer & Art Director",
  email: "of.mzain@gmail.com",
  instagram: "https://instagram.com/onlyzainss",
  instagramCreative: "https://instagram.com/c.art.___",
  linkedin: "https://www.linkedin.com/in/muhammad-zain-a0313630b",
  statement:
    "Brand identities, campaigns, AI video and video editing — taken from concept to final cut. I direct the visuals and handle the craft myself: script, edit, sound and VFX, with an engineer's precision.",
};

export const stats = [
  { value: 4, suffix: "+", label: "Years creating" },
  { value: 20, suffix: "+", label: "Projects delivered" },
  { value: 7, suffix: "+", label: "UK & US brands" },
  { value: 2, suffix: "", label: "Media teams led" },
];

/** Public Drive folder holding the full creative portfolio. */
export const DRIVE_PORTFOLIO = "https://drive.google.com/drive/folders/1vuZADuMrZZ5sUN35NvOKIe8qmiDOJnAx";
const folder = (id: string) => `https://drive.google.com/drive/folders/${id}`;

/** Work images are copied from Drive into /public/images/work (served by
 *  Vercel). Drive's direct image links get throttled, so we never hotlink.
 *  To add one: save it as public/images/work/<drive-file-id>.webp. */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const driveImg = (id: string, _w = 600) => `/images/work/${id}.webp`;

/** Hover-card media per brand, picked from the Drive portfolio and stored in
 *  /public (short muted loops + poster frames, or a still image). */
export type Clip = { src: string; poster: string };
const clip = (name: string): Clip => ({ src: `/videos/work/${name}.mp4`, poster: `/videos/work/${name}.webp` });

export const BRAND_MEDIA: Record<string, { clips?: Clip[]; image?: string; images?: string[] }> = {
  nxtfight: { clips: [clip("nxtfight")] },
  // FYYTR_3_2 → Contour Cap Tee, played back to back
  fyytr: { clips: [clip("fyytr-1"), clip("fyytr-2")] },
  // NYFW runway clip (Drive: Images/AMERICAN DARLING/T2.mp4)
  "american-darling": { clips: [clip("american-darling")] },
  yourdoctorsonline: { clips: [clip("yourdoctorsonline")] },
  ora: { clips: [clip("ora")] },
  atoms: { clips: [clip("atoms")] },
  "other-brother": { clips: [clip("other-brother")] },
  "la-russiante": { image: "/images/work/la-russiante.webp" },
  karvan: { clips: [clip("karvan")] },
  "lux-autos": { clips: [clip("lux-autos")] },
};

export interface Work {
  id: string;
  title: string;
  category: string;
  year?: string;
  region?: string;
  description: string;
  tags: string[];
  accent: string;
  /** client logo; cards without one show a wordmark */
  logo?: string;
  /** Drive file id used as a full-bleed cover image */
  cover?: string;
  /** Drive folder with the actual work */
  drive?: string;
  blend: "normal" | "screen";
  /** black-on-transparent logos are inverted so they read on dark cards */
  invert?: boolean;
  /** dark logos sit on a light plate */
  plate?: boolean;
  /** agency the work was done through (shown grouped under it) */
  via?: string;
}

export const works: Work[] = [
  {
    id: "american-darling",
    title: "American Darling",
    category: "Brand Content · Fashion",
    year: "2025 – 2026",
    region: "US",
    description:
      "Leather & western-fashion label — product statics, seasonal campaigns like Valentine's, daily posts, AI-generated imagery and website visuals, across a family of 7+ UK & US brands.",
    tags: ["Statics", "Campaigns", "AI Imagery", "Website"],
    accent: "#e2a46b",
    cover: "1182CBH6aSTUh2Jbpf8P7v7cdPgCdY3le",
    drive: folder("1d18Ltw2NLhGVcPZXdxmcF2Bx5J7uFcy3"),
    blend: "normal",
  },
  {
    id: "vector",
    title: "Vector",
    category: "Brand Content & Rebrand",
    year: "2026 – Now",
    region: "Pakistan",
    description:
      "Brand Content Manager — rebranded the company website, produce AI-generated imagery and video for international clients, and lead the reels and social content strategy.",
    tags: ["Rebrand", "AI Content", "Reels", "VFX"],
    accent: "#a8d88a",
    logo: "/images/clients/clean/vector.png",
    blend: "screen",
  },
  {
    id: "fyytr",
    via: "Vector",
    drive: folder("1kNa1WVjIpM-fL9SlsbVekC703sMax1qJ"),
    title: "FYYTR",
    category: "Brand Content",
    year: "2024 – 2025",
    region: "UAE",
    description:
      "Sister brand to NXTFIGHT — a boxing and sports apparel label. Built the visual content identity from scratch with the founder: product visuals, campaign content and social assets.",
    tags: ["Apparel", "Video", "Photography", "Brand"],
    accent: "#ff8c00",
    logo: "/images/clients/clean/fyytr.png",
    blend: "normal",
  },
  {
    id: "nxtfight",
    via: "Vector",
    drive: folder("1o0rb8pHPQBBbvcZVv6k7BkWC9snQMJBA"),
    title: "NXTFIGHT",
    category: "Content Strategy & Production",
    year: "2024 – 2025",
    region: "UAE",
    description:
      "Ground-up content partner for a boxing platform connecting fighters, promoters, coaches and gyms — videos, photography, walkthrough demos, moodboards, content calendars and pitch decks, from day one of the startup.",
    tags: ["Video", "Pitch Deck", "Content Strategy", "Social"],
    accent: "#ff4d4d",
    logo: "/images/clients/clean/nxtfight.png",
    cover: "1OBKftvZiElYvG8DcHgwOuM3EeTTUSPga",
    blend: "normal",
  },
  {
    id: "ora",
    via: "Vector",
    drive: folder("11HbUuV34rYqTPFYmHHwZyXyMxaGexTm4"),
    title: "ORA",
    category: "AI Video · Legal",
    year: "2025",
    region: "Switzerland",
    description:
      "Swiss legal & lawsuit platform for lawyers. Produced AI-generated video that communicates the product's value to a professional audience — clean, authoritative and conversion-focused.",
    tags: ["AI Video", "Legal Tech", "Content"],
    accent: "#7eb8ff",
    logo: "/images/clients/clean/ora.png",
    blend: "screen",
  },
  {
    id: "la-russiante",
    via: "Vector",
    drive: folder("1UEZyFKJZS5bIhsIVvmfIA7FmKhluDUQ1"),
    title: "La Russiante",
    category: "Print & Brand Design",
    year: "2025",
    region: "Switzerland",
    description:
      "Swiss resort brand — premium cards, collateral and visual assets aligned with the property's luxury positioning and European aesthetic.",
    tags: ["Print", "Branding", "Luxury"],
    accent: "#c8a0ff",
    logo: "/images/clients/clean/la-russiante.png",
    blend: "screen",
  },
  {
    id: "lux-autos",
    via: "Vector",
    drive: folder("1MwGLtnZYqbCEU3YZTyfIOoNS8pWw9uxL"),
    title: "LUX AUTOS",
    category: "AI Video · Vehicle Sourcing",
    year: "2025",
    region: "UK",
    description:
      "Luxury vehicle sourcing & logistics brand — high-end AI video positioning the inventory for an aspirational clientele. Cinematic pacing, premium feel.",
    tags: ["AI Video", "Automotive", "Luxury", "Motion"],
    accent: "#ffc870",
    logo: "/images/clients/clean/luxe-autos.png",
    blend: "screen",
  },
  {
    id: "yourdoctorsonline",
    title: "YourDoctorsOnline",
    category: "Healthcare Content",
    description:
      "Telehealth brand — educational Instagram carousels and reels that help people decide between the ER, an online visit or rest, written and designed to be saved and shared.",
    tags: ["Carousels", "Reels", "Copywriting", "Healthcare"],
    accent: "#ef7a63",
    cover: "1XuT0PDJsdgDgNEAFbQfRs0US9JuLY8VK",
    drive: folder("1c23VyTxGA6YJfP-jrlYuc1pVOZae0Qdn"),
    blend: "normal",
  },
  {
    id: "atoms",
    title: "atoms",
    category: "Video · Footwear",
    description:
      "Footwear brand — product-led video edits with a clean, minimal look, built for social and launch moments.",
    tags: ["Product Video", "Editing", "Footwear"],
    accent: "#cfd4dc",
    cover: "1K9Dsmh3KK_9VnzO7YYH8fG5kbqZmOai1",
    drive: folder("1s6hS9QIbMtGcXWDq2ttfwycgAXfkSE6a"),
    blend: "normal",
  },
  {
    id: "other-brother",
    title: "Other Brother",
    category: "Video · Clothing",
    description:
      "Clothing label — a series of cinematic short films and brand edits with bold title design, cut for social.",
    tags: ["Brand Film", "Editing", "Titles", "Apparel"],
    accent: "#4fbf8f",
    cover: "1WOy8nzS4ekbkbJ0KrdnyxQsNqqARv6ur",
    drive: folder("1BIHTHt7UKMBj4FQG1hnaP_OkiRL4NUcU"),
    blend: "normal",
  },
  {
    id: "karvan",
    drive: folder("124u9SmUpiifVahIpu4tqXDNGkY_8iSX-"),
    title: "KARVAN",
    category: "Photo, Video & Social",
    year: "2024 – Now",
    region: "Pakistan",
    description:
      "On-ground content partner and co-owner of a resort in Kumrat. Travel to shoot, edit and deliver cinematic content, and run the full social presence — strategy, posting and community.",
    tags: ["Photography", "Video", "Social", "Travel"],
    accent: "#7eddcc",
    logo: "/images/clients/clean/karvan.png",
    blend: "screen",
  },
];

export const process = [
  {
    step: "01",
    title: "Discover",
    body: "Deep-dive into the brief, the audience and the competitive landscape before a single pixel is placed.",
  },
  {
    step: "02",
    title: "Explore",
    body: "Rapid ideation — sketches, moodboards, scripts and concept variants. Quantity is how you find quality.",
  },
  {
    step: "03",
    title: "Craft",
    body: "Precision execution: every spacing choice, colour relationship, cut and motion curve is intentional.",
  },
  {
    step: "04",
    title: "Deliver",
    body: "Polished, client-ready assets — sized, versioned and scheduled for every platform they'll live on.",
  },
];

export const skills = [
  "Art Direction",
  "Brand Identity",
  "AI Video",
  "Nano Banana",
  "Veo",
  "Omni",
  "Premiere Pro",
  "After Effects",
  "DaVinci Resolve",
  "Photoshop",
  "Figma",
  "Canva",
  "CapCut",
  "Photography",
  "Motion Graphics",
  "Voice-over & SFX",
  "Copywriting",
  "Content Strategy",
];

export const roles = [
  { title: "Brand Content Manager", org: "Vector Inc · PK", period: "2026 — Now", current: true },
  { title: "Marketing and Content Creation", org: "Your Doctors Online", period: "Now", current: true },
  { title: "Brand Content Creator", org: "American Darling · US", period: "2025 — 2026" },
  { title: "Developer & Creator", org: "Stratify One · UK", period: "2025" },
  { title: "Head, Team Media", org: "Takhleeq Society, FAST", period: "2024 — 2025" },
  { title: "Head, Team Media", org: "FAST Adventure Society", period: "2024 — 2025" },
  { title: "Ambassador", org: "Teen Musafir International", period: "2025 — Now", current: true },
];

/** Curated wall images from the Drive portfolio (thumbnails served by Drive). */
export const wallPhotos: { id: string; brand: string }[] = [
  { id: "1u2kz_s-xIvOJ4CU6Sgzl0K7_TbamyICC", brand: "American Darling" },
  { id: "1182CBH6aSTUh2Jbpf8P7v7cdPgCdY3le", brand: "American Darling" },
  { id: "1OQQViCoofxtxqyW56KUPu3fSVChTrGop", brand: "YourDoctorsOnline" },
  { id: "1-6gUj2cuxmou7ooAPvJMwocNOJUictVq", brand: "American Darling" },
  { id: "1RhnnCvdJUDZ9RMA1ItJhreHiNbyCG5P5", brand: "American Darling" },
  { id: "1h7oCfzz1w1GwvqxK2gnzsbOITMnlCcQ8", brand: "American Darling" },
  { id: "1t1vyj_mu7E0OCXg1EkGl-vqAmG1HrhXM", brand: "American Darling" },
  { id: "1QeQMf49Ir-o9CDwU0mHK0vha27hivHTw", brand: "YourDoctorsOnline" },
  { id: "1qpA_RgbpJizP3xtpxhIwJzCFz3R1ba8l", brand: "American Darling" },
  { id: "1DK1FXcFnRd2vutPo17X2j7hTPxTGvZHq", brand: "American Darling" },
  { id: "1SxuJxGimf4FdBjow58RgJ2pbv-R6E5F1", brand: "American Darling" },
  { id: "15jGXHgaLxQUodHuMJBUboC2_yLn8tNRB", brand: "American Darling" },
  { id: "1HIz1Ojc6OPQI85PWjBdfyljFVoEVDoJr", brand: "American Darling" },
  { id: "1iwbQfdbORAyijadxFvPJcynBGJiDy1MH", brand: "American Darling" },
  { id: "1_ZJKlBWfjmLgGw_MkAz_IVeCH7jbaX7M", brand: "YourDoctorsOnline" },
  { id: "1Z_vhQmme2BWoE-v7Lg1VomERRo0iGMYV", brand: "American Darling" },
  { id: "1OBKftvZiElYvG8DcHgwOuM3EeTTUSPga", brand: "NXT FIGHT" },
  { id: "1wsgDLibdy4g0XDBZbxPt5LTE0e6B9oWF", brand: "American Darling" },
  { id: "1KZsLG1tYhfm-fAgTFwZ4FXRiOWzwWP4N", brand: "American Darling" },
  { id: "1oCdqm4C6blnD_maCCppvrspDclmsahja", brand: "American Darling" },
  { id: "1CpAjOuHnDGDgrp2gLAfGf5oppHvOGeaB", brand: "American Darling" },
  { id: "1hP3k9F_ccLNrBGmMAdJSXjJJXZgLenn-", brand: "American Darling" },
  { id: "19KbhqeBEks5Tz954rYd8cjXSgzqURDAo", brand: "YourDoctorsOnline" },
  { id: "15yuPxv_uCEDHApiN__PKyosviYVT-Suh", brand: "American Darling" },
  { id: "1n3PAgw9_IYIELuK60zCm7E6NwFR5br7Q", brand: "American Darling" },
  { id: "16TEifK8hF_76D5_9i72muIEcP7z7MzFJ", brand: "American Darling" },
  { id: "1CqNwxVU-HjrxAeGc2YlEK5l5ZRuZhyy3", brand: "American Darling" },
  { id: "1FYQzzKaCiJvAaWOivCwx87yIhio_hkjt", brand: "American Darling" },
  { id: "16Au3LhCSd8ONbfYjvKizZa73SVhCiCJr", brand: "American Darling" },
];
