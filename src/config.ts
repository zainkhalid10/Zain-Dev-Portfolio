/**
 * Single source of truth for the developer portfolio content.
 * Synced with Muhammad Zain's CV (2026).
 */

export interface Project {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  year: string;
  description: string;
  highlights: string[];
  stack: string[];
  github?: string;
  live?: string;
  image?: string;
  /** Accent used for the generative card art */
  hue: string;
  featured?: boolean;
}

export interface Experience {
  role: string;
  company: string;
  country: string;
  mode: string;
  period: string;
  current?: boolean;
  points: string[];
}

export const config = {
  developer: {
    name: "Muhammad Zain",
    firstName: "Muhammad",
    lastName: "Zain",
    title: "Computer Scientist",
    headline: "AI Engineer & Creative Technologist",
    description:
      "I build intelligent systems — and the stories that sell them.",
  },
  social: {
    github: "zainkhalid10",
    email: "of.mzain@gmail.com",
    location: "Islamabad, Pakistan",
    timezone: "Asia/Karachi",
  },
  about: {
    statement:
      "I'm a computer scientist from FAST-NUCES who works where engineering meets storytelling. I build AI agents, ML pipelines and full-stack products — then direct the content, visuals and motion that put them in front of people. Code and craft, shipped together.",
    stats: [
      { value: 8, suffix: "+", label: "Featured builds" },
      { value: 7, suffix: "+", label: "UK & US brands served" },
      { value: 3, suffix: "", label: "International roles" },
      { value: 12, suffix: "", label: "Public repositories" },
    ],
  },
  education: {
    degree: "B.S. Computer Science",
    school: "National University of Computing & Emerging Sciences (FAST)",
    location: "Islamabad",
    period: "Sep 2021 — Sep 2026",
  },
  experiences: [
    {
      role: "Brand Content Manager",
      company: "Vector Inc",
      country: "PK",
      mode: "Hybrid",
      period: "Jun 2026 — Present",
      current: true,
      points: [
        "Produce AI-powered content for international clients.",
        "Develop strategies, concepts, scripts and visual direction.",
        "Create AI-generated videos and visual assets.",
        "Handle voice-over, editing, VFX, SFX and sound design.",
        "Deliver polished, client-ready productions.",
      ],
    },
    {
      role: "Brand Content Creator",
      company: "American Darling",
      country: "US",
      mode: "Remote",
      period: "Sep 2025 — Feb 2026",
      points: [
        "Created content for 7+ UK & US brands.",
        "Wrote social posts, captions, blogs and marketing copy.",
        "Managed content calendars and publishing schedules.",
        "Adapted content to different brand voices and audiences.",
        "Used AI tools to speed up ideation and creation.",
        "Researched trends and competitors to raise content quality.",
      ],
    },
    {
      role: "Developer & Creator",
      company: "Stratify One",
      country: "UK",
      mode: "Remote",
      period: "Jul 2025 — Sep 2025",
      points: [
        "Worked across multiple early-stage startups in the UK.",
        "Built and maintained strong client relationships.",
        "Turned platform ideas into reality with code and creative direction.",
        "Owned the journey from development to content creation.",
      ],
    },
  ] as Experience[],
  coCurricular: [
    { role: "Campus Ambassador", org: "Teen Musafir International" },
    { role: "Head, Team Media", org: "Takhleeq Society" },
    { role: "Head, Team Media", org: "FAST Adventure Society" },
    { role: "Volunteer", org: "NASCON Got Talent" },
    { role: "Volunteer", org: "FAST Adventure Society" },
  ],
  projects: [
    {
      id: "flowmind",
      title: "FlowMind",
      subtitle: "AI-powered requirements engineering",
      category: "AI Platform",
      year: "2026",
      description:
        "An AI requirements-analysis platform that reads messy documents and turns them into validated, traceable requirements.",
      highlights: [
        "Automated extraction, validation, analysis and reporting workflows",
        "OCR + document processing feeding LLM agents",
        "Collaboration flows for reviewing and refining requirements",
      ],
      stack: ["FastAPI", "LangChain", "LLMs", "OCR", "Python"],
      github: "https://github.com/zainkhalid10/FlowMind",
      image: "/images/project-1.webp",
      hue: "#9dff5c",
      featured: true,
    },
    {
      id: "neurocrypt",
      title: "NeuroCrypt",
      subtitle: "Behavioral crypto analytics",
      category: "Fintech · ML",
      year: "2025",
      description:
        "A real-time crypto analytics platform that blends market data, sentiment and machine-learning forecasts into one dashboard.",
      highlights: [
        "LSTM, XGBoost & Random Forest forecasting",
        "Live Binance & Finnhub market feeds",
        "Interactive sentiment + market dashboards",
      ],
      stack: ["TypeScript", "LSTM", "XGBoost", "Binance API", "Finnhub"],
      github: "https://github.com/zainkhalid10/Neuro-Crypt",
      image: "/images/project-2.webp",
      hue: "#3ee6d0",
      featured: true,
    },
    {
      id: "agenticai",
      title: "AgenticAI",
      subtitle: "Multi-agent animated video generation",
      category: "Generative AI",
      year: "2026",
      description:
        "A multi-agent pipeline that writes a story, scripts it, voices it, illustrates it and composes the final animated video.",
      highlights: [
        "Story → script → TTS → images → video, fully automated",
        "LangGraph agents orchestrated behind a FastAPI service",
        "Runs locally with Ollama models and a React front-end",
      ],
      stack: ["LangGraph", "FastAPI", "React", "Ollama", "OpenCV"],
      github: "https://github.com/zainkhalid10/CInematic_Video_generator",
      hue: "#b18cff",
      featured: true,
    },
    {
      id: "theft-detection",
      title: "Theft Detection",
      subtitle: "Real-time surveillance intelligence",
      category: "Computer Vision",
      year: "2025",
      description:
        "A real-time theft detection system that tracks people and objects, reads behaviour and raises automated security alerts.",
      highlights: [
        "YOLOv8 object detection with ByteTrack tracking",
        "Behavioural analysis to flag suspicious events",
        "Automated alerts with annotated evidence",
      ],
      stack: ["YOLOv8", "ByteTrack", "OpenCV", "Python"],
      github: "https://github.com/zainkhalid10/Theft-Detection",
      image: "/images/project-4.webp",
      hue: "#5ab8ff",
      featured: true,
    },
    {
      id: "computer-vision",
      title: "Computer Vision Lab",
      subtitle: "Gesture & body tracking experiments",
      category: "Computer Vision",
      year: "2024",
      description:
        "Real-time gesture and body-tracking apps — virtual drawing, a finger-gesture calculator and an invisibility effect.",
      highlights: [],
      stack: ["MediaPipe", "OpenCV", "Python"],
      github: "https://github.com/zainkhalid10/Computer_Vision",
      hue: "#ff7ad9",
    },
    {
      id: "secure-storage",
      title: "Secure File Storage",
      subtitle: "Encrypted storage with RBAC",
      category: "Security",
      year: "2024",
      description:
        "A Flask file store with AES-256 encryption, role-based access control and auditable activity logs.",
      highlights: [],
      stack: ["Flask", "AES-256", "RSA", "RBAC", "HMAC"],
      github: "https://github.com/zainkhalid10/Secure-File-Storage-System-with-RBAC",
      hue: "#ffb347",
    },
    {
      id: "tetris",
      title: "Tetris",
      subtitle: "C++ & SFML",
      category: "Game Dev",
      year: "2023",
      description:
        "An optimized Tetris with collision detection, scoring, levels and high-score tracking.",
      highlights: [],
      stack: ["C++", "SFML"],
      github: "https://github.com/zainkhalid10/Tetris-Game",
      hue: "#ff5f5f",
    },
    {
      id: "portfolio",
      title: "This Portfolio",
      subtitle: "Design & engineering",
      category: "Web",
      year: "2026",
      description:
        "The site you're on — React, TypeScript, a hand-written WebGL shader and GSAP motion, tuned to stay fast on phones.",
      highlights: [],
      stack: ["React", "TypeScript", "WebGL", "GSAP"],
      github: "https://github.com/zainkhalid10/Zain-Dev-Portfolio",
      live: "https://zain-dev-portfolio-five.vercel.app/",
      hue: "#d4ff3f",
    },
  ] as Project[],
  skills: [
    {
      group: "Languages",
      items: ["Python", "JavaScript", "TypeScript", "C++", "SQL", "Assembly"],
    },
    {
      group: "AI & Backend",
      items: ["FastAPI", "LangChain", "LangGraph", "TensorFlow", "Scikit-learn", "Ollama"],
    },
    {
      group: "Databases",
      items: ["MySQL", "PostgreSQL", "MongoDB", "ChromaDB"],
    },
    {
      group: "DevOps & Automation",
      items: ["Docker", "Kubernetes", "Airflow", "MLflow", "n8n", "Zapier"],
    },
    {
      group: "Design & Media",
      items: ["Nano Banana", "Omni", "Veo", "Figma", "Canva", "Adobe", "DaVinci", "CapCut", "Notion"],
    },
  ],
  contact: {
    email: "of.mzain@gmail.com",
    phone: "+92 303 0603432",
    whatsapp: "https://wa.me/923030603432",
    github: "https://github.com/zainkhalid10",
    linkedin: "https://www.linkedin.com/in/muhammad-zain-a0313630b",
    twitter: "https://x.com/onlyzainss",
    facebook: "https://www.facebook.com/muhammadzain459/",
    instagram: "https://instagram.com/onlyzainss",
    instagramSecondary: "https://instagram.com/c.art.___",
    resume: "/Muhammad-Zain-CV.pdf",
  },
};
