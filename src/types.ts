export type ProjectContentBlock =
  | {
      id: string;
      type: "text";
      title?: string;
      text: string;
    }
  | {
      id: string;
      type: "list";
      title?: string;
      items: string[];
    }
  | {
      id: string;
      type: "image";
      title?: string;
      url: string;
      caption?: string;
    }
  | {
      id: string;
      type: "video";
      title?: string;
      url: string;
      caption?: string;
    };

export interface Project {
  id: number;
  title: string;
  category: string;
  techStack: string[];
  description: string;
  features: string[];
  score: number;
  color: string;
  glowColor: string;
  releaseYear: string;
  romSize: string;
  externalLink?: string;
  imageUrl?: string;
  contentBlocks: ProjectContentBlock[];
}

export interface HeroSkill {
  id: number;
  title: string;
  subtitle: string;
  desc: string;
  color: string;
}

export interface HeroStat {
  value: string;
  label: string;
}

export interface HeroConfig {
  welcomeTag: string;
  firstName: string;
  lastName: string;
  roleTitle: string;
  description: string;
  softwareBadges: string[];
  roles: string[];
  stats: HeroStat[];
  skills: HeroSkill[];
  videoUrl: string;
}

export const SAMPLE_PROJECTS: Project[] = [
  {
    id: 1,
    title: "NEON SLICER",
    category: "CYBERPUNK ENGINE",
    techStack: ["React", "ThreeJS", "GLSL Shaders", "GSAP"],
    description: "A high-octane 3D weapon customizer and neon rendering dashboard. Implements procedural holographic wireframes and interactive blade ignition metrics.",
    features: [
      "REAL-TIME SHADER CONTROLS",
      "99.9% RENDER EFFICIENCY",
      "INTERACTIVE 3D HOLOGRAPHS",
      "NEON WAVEFORM AUDIO VIS"
    ],
    score: 984200,
    color: "#00f0ff", // Neon Cyan
    glowColor: "rgba(0, 240, 255, 0.4)",
    releaseYear: "2088",
    romSize: "512 KB",
    externalLink: "https://github.com",
    imageUrl: "https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=600&auto=format&fit=crop",
    contentBlocks: [
      { id: "intro-1", type: "text", title: "Overview", text: "A neon-lit editor for immersive weapon customizers and interactive shader dashboards." },
      { id: "features-1", type: "list", title: "Highlights", items: ["Procedural wireframe engine", "Realtime shader controls", "Responsive 3D UI"] }
    ]
  },
  {
    id: 2,
    title: "ARCADE KABOOM",
    category: "PARTICLE COLLIDER",
    techStack: ["TypeScript", "HTML5 Canvas", "Web Audio API"],
    description: "An explosive 8-bit pixel physics engine capable of rendering 10,000 retro debris particles simultaneously. Includes synthetic pulse-wave sound synthesizers.",
    features: [
      "COLLISION DETECTOR v2.0",
      "CHIP-TUNES SOUND ENGINE",
      "DESTRUCTIBLE TILE MAPS",
      "ARCADE Cabinet SIMULATOR"
    ],
    score: 875100,
    color: "#ff5a00", // Hot Orange
    glowColor: "rgba(255, 90, 0, 0.4)",
    releaseYear: "1984",
    romSize: "256 KB",
    externalLink: "https://github.com",
    imageUrl: "https://images.unsplash.com/photo-1511512578047-dfb367046420?q=80&w=600&auto=format&fit=crop",
    contentBlocks: [
      { id: "intro-2", type: "text", title: "Arcade Physics", text: "A retro destructible environment with particle collisions and synthesized arcade audio." },
      { id: "video-2", type: "video", title: "Demo Reel", url: "https://www.w3schools.com/html/mov_bbb.mp4", caption: "Gameplay preview" }
    ]
  },
  {
    id: 3,
    title: "ASTEROID CHAT",
    category: "DECENTRALIZED CHAT",
    techStack: ["React", "WebSockets", "CSS 3D", "Tailwind"],
    description: "A spatial chatroom set on an interactive 3D asteroid field. Message bubbles are simulated as orbits, colliding into sparks upon receipt.",
    features: [
      "ZERO-GRAVITY LAYOUT",
      "ORBITAL TRAJECTORIES",
      "REAL-TIME WEBSOCKET HUB",
      "EMOJI EXPLOSION FX"
    ],
    score: 1206400,
    color: "#bd00ff", // Electric Purple
    glowColor: "rgba(189, 0, 255, 0.4)",
    releaseYear: "1999",
    romSize: "1.2 MB",
    externalLink: "https://github.com",
    imageUrl: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=600&auto=format&fit=crop",
    contentBlocks: [
      { id: "intro-3", type: "text", title: "Spatial Chat", text: "A decentralized chat room mapped onto a 3D asteroid field with orbiting message bubbles." },
      { id: "gallery-3", type: "image", title: "System Snapshot", url: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?q=80&w=600&auto=format&fit=crop", caption: "Visual architecture preview" }
    ]
  },
  {
    id: 4,
    title: "SYNTH RIDER",
    category: "AUDIO SYNTHESIZER",
    techStack: ["Web Audio API", "SVG Renderers", "React Hooks"],
    description: "An authentic sub-bass and lead synthesizer replicating legendary FM sounds. Features modular routing, interactive synth keys, and real-time custom wave shapes.",
    features: [
      "ADSR ENVELOPE CONTROLLER",
      "SVG FREQUENCY OSCILLOSCOPE",
      "4-VOICE FM OSCILLATOR",
      "KEYBOARD PIANO MAPPING"
    ],
    score: 752900,
    color: "#ffe600", // Bright Yellow
    glowColor: "rgba(255, 230, 0, 0.4)",
    releaseYear: "1991",
    romSize: "384 KB",
    externalLink: "https://github.com",
    imageUrl: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=600&auto=format&fit=crop",
    contentBlocks: [
      { id: "intro-4", type: "text", title: "Synth Engine", text: "A vintage FM synthesizer UI with modular patching, ADSR control, and waveform visualization." },
      { id: "list-4", type: "list", title: "Module Highlights", items: ["4-voice FM engine", "SVG oscilloscope", "Keyboard mapping"] }
    ]
  },
  {
    id: 5,
    title: "PIXEL QUEST",
    category: "PROCEDURAL DUNGEON",
    techStack: ["React-Pixi", "Procedural Math", "Tailwind v4"],
    description: "A roguelike level generator producing 16-bit maze environments. Generates customized questlines, treasure nodes, and monster spawners procedurally via seed hashes.",
    features: [
      "BSP DUNGEON DIVISION",
      "SEED-BASED MAZE FACTORY",
      "PROCEDURAL ITEM SCORING",
      "8-BIT MINIMAP COMPASS"
    ],
    score: 1540300,
    color: "#39ff14", // Neon Green
    glowColor: "rgba(57, 255, 20, 0.4)",
    releaseYear: "2091",
    romSize: "2.0 MB",
    externalLink: "https://github.com",
    imageUrl: "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?q=80&w=600&auto=format&fit=crop",
    contentBlocks: [
      { id: "intro-5", type: "text", title: "Procedural Quest", text: "A seed-based dungeon generator that creates roguelike levels, treasure, and monsters on the fly." },
      { id: "video-5", type: "video", title: "Gameplay Clip", url: "https://www.w3schools.com/html/movie.mp4", caption: "Procedural dungeon exploration" }
    ]
  }
];

export const DEFAULT_HERO_CONFIG: HeroConfig = {
  welcomeTag: "HELLO, I'M",
  firstName: "MSAKA",
  lastName: "FATHURRAHMAN",
  roleTitle: "Graphic Designer & Digital Creator",
  description: "Forging vibrant 16-bit vector universes, immersive responsive interfaces, and retro interactive visual artifacts. Merging retro nostalgia with modern high-performance client design pipelines.",
  softwareBadges: ["Ps", "Ai", "Ae", "Lr"],
  roles: ["> DESIGNER", "> CREATOR", "> PROBLEM SOLVER"],
  stats: [
    { value: "3+ YEARS", label: "EXPERIENCE" },
    { value: "50+ PROJS", label: "COMPLETED" },
    { value: "30+ HAPPY", label: "CLIENTS" },
    { value: "99% RATE", label: "SATISFACTION" }
  ],
  skills: [
    {
      id: 1,
      title: "Flutter Cross-Platform",
      subtitle: "Mobile & Web Apps",
      desc: "Architecting gorgeous native mobile experiences with state management, high performance rendering, and retro custom design themes.",
      color: "#00f0ff"
    },
    {
      id: 2,
      title: "Django Full-Stack",
      subtitle: "Robust Systems & API",
      desc: "Forging bulletproof backend systems, secure authentication pipelines, real-time channels, and database optimization strategies.",
      color: "#00e676"
    },
    {
      id: 3,
      title: "16-Bit Pixel Art",
      subtitle: "Visual & Sprite Design",
      desc: "Handcrafting clean nostalgic 16-bit tilesets, game sprites, fluid frame animations, and gorgeous retro-futuristic scenery illustrations.",
      color: "#ffee00"
    },
    {
      id: 4,
      title: "Adobe Creative Suite",
      subtitle: "Graphic Production",
      desc: "Creating master-level vectors, responsive ui prototypes, custom visual assets, and immersive graphic motion layouts inside Ps, Ai, and Ae.",
      color: "#e040fb"
    }
  ],
  videoUrl: "https://firebasestorage.googleapis.com/v0/b/firemovies-d3c6b.firebasestorage.app/o/kling_20260628_VIDEO_Pixel_art__1678_0.mp4?alt=media&token=e09a37aa-b726-4a02-a7cc-f7060f79f695"
};

