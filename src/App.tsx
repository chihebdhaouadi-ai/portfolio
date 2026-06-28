import { useEffect, useState, useRef } from "react";
import { SAMPLE_PROJECTS, Project } from "./types";
import PixelParticles from "./components/PixelParticles";
import PixelSidebar from "./components/PixelSidebar";
import Carousel3D from "./components/Carousel3D";
import MonitorTerminal from "./components/MonitorTerminal";
import HeroSection from "./components/HeroSection";
import ProjectDetailsPage from "./components/ProjectDetailsPage";
import { AnimatePresence } from "motion/react";
import { gsap } from "gsap";
import { Terminal, Gamepad, Compass, ArrowDown, ChevronRight, MessageSquare } from "lucide-react";
import { db } from "./firebase";
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";

export default function App() {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [scrollValue, setScrollValue] = useState(0); // smooth snapping value
  const [activeIndex, setActiveIndex] = useState(0);
  const activeIndexRef = useRef(0);
  const [projects, setProjects] = useState<Project[]>(SAMPLE_PROJECTS);

  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  // Fetch projects from Firestore
  useEffect(() => {
    const projectsQuery = query(collection(db, "projects"), orderBy("id", "asc"));
    const unsubscribe = onSnapshot(projectsQuery, (snapshot) => {
      const projectsList: Project[] = [];
      snapshot.forEach((doc) => {
        projectsList.push(doc.data() as Project);
      });
      if (projectsList.length > 0) {
        setProjects(projectsList);
      }
    }, (error) => {
      console.warn("Firestore projects load error (using defaults):", error);
    });

    return () => unsubscribe();
  }, []);

  const lastWheelTime = useRef(0);
  const [booting, setBooting] = useState(true);
  const [bootLog, setBootLog] = useState<string[]>([]);
  const [expandedProject, setExpandedProject] = useState<Project | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Disable layout/body scrolling when a project card is expanded
  useEffect(() => {
    if (expandedProject) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [expandedProject]);

  // Sound FX (using Web Audio synth for retro clicks!)
  const playBeep = (freq = 440, type: OscillatorType = "square", duration = 0.08) => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      
      gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
      
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch (e) {
      // Audio context blocked or not supported
    }
  };

  // 1. Retro Boot Sequence Animation via GSAP
  useEffect(() => {
    const logs = [
      "SYSTEM INIT: PORT_3000 CORE ACTIVE",
      "FETCHING SEC_01 TO SEC_05 FROM PORTS...",
      "LOADING KERNEL: RETRO_PORTFOLIO_OS.SYS",
      "ALLOCATING MEMORY: 640KB BASE OK",
      "INITIALIZING 3D COGNITIVE CYLINDER ENGINE...",
      "SYNCHRONIZING MAGNETIC SNAP SCROLL ROTATION...",
      "READY PLAYER 1"
    ];

    let timer = 0;
    logs.forEach((log, index) => {
      timer += index === 0 ? 100 : Math.random() * 200 + 100;
      setTimeout(() => {
        setBootLog((prev) => [...prev, log]);
        playBeep(600 + index * 80, "triangle", 0.05);
      }, timer);
    });

    setTimeout(() => {
      // Sweeping out boot screen with GSAP
      gsap.to("#boot-screen", {
        scaleY: 0.005,
        opacity: 0,
        duration: 0.6,
        ease: "power4.inOut",
        onComplete: () => {
          setBooting(false);
          playBeep(880, "sine", 0.15);
          setTimeout(() => playBeep(1320, "sine", 0.2), 100);

          // Animate in the main UI
          gsap.fromTo(
            "#main-layout-wrapper",
            { opacity: 0, scale: 0.96 },
            { 
              opacity: 1, 
              scale: 1, 
              duration: 1.2, 
              ease: "elastic.out(1, 0.8)",
              clearProps: "transform"
            }
          );
        }
      });
    }, timer + 500);
  }, []);

  // 2. Smooth Scroll Capture Loop with Snappy Card-by-Card Snapping
  useEffect(() => {
    if (booting) return;

    let targetScrollIndex = 0;
    let currentScrollIndex = 0;
    let animationFrameId: number;

    const handleScroll = () => {
      const scrollY = window.scrollY;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      
      if (maxScroll <= 0) return;

      const progress = scrollY / maxScroll;
      setScrollProgress(progress);

      // Section transition threshold:
      // First 25% of scroll depth is dedicated to the Hero Section.
      // The remaining 75% houses the projects carousel!
      if (progress < 0.25) {
        targetScrollIndex = 0;
      } else {
        const adjustedProgress = (progress - 0.25) / 0.75; // Map remaining 75% into 0 to 1
        targetScrollIndex = adjustedProgress * (projects.length - 1);
      }
    };

    // Smooth snappy card wheel interceptor
    const handleWheel = (e: WheelEvent) => {
      // If modal/details page is open, do not intercept wheel events!
      if (document.body.style.overflow === "hidden") return;

      const scrollY = window.scrollY;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (maxScroll <= 0) return;

      const progress = scrollY / maxScroll;

      // Intercept wheel events inside the projects zone for exact card snapping
      if (progress >= 0.23) {
        e.preventDefault();

        const now = Date.now();
        // Cooldown to prevent multi-card racing on fast wheel turns
        if (now - lastWheelTime.current < 450) {
          return;
        }
        lastWheelTime.current = now;

        const currentActive = activeIndexRef.current;
        let nextIndex = currentActive;

        if (e.deltaY > 0) {
          nextIndex = Math.min(projects.length - 1, currentActive + 1);
        } else if (e.deltaY < 0) {
          nextIndex = Math.max(0, currentActive - 1);
        }

        // Allow scrolling back up to Hero if scrolling up at card 0
        if (e.deltaY < 0 && currentActive === 0) {
          window.scrollTo({ top: 0, behavior: "smooth" });
          return;
        }

        // Scroll page directly to the target project slot progress
        const projectProgress = 0.25 + (nextIndex / (projects.length - 1)) * 0.75;
        const targetY = projectProgress * maxScroll;

        window.scrollTo({
          top: targetY,
          behavior: "smooth"
        });
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("wheel", handleWheel, { passive: false });

    // Render loop using requestAnimationFrame for perfect visual LERP smoothing
    const updateLoop = () => {
      // Speed up lerping for snappier responses!
      currentScrollIndex = currentScrollIndex * 0.8 + targetScrollIndex * 0.2;

      // Ensure boundary checks
      if (Math.abs(currentScrollIndex - targetScrollIndex) < 0.001) {
        currentScrollIndex = targetScrollIndex;
      }

      const baseIndex = Math.round(currentScrollIndex);
      setScrollValue(currentScrollIndex);

      // Trigger beep sound on passing a project border
      const nextIndex = Math.max(0, Math.min(projects.length - 1, baseIndex));
      setActiveIndex((prev) => {
        if (prev !== nextIndex) {
          playBeep(440, "sine", 0.04);
        }
        return nextIndex;
      });

      animationFrameId = requestAnimationFrame(updateLoop);
    };

    updateLoop();

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("wheel", handleWheel);
      cancelAnimationFrame(animationFrameId);
    };
  }, [booting]);

  // Handle clicking a card: smooth scroll to that item (in the projects zone)
  const handleSelectProject = (idx: number) => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    if (maxScroll <= 0) return;
    
    playBeep(520, "square", 0.08);
    // Projects starts at 25% scroll depth
    const projectProgress = 0.25 + (idx / (projects.length - 1)) * 0.75;
    const targetY = projectProgress * maxScroll;
    window.scrollTo({
      top: targetY,
      behavior: "smooth"
    });
  };

  const scrollToHero = () => {
    playBeep(440, "sine", 0.06);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const scrollToProjects = () => {
    handleSelectProject(0);
  };

  const activeProject = projects[activeIndex];

  // Map scrolling progress onto opacities to cross-fade between Hero and Projects cleanly
  const heroOpacity = Math.max(0, 1 - (scrollProgress / 0.25));
  const projectsOpacity = Math.max(0, Math.min(1, (scrollProgress - 0.15) / 0.15));

  return (
    <div
      ref={scrollContainerRef}
      className="relative w-full min-h-[500vh] bg-[#0b0d19] text-slate-100 font-vt overflow-x-hidden selection:bg-cyan-500 selection:text-slate-950"
    >
      {/* Background Layer */}
      <div className="fixed inset-0 pixel-grid z-0 pointer-events-none" />
      <PixelParticles />

      {/* 1. Retro Boot Screen (Swept away by GSAP) */}
      {booting && (
        <div
          id="boot-screen"
          className="fixed inset-0 bg-[#04060c] z-50 flex flex-col justify-center items-center font-mono p-6"
        >
          <div className="w-full max-w-lg bg-[#070a14] border-4 border-slate-800 p-6 rounded shadow-2xl relative">
            <div className="absolute top-2 right-4 flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
              <span className="text-[10px] text-slate-500">SYS_BOOT v1.0.8</span>
            </div>

            <h2 className="text-yellow-400 font-pixel text-xs mb-4 uppercase tracking-widest flex items-center gap-2">
              <Terminal size={12} />
              INITIALIZING RETRO PORTFOLIO OS
            </h2>

            <div className="flex flex-col gap-1.5 h-48 overflow-y-auto text-[11px] text-emerald-400 border border-slate-900 bg-[#030407] p-3 rounded font-mono">
              {bootLog.map((log, i) => (
                <div key={i} className="flex gap-1">
                  <span className="text-slate-600 font-bold">&gt;&gt;</span>
                  <span>{log}</span>
                </div>
              ))}
              <div className="w-2 h-3 bg-emerald-400 animate-ping inline-block" />
            </div>

            {/* Simulated hardware LEDs */}
            <div className="mt-4 flex justify-between items-center text-[10px] text-slate-500 font-pixel border-t border-slate-900 pt-3">
              <div className="flex gap-3">
                <span className="text-emerald-500 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_4px_#10b981]" /> CPU_OK
                </span>
                <span className="text-cyan-500 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 shadow-[0_0_4px_#06b6d4]" /> 3D_DRV_OK
                </span>
              </div>
              <span>WAIT SEC_88</span>
            </div>
          </div>
        </div>
      )}

      {/* 2. Top Pinned Arcade Navbar (Always Visible & Interactive) */}
      {!booting && (
        <nav
          id="arcade-navbar"
          className="fixed top-0 left-0 right-0 h-16 bg-[#0b0d19]/90 border-b-2 border-[#00f0ff] px-4 md:px-8 flex justify-between items-center z-40 shadow-lg font-pixel select-none backdrop-blur-md"
        >
          {/* Left Logo: M. with neon cyan dot */}
          <div className="flex items-center gap-1 cursor-pointer" onClick={scrollToHero}>
            <span className="text-xl font-black text-white tracking-wider">M</span>
            <span className="text-xl font-black text-[#00f0ff] animate-ping">.</span>
          </div>

          {/* Center Links */}
          <div className="hidden lg:flex items-center gap-6 text-[10px] text-slate-300">
            <button
              onClick={scrollToHero}
              className={`hover:text-[#00f0ff] transition-colors cursor-pointer ${
                scrollProgress < 0.22 ? "text-[#00f0ff] border-b-2 border-[#00f0ff] pb-1" : ""
              }`}
            >
              HOME
            </button>
            <button
              onClick={() => {
                playBeep(440, "sine", 0.05);
                alert("ABOUT SECTOR (SYSTEM PROFILE) DIRECT ACCESS ENGAGED.");
              }}
              className="hover:text-[#00f0ff] transition-colors cursor-pointer"
            >
              ABOUT
            </button>
            <button
              onClick={() => {
                playBeep(440, "sine", 0.05);
                alert("SKILLS DATABASE SYNCHRONIZED.");
              }}
              className="hover:text-[#00f0ff] transition-colors cursor-pointer"
            >
              SKILLS
            </button>
            <button
              onClick={scrollToProjects}
              className={`hover:text-[#00f0ff] transition-colors cursor-pointer ${
                scrollProgress >= 0.22 ? "text-[#00f0ff] border-b-2 border-[#00f0ff] pb-1" : ""
              }`}
            >
              PROJECTS
            </button>
            <button
              onClick={() => {
                playBeep(440, "sine", 0.05);
                alert("ACCESSING EXPERIENCE PROTOCOLS...");
              }}
              className="hover:text-[#00f0ff] transition-colors cursor-pointer"
            >
              EXPERIENCE
            </button>
            <button
              onClick={() => {
                playBeep(440, "sine", 0.05);
                alert("CONTACT COGNITIVE SYSTEM LOADED.");
              }}
              className="hover:text-[#00f0ff] transition-colors cursor-pointer"
            >
              CONTACT
            </button>
          </div>

          {/* Right Button: Wrapped in custom pixel-bordered frame */}
          <button
            onClick={() => {
              playBeep(880, "triangle", 0.1);
              alert("LET'S TALK! INITIALIZING GALAXY ENCRYPTED COMMS LINK...");
            }}
            className="px-3 py-1.5 text-[9px] text-[#00f0ff] border-2 border-[#00f0ff] rounded hover:bg-[#00f0ff]/10 active:scale-95 cursor-pointer flex items-center gap-1 animate-pulse"
          >
            LET'S TALK 💬
          </button>
        </nav>
      )}

      {/* 3. Main Display Frames */}
      {!booting && (
        <div id="main-layout-wrapper" className="relative w-full min-h-screen">
          
          {/* Frame A: Hero Section Layer (Scroll depth 0% to ~25%) */}
          <div
            className="absolute top-0 left-0 w-full h-screen transition-all duration-300"
            style={{
              opacity: heroOpacity,
              transform: `translateY(${scrollProgress * -100}px)`,
              pointerEvents: scrollProgress < 0.22 ? "auto" : "none",
            }}
          >
            <HeroSection onViewWork={scrollToProjects} playBeep={playBeep} />
          </div>

          {/* Frame B: 3D Cabinet Projects Section Layer (Scroll depth ~20% to 100%) */}
          <div
            className="fixed inset-0 w-full h-screen flex flex-col justify-between p-4 pt-20 md:p-6 md:pt-24 lg:p-8 lg:pt-24 z-10 transition-all duration-300"
            style={{
              opacity: projectsOpacity,
              pointerEvents: scrollProgress >= 0.18 ? "auto" : "none",
              transform: `scale(${0.9 + projectsOpacity * 0.1})`,
            }}
          >
            {/* HUD Status Header */}
            <div className="w-full max-w-7xl mx-auto flex justify-between items-center border-2 border-[#00f0ff] bg-[#0b0d19] p-2 mb-4 shadow-[4px_4px_0px_#b026ff] select-none font-mono">
              <div className="flex items-center gap-3">
                <span className="bg-[#00f0ff] text-[#0b0d19] px-2 py-0.5 font-bold font-pixel text-[10px] sm:text-xs">
                  PROJ_BROWSER_V1.0
                </span>
                <span className="text-[10px] animate-pulse underline text-cyan-400 hidden sm:inline-block">
                  CONNECTED_VIA_NEURAL_LINK
                </span>
              </div>

              <div className="flex gap-4 sm:gap-6 text-[11px] sm:text-xs uppercase tracking-tighter">
                <span className="text-[#ffee00] font-bold font-pixel hidden md:inline">
                  HI-SCORE: {(activeProject?.score || 99999).toLocaleString()}
                </span>
                <span className="text-cyan-400">SYNC_OK</span>
                <span className="text-[#ff4e00] font-bold">LATENCY: 12ms</span>
              </div>
            </div>

            {/* Cabinet Game Grid */}
            <main className="w-full max-w-7xl mx-auto flex-1 grid grid-cols-1 md:grid-cols-12 gap-6 items-center my-2 overflow-visible">
              
              {/* Left sidebar progress */}
              <div className="col-span-1 md:col-span-2 hidden md:flex justify-center">
                <PixelSidebar
                  progress={Math.max(0, (scrollProgress - 0.25) / 0.75)}
                  activeIndex={activeIndex}
                  totalCount={projects.length}
                />
              </div>

              {/* 3D Cylinder Loop */}
              <div className="col-span-1 md:col-span-6 flex flex-col justify-center items-center gap-2 overflow-visible relative">
                <Carousel3D
                  projects={projects}
                  activeIndex={activeIndex}
                  scrollValue={scrollValue}
                  onSelectProject={handleSelectProject}
                  onExpandProject={(proj) => {
                    playBeep(660, "square", 0.12);
                    setExpandedProject(proj);
                  }}
                />
                
                {/* Mobile indicators */}
                <div className="md:hidden text-[9px] text-slate-400 font-pixel text-center px-4 mt-2">
                  SWIPE OR TAP CARDS TO ZOOM FOCUS
                </div>
              </div>

              {/* Detail Pane / CRT Monitor */}
              <div className="col-span-1 md:col-span-4 flex justify-center">
                {activeProject ? (
                  <MonitorTerminal project={activeProject} />
                ) : (
                  <div className="w-full h-96 bg-[#05070f] border-4 border-dashed border-slate-800 rounded flex items-center justify-center text-slate-500">
                    LOADING FEED...
                  </div>
                )}
              </div>

            </main>

            {/* Bottom Nav Footer */}
            <footer className="w-full max-w-7xl mx-auto flex justify-between items-end h-8">
              <div className="text-[10px] text-[#b026ff] italic uppercase font-mono font-bold tracking-widest">
                [X: 1024] [Y: 768] [Z: 0.05]
              </div>
              <div className="flex gap-3">
                <span className="text-[10px] text-slate-500 font-pixel mr-2 uppercase hidden sm:inline-block">SYS_LINK_OK</span>
                <div className="w-2.5 h-2.5 bg-[#00f0ff] animate-pulse"></div>
                <div className="w-2.5 h-2.5 bg-[#b026ff] animate-pulse" style={{ animationDelay: "0.2s" }}></div>
                <div className="w-2.5 h-2.5 bg-[#ff4e00] animate-pulse" style={{ animationDelay: "0.4s" }}></div>
              </div>
            </footer>

          </div>

        </div>
      )}

      {/* 4. Immersive Full-Screen Project Detail View with Shared Layout Hero Animation */}
      <AnimatePresence>
        {expandedProject && (
          <ProjectDetailsPage
            project={expandedProject}
            onClose={() => {
              playBeep(440, "sine", 0.08);
              setExpandedProject(null);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
