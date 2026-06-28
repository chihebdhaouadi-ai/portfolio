import { useEffect, useState, useRef, FormEvent } from "react";
import { 
  Trophy, 
  Briefcase, 
  Heart, 
  Star, 
  ChevronDown, 
  MessageSquare, 
  ArrowRight, 
  Download, 
  Terminal, 
  Flame, 
  Volume2, 
  VolumeX, 
  Layers, 
  Cpu, 
  Monitor, 
  Sparkles, 
  Smartphone, 
  Code2, 
  Lock, 
  Unlock, 
  Save, 
  LogOut, 
  Check, 
  AlertTriangle,
  Plus,
  Trash2
} from "lucide-react";
import { db, auth } from "../firebase";
import { doc, onSnapshot, setDoc, collection, getDocs, deleteDoc, query, orderBy } from "firebase/firestore";
import { onAuthStateChanged, signInWithEmailAndPassword, signOut, createUserWithEmailAndPassword, GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { DEFAULT_HERO_CONFIG, HeroConfig, HeroSkill, HeroStat, Project, SAMPLE_PROJECTS } from "../types";

interface HeroSectionProps {
  onViewWork: () => void;
  playBeep: (freq?: number, type?: OscillatorType, duration?: number) => void;
}

export default function HeroSection({ onViewWork, playBeep }: HeroSectionProps) {
  // State for dynamic content
  const [heroConfig, setHeroConfig] = useState<HeroConfig>(DEFAULT_HERO_CONFIG);
  const [typedRole, setTypedRole] = useState("");
  const [roleIndex, setRoleIndex] = useState(0);
  const [terminalLogs, setTerminalLogs] = useState<string[]>([]);
  const [isMuted, setIsMuted] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Skill Screen states
  const [showSkills, setShowSkills] = useState(false);
  const [countdown, setCountdown] = useState(6);
  const [activeSkillId, setActiveSkillId] = useState<number | null>(null);

  // Admin access & Auth states
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  // Login Form states
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  // Edit Form states (buffered changes)
  const [editBuffer, setEditBuffer] = useState<HeroConfig>(DEFAULT_HERO_CONFIG);
  const [saveLoading, setSaveLoading] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Projects management states
  const [projects, setProjects] = useState<Project[]>(SAMPLE_PROJECTS);
  const [showProjectsTab, setShowProjectsTab] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [projectsLoading, setProjectsLoading] = useState(false);

  // 1. Listen to real-time updates in Firestore for hero config
  useEffect(() => {
    const heroDocRef = doc(db, "config", "hero");
    const unsubscribe = onSnapshot(heroDocRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data() as HeroConfig;
        setHeroConfig(data);
        setEditBuffer(data);
      } else {
        // Document does not exist yet, set default fallback
        setHeroConfig(DEFAULT_HERO_CONFIG);
        setEditBuffer(DEFAULT_HERO_CONFIG);
      }
    }, (error) => {
      console.warn("Firestore hero config load error (using static defaults):", error);
    });

    return () => unsubscribe();
  }, []);

  // 1B. Listen to real-time updates for projects collection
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

  // 2. Listen to Firebase Authentication status
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });
    return unsubscribe;
  }, []);

  // 3. Detect ?admin=true query parameter to automatically activate admin tools UI
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("admin") === "true") {
      setIsAdminMode(true);
      playBeep(620, "sine", 0.12);
    }
  }, []);

  // Auto-play unmuted helper to try sound-on on load
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = false;
      const playPromise = videoRef.current.play();
      if (playPromise !== undefined) {
        playPromise.catch((error) => {
          console.log("Autoplay with sound was prevented on mount. Initializing muted, user can unmute.", error);
          if (videoRef.current) {
            videoRef.current.muted = true;
            setIsMuted(true);
            videoRef.current.play().catch(() => {});
          }
        });
      }
    }
  }, []);

  // Typing effect for the overlay terminal using dynamic roles from firestore
  useEffect(() => {
    const activeRoles = heroConfig.roles && heroConfig.roles.length > 0 
      ? heroConfig.roles 
      : DEFAULT_HERO_CONFIG.roles;

    let currentRole = activeRoles[roleIndex % activeRoles.length] || "> CREATOR";
    let charIndex = 0;
    let isDeleting = false;
    let typingSpeed = 100;

    const type = () => {
      if (!isDeleting) {
        setTypedRole(currentRole.substring(0, charIndex + 1));
        charIndex++;

        if (charIndex === currentRole.length) {
          isDeleting = true;
          typingSpeed = 2000; // Hold role
        } else {
          typingSpeed = 100;
        }
      } else {
        setTypedRole(currentRole.substring(0, charIndex - 1));
        charIndex--;

        if (charIndex === 0) {
          isDeleting = false;
          setRoleIndex((prev) => (prev + 1) % activeRoles.length);
          typingSpeed = 500; // Wait before typing next
        } else {
          typingSpeed = 50;
        }
      }
      setTimeout(type, typingSpeed);
    };

    const timer = setTimeout(type, 1000);
    return () => clearTimeout(timer);
  }, [roleIndex, heroConfig.roles]);

  // Push random logs to the micro terminal
  useEffect(() => {
    const logIntervals = [
      "SYSTEM: ONLINE",
      "VECTORS: LOADED",
      "ACTIVE_SESSION: SECURE",
      "PIXELS_BUFFER: 100%",
      "CHIP_AUDIO: READY"
    ];

    let count = 0;
    const interval = setInterval(() => {
      setTerminalLogs((prev) => {
        const next = [...prev, `> ${logIntervals[count % logIntervals.length]}`];
        if (next.length > 4) next.shift();
        return next;
      });
      count++;
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  // 6-Second Auto Countdown Trigger
  useEffect(() => {
    if (showSkills) return;
    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setShowSkills(true);
          playBeep(880, "sine", 0.12);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [showSkills]);

  // Handle manual activation
  const triggerSkillsNow = () => {
    playBeep(920, "square", 0.1);
    setShowSkills(true);
  };

  // Maps static icon components and retro pixel art matrices to skills based on ID
  const getSkillIcon = (id: number) => {
    switch (id) {
      case 1: return Smartphone;
      case 2: return Code2;
      case 3: return Sparkles;
      default: return Layers;
    }
  };

  const getSkillPixelArt = (id: number) => {
    switch (id) {
      case 1:
        return [
          [0,0,1,1,1,1,0,0],
          [0,1,0,0,0,0,1,0],
          [1,0,1,0,0,1,0,1],
          [1,0,0,0,0,0,0,1],
          [1,0,1,1,1,1,0,1],
          [1,0,0,0,0,0,0,1],
          [0,1,0,0,0,0,1,0],
          [0,0,1,1,1,1,0,0],
        ];
      case 2:
        return [
          [1,1,1,1,1,1,1,1],
          [1,0,0,0,0,0,0,1],
          [1,0,1,1,1,1,0,1],
          [1,0,1,0,0,1,0,1],
          [1,0,1,1,1,1,0,1],
          [1,0,0,0,0,0,0,1],
          [1,0,1,1,1,1,0,1],
          [1,1,1,1,1,1,1,1],
        ];
      case 3:
        return [
          [0,0,0,1,1,0,0,0],
          [0,0,1,1,1,1,0,0],
          [0,1,1,1,1,1,1,0],
          [1,1,0,1,1,0,1,1],
          [1,1,1,1,1,1,1,1],
          [0,1,0,1,1,0,1,0],
          [0,0,1,0,0,1,0,0],
          [0,0,0,1,1,0,0,0],
        ];
      default:
        return [
          [0,1,1,1,1,1,1,0],
          [1,1,0,0,0,0,1,1],
          [1,0,1,1,1,1,0,1],
          [1,0,1,0,0,1,0,1],
          [1,0,1,1,1,1,0,1],
          [1,0,0,0,0,0,0,1],
          [1,1,0,0,0,0,1,1],
          [0,1,1,1,1,1,1,0],
        ];
    }
  };

  // Auth Submit Handlers
  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!loginEmail || !loginPassword) {
      setAuthError("Email and Password required");
      return;
    }
    setAuthError("");
    setAuthLoading(true);

    try {
      if (isSignUp) {
        // Sign Up as Admin
        await createUserWithEmailAndPassword(auth, loginEmail, loginPassword);
        playBeep(980, "sine", 0.15);
      } else {
        // Sign In
        await signInWithEmailAndPassword(auth, loginEmail, loginPassword);
        playBeep(880, "sine", 0.12);
      }
      setShowLoginModal(false);
      setShowEditModal(true);
    } catch (err: any) {
      console.error(err);
      setAuthError(err.message || "Authentication failed");
      playBeep(220, "sawtooth", 0.2);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setAuthError("");
    setAuthLoading(true);

    const provider = new GoogleAuthProvider();

    try {
      await signInWithPopup(auth, provider);
      playBeep(880, "sine", 0.12);
      setShowLoginModal(false);
      setShowEditModal(true);
    } catch (err: any) {
      console.error(err);
      setAuthError(err.message || "Google authentication failed");
      playBeep(220, "sawtooth", 0.2);
    } finally {
      setAuthLoading(false);
    }
  };

  // Sign out handler
  const handleLogout = async () => {
    try {
      await signOut(auth);
      playBeep(320, "sine", 0.15);
      setShowEditModal(false);
    } catch (e) {
      console.error("Signout error:", e);
    }
  };

  // Firestore configuration updates
  const handleSaveConfig = async () => {
    setSaveLoading(true);
    setSaveSuccess(false);

    if (!auth.currentUser) {
      alert("Error saving config: no authenticated user. Please log in again.");
      setSaveLoading(false);
      return;
    }

    try {
      await setDoc(doc(db, "config", "hero"), editBuffer);
      setSaveSuccess(true);
      playBeep(1200, "sine", 0.25);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err: any) {
      console.error("Failed to write to firestore:", err);
      const message = err?.message || "Unknown error";
      alert(`Error saving config. ${message}`);
      playBeep(180, "sawtooth", 0.3);
    } finally {
      setSaveLoading(false);
    }
  };

  // Projects management handlers
  const handleSaveProject = async () => {
    if (!editingProject) return;
    if (!auth.currentUser) {
      alert("Please log in to save projects.");
      return;
    }

    setProjectsLoading(true);
    try {
      await setDoc(doc(db, "projects", editingProject.id.toString()), editingProject);
      setEditingProject(null);
      playBeep(1200, "sine", 0.25);
    } catch (err: any) {
      console.error("Failed to save project:", err);
      alert(`Error saving project: ${err.message}`);
      playBeep(180, "sawtooth", 0.3);
    } finally {
      setProjectsLoading(false);
    }
  };

  const handleDeleteProject = async (projectId: number) => {
    if (!confirm("Delete this project?")) return;
    if (!auth.currentUser) {
      alert("Please log in to delete projects.");
      return;
    }

    try {
      await deleteDoc(doc(db, "projects", projectId.toString()));
      playBeep(440, "sine", 0.15);
    } catch (err: any) {
      console.error("Failed to delete project:", err);
      alert(`Error deleting project: ${err.message}`);
      playBeep(180, "sawtooth", 0.3);
    }
  };

  const createBlockId = () => {
    return typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  };

  const handleAddProjectBlock = (type: Project["contentBlocks"][number]["type"]) => {
    if (!editingProject) return;

    const newBlock = (() => {
      switch (type) {
        case "text":
          return { id: createBlockId(), type, title: "Text Block", text: "Write your content here." };
        case "list":
          return { id: createBlockId(), type, title: "List Block", items: ["First item", "Second item"] };
        case "image":
          return { id: createBlockId(), type, title: "Image Block", url: "", caption: "Image caption" };
        case "video":
          return { id: createBlockId(), type, title: "Video Block", url: "", caption: "Video caption" };
        default:
          return { id: createBlockId(), type: "text", title: "Text Block", text: "Write your content here." };
      }
    })();

    setEditingProject({
      ...editingProject,
      contentBlocks: [...(editingProject.contentBlocks || []), newBlock] as Project["contentBlocks"],
    });
  };

  const handleRemoveProjectBlock = (blockId: string) => {
    if (!editingProject) return;
    setEditingProject({
      ...editingProject,
      contentBlocks: (editingProject.contentBlocks || []).filter((block) => block.id !== blockId),
    });
  };

  const handleUpdateProjectBlock = (
    blockId: string,
    changes: Partial<Project["contentBlocks"][number]>
  ) => {
    if (!editingProject) return;
    setEditingProject({
      ...editingProject,
      contentBlocks: (editingProject.contentBlocks || []).map((block) =>
        block.id === blockId ? { ...block, ...changes } : block
      ) as Project["contentBlocks"],
    });
  };

  const handleAddNewProject = () => {
    const newId = Math.max(...projects.map(p => p.id), 0) + 1;
    const newProject: Project = {
      id: newId,
      title: "NEW PROJECT",
      category: "CATEGORY",
      techStack: [],
      description: "Project description...",
      features: [],
      score: 999999,
      color: "#00f0ff",
      glowColor: "rgba(0, 240, 255, 0.4)",
      releaseYear: new Date().getFullYear().toString(),
      romSize: "1 MB",
      externalLink: "",
      imageUrl: "",
      contentBlocks: [
        { id: createBlockId(), type: "text", title: "Overview", text: "Describe the project and core concept." }
      ]
    };
    setEditingProject(newProject);
  };

  // Helpers to update editBuffer fields safely
  const updateBufferField = (field: keyof HeroConfig, value: any) => {
    setEditBuffer((prev) => ({
      ...prev,
      [field]: value
    }));
  };

  const updateBufferStat = (idx: number, key: 'value' | 'label', val: string) => {
    setEditBuffer((prev) => {
      const nextStats = [...prev.stats];
      nextStats[idx] = { ...nextStats[idx], [key]: val };
      return { ...prev, stats: nextStats };
    });
  };

  const updateBufferSkill = (idx: number, key: keyof HeroSkill, val: any) => {
    setEditBuffer((prev) => {
      const nextSkills = [...prev.skills];
      nextSkills[idx] = { ...nextSkills[idx], [key]: val };
      return { ...prev, skills: nextSkills };
    });
  };

  const dynamicStats = heroConfig.stats && heroConfig.stats.length === 4 
    ? heroConfig.stats 
    : DEFAULT_HERO_CONFIG.stats;

  const dynamicSkills = heroConfig.skills && heroConfig.skills.length === 4 
    ? heroConfig.skills 
    : DEFAULT_HERO_CONFIG.skills;

  return (
    <section
      id="hero-section"
      className="relative w-full min-h-screen flex flex-col justify-between pt-24 pb-6 px-4 md:px-8 max-w-7xl mx-auto z-10 font-mono select-none overflow-hidden"
    >
      {/* 🎥 Immersive Full-Cover Background Video */}
      <div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none -z-10">
        <video
          ref={videoRef}
          autoPlay
          loop
          muted={isMuted}
          playsInline
          className="w-full h-full object-cover scale-100 opacity-90 filter contrast-110"
          src={heroConfig.videoUrl || DEFAULT_HERO_CONFIG.videoUrl}
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
        />
        {/* Color overlays */}
        <div className="absolute inset-0 bg-[#05070f]/75 mix-blend-multiply" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#05070f] via-transparent to-[#05070f] opacity-80" />
        <div className="absolute inset-0 bg-[#00f0ff]/5 mix-blend-color" />
        {/* Subtle grid pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808006_1px,transparent_1px),linear-gradient(to_bottom,#80808006_1px,transparent_1px)] bg-[size:16px_28px]" />
      </div>

      {/* VIEW 1: Standard Bio View */}
      <div className={`flex-1 flex flex-col justify-between transition-all duration-700 ease-in-out ${
        showSkills ? "opacity-0 scale-95 pointer-events-none translate-y-12 absolute inset-0 z-0" : "opacity-100 scale-100 z-10"
      }`}>
        
        {/* Hero Area */}
        <div className="flex-1 flex flex-col justify-center gap-6 text-left my-auto max-w-3xl">
          
          {/* 👋 Welcome Tag */}
          <div className="inline-flex items-center gap-2 self-start px-3 py-1 bg-[#121526]/95 border-2 border-[#b026ff] text-[#b026ff] font-pixel text-[10px] tracking-widest uppercase shadow-[2px_2px_0px_#00f0ff] animate-pulse">
            <span className="text-sm">👋</span> {heroConfig.welcomeTag || DEFAULT_HERO_CONFIG.welcomeTag}
          </div>

          {/* Main Display Typography */}
          <div className="space-y-1">
            <h1 className="text-4xl md:text-5xl lg:text-7xl font-pixel font-black text-white tracking-tighter leading-none drop-shadow-[0_4px_0_#121526]">
              {heroConfig.firstName || DEFAULT_HERO_CONFIG.firstName}
            </h1>
            <h1 className="text-4xl md:text-5xl lg:text-7xl font-pixel font-black text-[#00f0ff] tracking-tighter leading-none drop-shadow-[0_4px_0_rgba(0,240,255,0.2)]">
              {heroConfig.lastName || DEFAULT_HERO_CONFIG.lastName}
            </h1>
          </div>

          {/* Subtitle / Role Tag */}
          <div className="flex flex-wrap items-center gap-4">
            <h2 className="text-lg md:text-xl font-pixel font-bold text-[#b026ff] tracking-tight flex items-center gap-2">
              <Flame size={18} className="text-[#ff4e00] animate-bounce" />
              {heroConfig.roleTitle || DEFAULT_HERO_CONFIG.roleTitle}
            </h2>
            
            {/* Auto countdown indicator */}
            <button 
              onClick={triggerSkillsNow}
              className="px-3 py-1 bg-[#05070f] border border-white/20 hover:border-[#ffee00] text-slate-300 hover:text-[#ffee00] font-pixel text-[9px] rounded flex items-center gap-2 transition-all cursor-pointer shadow-lg"
            >
              <span className="w-2 h-2 rounded-full bg-[#ffee00] animate-ping" />
              SKILL MATRIX BOOTING IN {countdown}s (GO NOW)
            </button>
          </div>

          {/* Narrative Craft Description */}
          <p className="text-slate-200 font-vt text-lg md:text-xl leading-relaxed max-w-2xl bg-[#0b0d19]/85 p-5 border-l-4 border-[#00f0ff] rounded-r shadow-2xl backdrop-blur-sm">
            {heroConfig.description || DEFAULT_HERO_CONFIG.description}
          </p>

          {/* Integrated Interactive Software Badges & Micro Terminal */}
          <div className="flex flex-wrap items-center gap-4 mt-1 bg-[#121526]/75 p-3 rounded-lg border border-slate-800/80 backdrop-blur-sm self-start">
            <div className="flex gap-2">
              {(heroConfig.softwareBadges || DEFAULT_HERO_CONFIG.softwareBadges).map((badge, idx) => {
                const colors = [
                  "bg-[#00c8ff]/20 border-[#00c8ff] text-[#00c8ff]",
                  "bg-[#ff7b00]/20 border-[#ff7b00] text-[#ff7b00]",
                  "bg-[#b026ff]/20 border-[#b026ff] text-[#b026ff]",
                  "bg-[#ff2200]/20 border-[#ff2200] text-[#ff2200]"
                ];
                const cls = colors[idx % colors.length];
                return (
                  <span key={idx} className={`px-2 py-0.5 border font-pixel text-[9px] rounded shadow-sm ${cls}`}>
                    {badge}
                  </span>
                );
              })}
            </div>

            <div className="h-4 w-px bg-slate-800" />

            <div className="flex items-center gap-2 text-[10px] text-emerald-400 font-mono">
              <Terminal size={12} className="text-[#00f0ff] animate-pulse" />
              <span>
                SYS_PROMPT: <span className="text-yellow-400 font-pixel animate-pulse">{typedRole}</span>
              </span>
            </div>
          </div>

          {/* Interactive Hero Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 mt-2">
            <button
              onClick={() => {
                playBeep(660, "square", 0.08);
                onViewWork();
              }}
              className="px-6 py-3 bg-[#00f0ff] text-[#0b0d19] font-pixel text-xs font-black uppercase tracking-wider shadow-[4px_4px_0px_#ffee00] active:translate-x-1 active:translate-y-1 active:shadow-none transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              VIEW MY WORK <ArrowRight size={14} />
            </button>
            
            <button
              onClick={() => {
                playBeep(520, "sine", 0.1);
                alert("DOWNLOADING CREDENTIALS DATA SHEET (CV.ROM) // COMPLETED!");
              }}
              className="px-6 py-3 bg-transparent border-2 border-[#b026ff] text-white font-pixel text-xs font-bold uppercase tracking-wider hover:bg-[#b026ff]/10 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              DOWNLOAD CV <Download size={14} className="text-[#b026ff]" />
            </button>
          </div>

          {/* Blinking Scroll Down Pointer & Audio Controls */}
          <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-slate-500 font-pixel text-[10px] tracking-widest uppercase cursor-pointer group" onClick={onViewWork}>
              <span className="text-[#ff4e00] group-hover:animate-ping">SCROLL DOWN</span>
              <ChevronDown size={14} className="text-[#00f0ff] animate-bounce" />
            </div>

            <button
              onClick={() => {
                const nextMute = !isMuted;
                setIsMuted(nextMute);
                playBeep(nextMute ? 380 : 580, "sine", 0.08);
                if (videoRef.current) {
                  videoRef.current.muted = nextMute;
                  if (!nextMute) {
                    videoRef.current.play().catch(() => {});
                  }
                }
              }}
              className={`px-3 py-1.5 border-2 rounded-lg flex items-center gap-2 font-pixel text-[9px] tracking-widest uppercase transition-all duration-200 cursor-pointer ${
                !isMuted
                  ? "bg-[#00f0ff]/10 border-[#00f0ff] text-[#00f0ff] shadow-[0_0_15px_rgba(0,240,255,0.25)] animate-pulse"
                  : "bg-transparent border-slate-700 text-slate-400 hover:border-[#b026ff] hover:text-[#b026ff]"
              }`}
            >
              {!isMuted ? <Volume2 size={12} className="animate-bounce" /> : <VolumeX size={12} />}
              {!isMuted ? "SOUND: ON" : "SOUND: MUTED"}
            </button>
          </div>

        </div>

        {/* Hero Bottom Stats Bar */}
        <div className="w-full mt-6 bg-[#121526]/80 border-2 border-[#00f0ff] p-4 shadow-[4px_4px_0px_#b026ff]">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center divide-y md:divide-y-0 md:divide-x divide-slate-800">
            <div className="flex flex-col items-center justify-center p-2">
              <Trophy size={20} className="text-[#ffee00] mb-1 animate-pulse" />
              <span className="text-lg md:text-xl font-pixel font-bold text-white tracking-tight">{dynamicStats[0].value}</span>
              <span className="text-[9px] font-pixel text-slate-400 uppercase mt-1">{dynamicStats[0].label}</span>
            </div>
            <div className="flex flex-col items-center justify-center p-2 pt-4 md:pt-2">
              <Briefcase size={20} className="text-[#00f0ff] mb-1" />
              <span className="text-lg md:text-xl font-pixel font-bold text-white tracking-tight">{dynamicStats[1].value}</span>
              <span className="text-[9px] font-pixel text-slate-400 uppercase mt-1">{dynamicStats[1].label}</span>
            </div>
            <div className="flex flex-col items-center justify-center p-2 pt-4 md:pt-2">
              <Heart size={20} className="text-[#ff4e00] mb-1" />
              <span className="text-lg md:text-xl font-pixel font-bold text-white tracking-tight">{dynamicStats[2].value}</span>
              <span className="text-[9px] font-pixel text-slate-400 uppercase mt-1">{dynamicStats[2].label}</span>
            </div>
            <div className="flex flex-col items-center justify-center p-2 pt-4 md:pt-2">
              <Star size={20} className="text-emerald-400 mb-1" />
              <span className="text-lg md:text-xl font-pixel font-bold text-white tracking-tight">{dynamicStats[3].value}</span>
              <span className="text-[9px] font-pixel text-slate-400 uppercase mt-1">{dynamicStats[3].label}</span>
            </div>
          </div>
        </div>

      </div>

      {/* VIEW 2: Immersive 6-Second Skills Matrix Prompt Overlay */}
      <div className={`flex-1 flex flex-col justify-between transition-all duration-700 ease-in-out ${
        showSkills ? "opacity-100 scale-100 z-20" : "opacity-0 scale-105 pointer-events-none translate-y-[-24px] absolute inset-0 z-0"
      }`}>

        {/* 🌫️ Top Blurry White Glass Banner */}
        <div className="w-full bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4 md:p-5 flex flex-col md:flex-row justify-between items-center gap-4 shadow-[0_8px_32px_rgba(255,255,255,0.08)]">
          <div className="flex items-center gap-3">
            <div className="w-3.5 h-3.5 rounded-full bg-[#ff0055] animate-ping shrink-0" />
            <div className="text-left">
              <div className="text-xs font-pixel text-white/90 tracking-wide uppercase">
                CONSOLE: {heroConfig.firstName || "MSAKA"}_SKILLS_ENGAGED
              </div>
              <div className="text-[9px] font-mono text-white/60 tracking-wider">
                CORE PIPELINE ACTIVE // REFRESH_RATE: 60FPS // GRID: ENABLED
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="px-2.5 py-1 bg-white/20 border border-white/30 text-white font-pixel text-[9px] tracking-widest uppercase rounded">
              MATRIX: ACTIVE
            </span>
            <button
              onClick={() => {
                playBeep(440, "sine", 0.1);
                setShowSkills(false);
                setCountdown(6);
              }}
              className="px-3 py-1 bg-[#ff0055] hover:bg-[#ff0055]/80 text-white font-pixel text-[9px] tracking-wider uppercase rounded cursor-pointer transition-all active:scale-95 shadow-[0_2px_10px_rgba(255,0,85,0.3)]"
            >
              ← RESET BIO
            </button>
          </div>
        </div>

        {/* 🌌 Center: Grid of Dynamic Cool Color Pixel Skill Cards */}
        <div className="flex-1 my-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 py-8 items-center justify-center">
          {dynamicSkills.map((skill) => {
            const IconComponent = getSkillIcon(skill.id);
            const pixelGrid = getSkillPixelArt(skill.id);
            const isHovered = activeSkillId === skill.id;

            return (
              <div
                key={skill.id}
                onMouseEnter={() => {
                  setActiveSkillId(skill.id);
                  playBeep(440 + skill.id * 80, "sine", 0.04);
                }}
                onMouseLeave={() => setActiveSkillId(null)}
                className="relative bg-[#0b0d19]/90 border-2 rounded-[24px] p-5 cursor-pointer select-none transition-all duration-300 h-[280px] flex flex-col justify-between overflow-hidden group shadow-2xl animate-fade-in"
                style={{
                  borderColor: isHovered ? skill.color : "rgba(255, 255, 255, 0.1)",
                  boxShadow: isHovered ? `0 0 25px ${skill.color}40, inset 0 0 12px ${skill.color}20` : "none"
                }}
              >
                {/* Visual scanlines inside the card */}
                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/5 to-transparent bg-[size:100%_4px] opacity-15 pointer-events-none" />

                {/* Card Top: Title, Subtitle */}
                <div>
                  <div className="flex justify-between items-start mb-2">
                    <span 
                      className="px-2 py-0.5 font-pixel text-[8px] tracking-widest uppercase rounded max-w-[80%]"
                      style={{ backgroundColor: `${skill.color}20`, color: skill.color, border: `1px solid ${skill.color}50` }}
                    >
                      {skill.subtitle}
                    </span>
                    <IconComponent className="transition-transform duration-300 group-hover:scale-125 shrink-0" style={{ color: skill.color }} size={20} />
                  </div>
                  <h3 className="text-sm font-pixel font-black text-white tracking-tight leading-tight group-hover:text-white/100">
                    {skill.title}
                  </h3>
                </div>

                {/* Card Middle: Retro Custom Pixel Art Grid */}
                <div className="my-2 flex justify-center items-center h-16 relative">
                  <div className="grid grid-cols-8 gap-0.5 p-1.5 bg-[#030408] border border-white/10 rounded-md">
                    {pixelGrid.map((row, rIdx) => 
                      row.map((cell, cIdx) => (
                        <div 
                          key={`${rIdx}-${cIdx}`}
                          className="w-1.5 h-1.5 transition-all duration-300"
                          style={{
                            backgroundColor: cell === 1 ? (isHovered ? skill.color : "rgba(255, 255, 255, 0.6)") : "transparent"
                          }}
                        />
                      ))
                    )}
                  </div>

                  {/* Absolute subtle ambient particle rings */}
                  <div 
                    className="absolute w-20 h-20 border border-dashed rounded-full animate-spin opacity-20 pointer-events-none"
                    style={{ 
                      borderColor: skill.color,
                      animationDuration: skill.id % 2 === 0 ? "8s" : "12s",
                      animationDirection: skill.id % 2 === 0 ? "reverse" : "normal"
                    }}
                  />
                </div>

                {/* Card Bottom: Skill Narrative Text */}
                <p className="text-[11px] font-mono leading-relaxed text-slate-300 text-left line-clamp-3">
                  {skill.desc}
                </p>

                {/* Bottom colored bar */}
                <div 
                  className="absolute bottom-0 left-0 h-1 transition-all duration-300" 
                  style={{ 
                    backgroundColor: skill.color,
                    width: isHovered ? "100%" : "20%"
                  }}
                />
              </div>
            );
          })}
        </div>

        {/* 🌫️ Bottom Blurry White Glass Banner */}
        <div className="w-full bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4 flex flex-col sm:flex-row justify-between items-center gap-4 shadow-[0_-8px_32px_rgba(255,255,255,0.08)]">
          <div className="flex items-center gap-3">
            <Terminal size={14} className="text-[#00f0ff] animate-pulse shrink-0" />
            <div className="text-left font-mono text-[10px] text-white/90">
              <span className="text-[#ffee00] font-pixel">[SYS_STATUS]</span> DYNAMIC PORTFOLIO CHANNELS CONNECTED // AUTOLOOP ACTIVE // REALTIME AUTH
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            {/* Audio Muted controls inside prompt too */}
            <button
              onClick={() => {
                const nextMute = !isMuted;
                setIsMuted(nextMute);
                playBeep(nextMute ? 380 : 580, "sine", 0.08);
                if (videoRef.current) {
                  videoRef.current.muted = nextMute;
                }
              }}
              className={`px-3 py-1 border rounded-lg flex items-center gap-1.5 font-pixel text-[8px] tracking-widest uppercase transition-all duration-200 cursor-pointer ${
                !isMuted
                  ? "bg-[#00f0ff]/10 border-[#00f0ff] text-[#00f0ff]"
                  : "bg-transparent border-white/20 text-white/60 hover:border-white"
              }`}
            >
              {!isMuted ? <Volume2 size={10} /> : <VolumeX size={10} />}
              {!isMuted ? "MUTE" : "UNMUTE"}
            </button>

            <button
              onClick={onViewWork}
              className="px-4 py-2 bg-white text-[#05070f] font-pixel text-[10px] font-black uppercase tracking-wider rounded shadow-[0_4px_12px_rgba(255,255,255,0.2)] hover:bg-[#ffee00] hover:shadow-[0_4px_12px_rgba(255,238,0,0.3)] transition-all active:scale-95 cursor-pointer"
            >
              PROCEED TO PORTFOLIO
            </button>
          </div>
        </div>

      </div>

      {/* 🛡️ FLOATING SYS ADMIN GATEWAY CONTROLLER - Active when ?admin=true parameter is detected in the URL */}
      {isAdminMode && (
        <div className="fixed bottom-4 right-4 z-50 flex items-center gap-2 select-none">
          {currentUser ? (
            <button
              onClick={() => {
                playBeep(520, "sine", 0.1);
                setShowEditModal(true);
              }}
              className="px-3.5 py-2 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-pixel text-[9px] font-black tracking-widest uppercase rounded-lg shadow-[0_4px_15px_rgba(16,185,129,0.35)] flex items-center gap-2 border-2 border-emerald-300 transition-all cursor-pointer active:scale-95"
            >
              <Unlock size={12} className="animate-pulse" />
              ADMIN CABINET
            </button>
          ) : (
            <button
              onClick={() => {
                playBeep(740, "triangle", 0.08);
                setShowLoginModal(true);
              }}
              className="px-3.5 py-2 bg-red-500 hover:bg-red-600 text-white font-pixel text-[9px] font-black tracking-widest uppercase rounded-lg shadow-[0_4px_15px_rgba(239,68,68,0.35)] flex items-center gap-2 border-2 border-red-300 transition-all cursor-pointer active:scale-95"
            >
              <Lock size={12} />
              LOGIN AS ADMIN
            </button>
          )}
        </div>
      )}

      {/* 🔐 CYBERPUNK ADMIN LOGIN MODAL */}
      {showLoginModal && (
        <div className="fixed inset-0 z-50 bg-[#05070f]/90 backdrop-blur-sm flex justify-center items-center p-4">
          <div className="w-full max-w-md bg-[#0b0d19] border-4 border-red-500 rounded-xl p-6 shadow-[0_0_30px_rgba(239,68,68,0.25)] relative">
            
            <button 
              onClick={() => {
                playBeep(320, "sine", 0.05);
                setShowLoginModal(false);
              }}
              className="absolute top-4 right-4 text-slate-400 hover:text-white cursor-pointer"
            >
              ✕
            </button>

            <div className="flex items-center gap-2.5 text-red-500 font-pixel text-xs mb-6 uppercase tracking-wider">
              <Lock size={14} />
              <span>SYS_AUTH // KERNEL ACCESSIBILITY GATEWAY</span>
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-4 font-mono">
              <div>
                <label className="block text-[10px] font-pixel uppercase text-slate-400 mb-1">ADMIN EMAIL</label>
                <input
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full px-3 py-2 bg-[#05070f] border-2 border-slate-700 rounded text-slate-200 text-xs focus:outline-none focus:border-red-500"
                  placeholder="admin@portfolio.com"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-pixel uppercase text-slate-400 mb-1">GATEWAY PASSWORD</label>
                <input
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full px-3 py-2 bg-[#05070f] border-2 border-slate-700 rounded text-slate-200 text-xs focus:outline-none focus:border-red-500"
                  placeholder="••••••••"
                  required
                />
              </div>

              {authError && (
                <div className="p-3 bg-red-500/10 border border-red-500/30 text-red-400 text-[10px] rounded flex gap-2 items-center">
                  <AlertTriangle size={14} className="shrink-0" />
                  <span>{authError}</span>
                </div>
              )}

              <div className="pt-2 flex flex-col gap-3">
                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full py-2.5 bg-red-500 hover:bg-red-600 disabled:bg-slate-800 text-white font-pixel text-[10px] font-bold uppercase tracking-wider rounded border-b-4 border-red-700 cursor-pointer active:scale-[0.98] transition-all"
                >
                  {authLoading ? "AUTHORIZING..." : isSignUp ? "CREATE NEW ADMIN ACCOUNT" : "ENGAGE GATEWAY"}
                </button>

                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={authLoading}
                  className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-800 text-white font-pixel text-[10px] font-bold uppercase tracking-wider rounded border-b-4 border-blue-800 cursor-pointer active:scale-[0.98] transition-all"
                >
                  {authLoading ? "AUTHORIZING..." : "SIGN IN WITH GOOGLE"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    playBeep(450, "sine", 0.05);
                    setIsSignUp(!isSignUp);
                    setAuthError("");
                  }}
                  className="text-center text-[9px] text-[#00f0ff] hover:underline uppercase tracking-wide cursor-pointer"
                >
                  {isSignUp ? "Already have an account? Log In" : "First time? Register new admin account"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 🎛️ SYS_CONFIG ADMINISTRATOR CABINET (REAL-TIME LIVE EDITOR) */}
      {showEditModal && currentUser && (
        <div className="fixed inset-0 z-50 bg-[#05070f]/95 overflow-y-auto p-4 md:p-8">
          <div className="max-w-4xl mx-auto bg-[#0b0d19] border-4 border-[#00f0ff] rounded-2xl p-6 md:p-8 shadow-[0_0_50px_rgba(0,240,255,0.2)]">
            
            {/* Header section with tabs */}
            <div className="flex flex-col gap-4 pb-6 border-b-2 border-slate-800/80">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="flex items-center gap-3">
                  <Unlock className="text-[#00f0ff]" size={20} />
                  <div className="text-left">
                    <h2 className="text-lg font-pixel font-black text-white uppercase tracking-wider">
                      SYS_CONFIG ADMINISTRATOR CABINET
                    </h2>
                  <p className="text-[10px] text-slate-400 uppercase font-mono">
                    Logged in as: <span className="text-emerald-400 font-bold">{currentUser.email}</span>
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handleLogout}
                  className="px-3 py-1.5 bg-transparent border-2 border-red-500 text-red-500 hover:bg-red-500/10 font-pixel text-[9px] rounded-lg flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <LogOut size={11} />
                  SIGN OUT
                </button>

                <button
                  onClick={() => {
                    playBeep(320, "sine", 0.05);
                    setShowEditModal(false);
                  }}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-pixel text-[9px] rounded-lg flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  ✕ CLOSE EDITOR
                </button>
              </div>
              </div>

              {/* Tab Switcher */}
              <div className="flex gap-2 border-b border-slate-700 pt-2">
                <button
                  onClick={() => setShowProjectsTab(false)}
                  className={`px-4 py-2 font-pixel text-[9px] uppercase tracking-wider transition-all ${
                    !showProjectsTab
                      ? "bg-[#00f0ff]/20 text-[#00f0ff] border-b-2 border-[#00f0ff]"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  Hero Config
                </button>
                <button
                  onClick={() => setShowProjectsTab(true)}
                  className={`px-4 py-2 font-pixel text-[9px] uppercase tracking-wider transition-all ${
                    showProjectsTab
                      ? "bg-[#00f0ff]/20 text-[#00f0ff] border-b-2 border-[#00f0ff]"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  Projects ({projects.length})
                </button>
              </div>
            </div>

            {/* HERO CONFIG TAB */}
            {!showProjectsTab && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 py-6 max-h-[60vh] overflow-y-auto px-1">
              
              {/* Left Column: Branding, narrative, video */}
              <div className="space-y-5 text-left">
                <h3 className="text-xs font-pixel text-[#ffee00] uppercase tracking-widest border-b border-slate-800 pb-1.5">
                  1. HERO HEADER & BRANDING
                </h3>

                <div>
                  <label className="block text-[10px] font-pixel text-slate-400 mb-1">WELCOME TAG</label>
                  <input
                    type="text"
                    value={editBuffer.welcomeTag}
                    onChange={(e) => updateBufferField("welcomeTag", e.target.value)}
                    className="w-full px-3 py-2 bg-[#05070f] border border-slate-800 rounded text-slate-200 text-xs focus:outline-none focus:border-[#00f0ff]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-pixel text-slate-400 mb-1">FIRST NAME</label>
                    <input
                      type="text"
                      value={editBuffer.firstName}
                      onChange={(e) => updateBufferField("firstName", e.target.value)}
                      className="w-full px-3 py-2 bg-[#05070f] border border-slate-800 rounded text-slate-200 text-xs focus:outline-none focus:border-[#00f0ff]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-pixel text-slate-400 mb-1">LAST NAME</label>
                    <input
                      type="text"
                      value={editBuffer.lastName}
                      onChange={(e) => updateBufferField("lastName", e.target.value)}
                      className="w-full px-3 py-2 bg-[#05070f] border border-slate-800 rounded text-slate-200 text-xs focus:outline-none focus:border-[#00f0ff]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-pixel text-slate-400 mb-1">ROLE SUBTITLE</label>
                  <input
                    type="text"
                    value={editBuffer.roleTitle}
                    onChange={(e) => updateBufferField("roleTitle", e.target.value)}
                    className="w-full px-3 py-2 bg-[#05070f] border border-slate-800 rounded text-slate-200 text-xs focus:outline-none focus:border-[#00f0ff]"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-pixel text-slate-400 mb-1">NARRATIVE DESCRIPTION</label>
                  <textarea
                    rows={4}
                    value={editBuffer.description}
                    onChange={(e) => updateBufferField("description", e.target.value)}
                    className="w-full px-3 py-2 bg-[#05070f] border border-slate-800 rounded text-slate-200 text-xs font-mono leading-relaxed focus:outline-none focus:border-[#00f0ff]"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-pixel text-slate-400 mb-1">HERO BACKING VIDEO URL</label>
                  <input
                    type="text"
                    value={editBuffer.videoUrl}
                    onChange={(e) => updateBufferField("videoUrl", e.target.value)}
                    className="w-full px-3 py-2 bg-[#05070f] border border-slate-800 rounded text-slate-300 text-[10px] font-mono focus:outline-none focus:border-[#00f0ff]"
                  />
                </div>

                {/* Software badges and Dynamic typed roles */}
                <div className="pt-2">
                  <h3 className="text-xs font-pixel text-[#ffee00] uppercase tracking-widest border-b border-slate-800 pb-1.5 mb-3">
                    2. TERMINAL & SOFTWARE INTEGRATIONS
                  </h3>

                  <div>
                    <label className="block text-[10px] font-pixel text-slate-400 mb-1">
                      SOFTWARE BADGES (COMMA-SEPARATED)
                    </label>
                    <input
                      type="text"
                      value={editBuffer.softwareBadges?.join(", ")}
                      onChange={(e) => {
                        const parsed = e.target.value.split(",").map(item => item.trim()).filter(Boolean);
                        updateBufferField("softwareBadges", parsed);
                      }}
                      className="w-full px-3 py-2 bg-[#05070f] border border-slate-800 rounded text-slate-200 text-xs focus:outline-none focus:border-[#00f0ff]"
                    />
                  </div>

                  <div className="mt-3">
                    <label className="block text-[10px] font-pixel text-slate-400 mb-1">
                      DYNAMIC TERMINAL TYPED ROLES (COMMA-SEPARATED)
                    </label>
                    <input
                      type="text"
                      value={editBuffer.roles?.join(", ")}
                      onChange={(e) => {
                        const parsed = e.target.value.split(",").map(item => item.trim()).filter(Boolean);
                        updateBufferField("roles", parsed);
                      }}
                      className="w-full px-3 py-2 bg-[#05070f] border border-slate-800 rounded text-slate-200 text-xs focus:outline-none focus:border-[#00f0ff]"
                    />
                  </div>
                </div>

              </div>

              {/* Right Column: Stats, Skill matrix */}
              <div className="space-y-6 text-left">
                
                {/* Stats list */}
                <div>
                  <h3 className="text-xs font-pixel text-[#ffee00] uppercase tracking-widest border-b border-slate-800 pb-1.5 mb-4">
                    3. RETRO STATS (4 ENTRIES)
                  </h3>

                  <div className="grid grid-cols-2 gap-4">
                    {editBuffer.stats?.map((stat, i) => (
                      <div key={i} className="p-3 bg-[#05070f] border border-slate-800 rounded-lg">
                        <label className="block text-[8px] font-pixel text-slate-500 uppercase mb-1">STAT {i + 1}</label>
                        <input
                          type="text"
                          value={stat.value}
                          onChange={(e) => updateBufferStat(i, 'value', e.target.value)}
                          className="w-full px-2 py-1 bg-[#0b0d19] border border-slate-700 rounded text-slate-100 text-xs mb-1.5 focus:border-[#00f0ff]"
                          placeholder="Value"
                        />
                        <input
                          type="text"
                          value={stat.label}
                          onChange={(e) => updateBufferStat(i, 'label', e.target.value)}
                          className="w-full px-2 py-1 bg-[#0b0d19] border border-slate-700 rounded text-slate-300 text-[10px] uppercase font-pixel focus:border-[#00f0ff]"
                          placeholder="Label"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Skill Matrix lists */}
                <div>
                  <h3 className="text-xs font-pixel text-[#ffee00] uppercase tracking-widest border-b border-slate-800 pb-1.5 mb-4">
                    4. SKILLS MATRIX DATA (4 MODULES)
                  </h3>

                  <div className="space-y-4">
                    {editBuffer.skills?.map((skill, i) => (
                      <div key={skill.id} className="p-4 bg-[#05070f] border border-slate-800 rounded-lg">
                        <div className="flex justify-between items-center mb-2">
                          <span className="font-pixel text-[9px]" style={{ color: skill.color }}>
                            MODULE {i + 1} CONFIGURATION
                          </span>
                          
                          <div className="flex items-center gap-1.5">
                            <label className="text-[8px] font-pixel text-slate-500">GLOW COLOR:</label>
                            <input
                              type="color"
                              value={skill.color}
                              onChange={(e) => updateBufferSkill(i, 'color', e.target.value)}
                              className="w-6 h-6 border-0 bg-transparent cursor-pointer rounded"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3 mb-2">
                          <div>
                            <label className="block text-[8px] font-pixel text-slate-500 mb-0.5">TITLE</label>
                            <input
                              type="text"
                              value={skill.title}
                              onChange={(e) => updateBufferSkill(i, 'title', e.target.value)}
                              className="w-full px-2 py-1 bg-[#0b0d19] border border-slate-700 rounded text-white text-xs"
                            />
                          </div>
                          <div>
                            <label className="block text-[8px] font-pixel text-slate-500 mb-0.5">SUBTITLE</label>
                            <input
                              type="text"
                              value={skill.subtitle}
                              onChange={(e) => updateBufferSkill(i, 'subtitle', e.target.value)}
                              className="w-full px-2 py-1 bg-[#0b0d19] border border-slate-700 rounded text-slate-200 text-xs"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-[8px] font-pixel text-slate-500 mb-0.5">DESCRIPTION</label>
                          <textarea
                            rows={2}
                            value={skill.desc}
                            onChange={(e) => updateBufferSkill(i, 'desc', e.target.value)}
                            className="w-full px-2 py-1 bg-[#0b0d19] border border-slate-700 rounded text-slate-300 text-[10px] leading-relaxed"
                          />
                        </div>

                      </div>
                    ))}
                  </div>
                </div>

              </div>

            </div>
            )}

            {/* PROJECTS TAB */}
            {showProjectsTab && (
            <div className="py-6 max-h-[60vh] overflow-y-auto px-1">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xs font-pixel text-[#ffee00] uppercase tracking-widest">
                  MANAGE PROJECTS DATABASE
                </h3>
                <button
                  onClick={handleAddNewProject}
                  className="px-3 py-1.5 bg-[#00f0ff] hover:bg-[#00f0ff]/80 text-[#05070f] font-pixel text-[9px] rounded-lg flex items-center gap-1.5 cursor-pointer active:scale-95"
                >
                  <Plus size={11} />
                  ADD NEW PROJECT
                </button>
              </div>

              {/* Project Editor Modal */}
              {editingProject && (
                <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
                  <div className="w-full max-w-2xl bg-[#0b0d19] border-4 border-[#00f0ff] rounded-lg p-6 max-h-[90vh] overflow-y-auto">
                    <div className="flex justify-between items-center mb-4">
                      <h4 className="font-pixel text-[#ffee00] text-xs uppercase">EDIT PROJECT #{editingProject.id}</h4>
                      <button
                        onClick={() => setEditingProject(null)}
                        className="text-slate-400 hover:text-white cursor-pointer"
                      >
                        ✕
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-left">
                      <div>
                        <label className="block text-[10px] font-pixel text-slate-400 mb-1">TITLE</label>
                        <input
                          type="text"
                          value={editingProject.title}
                          onChange={(e) => setEditingProject({ ...editingProject, title: e.target.value })}
                          className="w-full px-3 py-2 bg-[#05070f] border border-slate-700 rounded text-slate-200 text-xs focus:outline-none focus:border-[#00f0ff]"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-pixel text-slate-400 mb-1">CATEGORY</label>
                        <input
                          type="text"
                          value={editingProject.category}
                          onChange={(e) => setEditingProject({ ...editingProject, category: e.target.value })}
                          className="w-full px-3 py-2 bg-[#05070f] border border-slate-700 rounded text-slate-200 text-xs focus:outline-none focus:border-[#00f0ff]"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-pixel text-slate-400 mb-1">RELEASE YEAR</label>
                        <input
                          type="text"
                          value={editingProject.releaseYear}
                          onChange={(e) => setEditingProject({ ...editingProject, releaseYear: e.target.value })}
                          className="w-full px-3 py-2 bg-[#05070f] border border-slate-700 rounded text-slate-200 text-xs focus:outline-none focus:border-[#00f0ff]"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-pixel text-slate-400 mb-1">ROM SIZE</label>
                        <input
                          type="text"
                          value={editingProject.romSize}
                          onChange={(e) => setEditingProject({ ...editingProject, romSize: e.target.value })}
                          className="w-full px-3 py-2 bg-[#05070f] border border-slate-700 rounded text-slate-200 text-xs focus:outline-none focus:border-[#00f0ff]"
                        />
                      </div>

                      <div className="col-span-2">
                        <label className="block text-[10px] font-pixel text-slate-400 mb-1">DESCRIPTION</label>
                        <textarea
                          rows={2}
                          value={editingProject.description}
                          onChange={(e) => setEditingProject({ ...editingProject, description: e.target.value })}
                          className="w-full px-3 py-2 bg-[#05070f] border border-slate-700 rounded text-slate-200 text-xs focus:outline-none focus:border-[#00f0ff]"
                        />
                      </div>

                      <div className="col-span-2">
                        <label className="block text-[10px] font-pixel text-slate-400 mb-1">TECH STACK (COMMA-SEPARATED)</label>
                        <input
                          type="text"
                          value={editingProject.techStack.join(", ")}
                          onChange={(e) => setEditingProject({ ...editingProject, techStack: e.target.value.split(",").map(t => t.trim()) })}
                          className="w-full px-3 py-2 bg-[#05070f] border border-slate-700 rounded text-slate-200 text-xs focus:outline-none focus:border-[#00f0ff]"
                        />
                      </div>

                      <div className="col-span-2">
                        <label className="block text-[10px] font-pixel text-slate-400 mb-1">FEATURES (COMMA-SEPARATED)</label>
                        <input
                          type="text"
                          value={editingProject.features.join(", ")}
                          onChange={(e) => setEditingProject({ ...editingProject, features: e.target.value.split(",").map(f => f.trim()) })}
                          className="w-full px-3 py-2 bg-[#05070f] border border-slate-700 rounded text-slate-200 text-xs focus:outline-none focus:border-[#00f0ff]"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-pixel text-slate-400 mb-1">SCORE</label>
                        <input
                          type="number"
                          value={editingProject.score}
                          onChange={(e) => setEditingProject({ ...editingProject, score: parseInt(e.target.value) || 0 })}
                          className="w-full px-3 py-2 bg-[#05070f] border border-slate-700 rounded text-slate-200 text-xs focus:outline-none focus:border-[#00f0ff]"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-pixel text-slate-400 mb-1">COLOR</label>
                        <input
                          type="text"
                          value={editingProject.color}
                          onChange={(e) => setEditingProject({ ...editingProject, color: e.target.value })}
                          className="w-full px-3 py-2 bg-[#05070f] border border-slate-700 rounded text-slate-200 text-xs focus:outline-none focus:border-[#00f0ff]"
                        />
                      </div>

                      <div className="col-span-2">
                        <label className="block text-[10px] font-pixel text-slate-400 mb-1">IMAGE URL</label>
                        <input
                          type="text"
                          value={editingProject.imageUrl || ""}
                          onChange={(e) => setEditingProject({ ...editingProject, imageUrl: e.target.value })}
                          className="w-full px-3 py-2 bg-[#05070f] border border-slate-700 rounded text-slate-200 text-xs focus:outline-none focus:border-[#00f0ff]"
                        />
                      </div>

                      <div className="col-span-2">
                        <label className="block text-[10px] font-pixel text-slate-400 mb-1">EXTERNAL LINK</label>
                        <input
                          type="text"
                          value={editingProject.externalLink || ""}
                          onChange={(e) => setEditingProject({ ...editingProject, externalLink: e.target.value })}
                          className="w-full px-3 py-2 bg-[#05070f] border border-slate-700 rounded text-slate-200 text-xs focus:outline-none focus:border-[#00f0ff]"
                        />
                      </div>

                      <div className="col-span-2">
                        <div className="bg-[#05070f] border border-slate-800 rounded-xl p-4 space-y-4">
                          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                            <div>
                              <p className="text-[10px] font-pixel text-[#ffee00] uppercase tracking-widest mb-2">CONTENT BLOCKS</p>
                              <p className="text-[9px] text-slate-400 font-mono">Add text, list, image, or video blocks to structure the project page.</p>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              <button
                                type="button"
                                onClick={() => handleAddProjectBlock("text")}
                                className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 text-[8px] uppercase tracking-wider rounded"
                              >TEXT</button>
                              <button
                                type="button"
                                onClick={() => handleAddProjectBlock("list")}
                                className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 text-[8px] uppercase tracking-wider rounded"
                              >LIST</button>
                              <button
                                type="button"
                                onClick={() => handleAddProjectBlock("image")}
                                className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 text-[8px] uppercase tracking-wider rounded"
                              >IMAGE</button>
                              <button
                                type="button"
                                onClick={() => handleAddProjectBlock("video")}
                                className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 text-[8px] uppercase tracking-wider rounded"
                              >VIDEO</button>
                            </div>
                          </div>

                          <div className="space-y-4">
                            {(editingProject.contentBlocks || []).map((block, idx) => (
                              <div key={block.id} className="bg-[#0b0d19] border border-slate-700 rounded-xl p-3 space-y-3">
                                <div className="flex items-center justify-between gap-3">
                                  <div>
                                    <p className="text-[9px] font-pixel uppercase tracking-wider">BLOCK {idx + 1}</p>
                                    <p className="text-[8px] text-slate-500 uppercase">{block.type.toUpperCase()}</p>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveProjectBlock(block.id)}
                                    className="text-[9px] text-red-400 hover:text-red-200 uppercase tracking-wider"
                                  >REMOVE</button>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                  <div>
                                    <label className="block text-[9px] font-pixel text-slate-400 mb-1">TITLE</label>
                                    <input
                                      type="text"
                                      value={block.title || ""}
                                      onChange={(e) => handleUpdateProjectBlock(block.id, { title: e.target.value })}
                                      className="w-full px-3 py-2 bg-[#05070f] border border-slate-700 rounded text-slate-200 text-xs focus:outline-none focus:border-[#00f0ff]"
                                      placeholder="Optional block title"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[9px] font-pixel text-slate-400 mb-1">TYPE</label>
                                    <select
                                      value={block.type}
                                      onChange={(e) => {
                                        const type = e.target.value as Project["contentBlocks"][number]["type"];
                                        const nextBlock = {
                                          ...block,
                                          type,
                                          ...(type === "text" ? { text: (block as any).text || "" } : {}),
                                          ...(type === "list" ? { items: (block as any).items || [""] } : {}),
                                          ...(type === "image" ? { url: (block as any).url || "", caption: (block as any).caption || "" } : {}),
                                          ...(type === "video" ? { url: (block as any).url || "", caption: (block as any).caption || "" } : {})
                                        } as any;
                                        handleUpdateProjectBlock(block.id, nextBlock);
                                      }}
                                      className="w-full px-3 py-2 bg-[#05070f] border border-slate-700 rounded text-slate-200 text-xs focus:outline-none focus:border-[#00f0ff]"
                                    >
                                      <option value="text">Text</option>
                                      <option value="list">List</option>
                                      <option value="image">Image</option>
                                      <option value="video">Video</option>
                                    </select>
                                  </div>
                                </div>

                                {block.type === "text" && (
                                  <div>
                                    <label className="block text-[9px] font-pixel text-slate-400 mb-1">TEXT BODY</label>
                                    <textarea
                                      rows={4}
                                      value={(block as any).text || ""}
                                      onChange={(e) => handleUpdateProjectBlock(block.id, { text: e.target.value })}
                                      className="w-full px-3 py-2 bg-[#05070f] border border-slate-700 rounded text-slate-200 text-xs focus:outline-none focus:border-[#00f0ff]"
                                    />
                                  </div>
                                )}

                                {block.type === "list" && (
                                  <div>
                                    <label className="block text-[9px] font-pixel text-slate-400 mb-1">LIST ITEMS (comma separated)</label>
                                    <textarea
                                      rows={3}
                                      value={((block as any).items || []).join(", ")}
                                      onChange={(e) => handleUpdateProjectBlock(block.id, { items: e.target.value.split(",").map((item) => item.trim()) })}
                                      className="w-full px-3 py-2 bg-[#05070f] border border-slate-700 rounded text-slate-200 text-xs focus:outline-none focus:border-[#00f0ff]"
                                    />
                                  </div>
                                )}

                                {(block.type === "image" || block.type === "video") && (
                                  <>
                                    <div>
                                      <label className="block text-[9px] font-pixel text-slate-400 mb-1">MEDIA URL</label>
                                      <input
                                        type="text"
                                        value={(block as any).url || ""}
                                        onChange={(e) => handleUpdateProjectBlock(block.id, { url: e.target.value })}
                                        className="w-full px-3 py-2 bg-[#05070f] border border-slate-700 rounded text-slate-200 text-xs focus:outline-none focus:border-[#00f0ff]"
                                        placeholder="https://..."
                                      />
                                    </div>
                                    <div>
                                      <label className="block text-[9px] font-pixel text-slate-400 mb-1">CAPTION</label>
                                      <input
                                        type="text"
                                        value={(block as any).caption || ""}
                                        onChange={(e) => handleUpdateProjectBlock(block.id, { caption: e.target.value })}
                                        className="w-full px-3 py-2 bg-[#05070f] border border-slate-700 rounded text-slate-200 text-xs focus:outline-none focus:border-[#00f0ff]"
                                        placeholder="Optional caption"
                                      />
                                    </div>
                                  </>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-3 mt-6">
                      <button
                        onClick={handleSaveProject}
                        disabled={projectsLoading}
                        className="flex-1 px-4 py-2 bg-[#00f0ff] hover:bg-[#00f0ff]/80 disabled:bg-slate-800 text-[#05070f] font-pixel text-[10px] font-bold uppercase rounded cursor-pointer active:scale-95"
                      >
                        {projectsLoading ? "SAVING..." : "SAVE PROJECT"}
                      </button>
                      <button
                        onClick={() => setEditingProject(null)}
                        className="flex-1 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-pixel text-[10px] font-bold uppercase rounded cursor-pointer active:scale-95"
                      >
                        CANCEL
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Projects List */}
              <div className="space-y-2">
                {projects.map((proj) => (
                  <div
                    key={proj.id}
                    className="p-3 bg-[#05070f] border border-slate-700 rounded-lg flex justify-between items-center hover:border-slate-600"
                  >
                    <div className="flex-1">
                      <p className="font-pixel text-[10px] text-white">
                        #{proj.id} - {proj.title}
                      </p>
                      <p className="text-[9px] text-slate-400">{proj.category}</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setEditingProject(proj)}
                        className="px-2 py-1 bg-[#00f0ff]/20 hover:bg-[#00f0ff]/40 text-[#00f0ff] border border-[#00f0ff] font-pixel text-[8px] rounded cursor-pointer"
                      >
                        EDIT
                      </button>
                      <button
                        onClick={() => handleDeleteProject(proj.id)}
                        className="px-2 py-1 bg-red-500/20 hover:bg-red-500/40 text-red-400 border border-red-500 font-pixel text-[8px] rounded cursor-pointer"
                      >
                        DELETE
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            )}

            {/* Sync Save Controls */}
            <div className="pt-6 border-t-2 border-slate-800/80 flex flex-col sm:flex-row justify-between items-center gap-4">
              <div className="text-left font-mono text-[9px] text-slate-400">
                <span className="text-[#ffee00] font-pixel">▲ NOTICE:</span> UPDATES ARE DISTRIBUTED TO ALL CONNECTED FRONTENDS IN REAL-TIME.
              </div>

              <div className="flex gap-4 w-full sm:w-auto">
                {saveSuccess && (
                  <div className="flex items-center gap-1.5 text-emerald-400 font-pixel text-[10px] tracking-wide animate-pulse uppercase shrink-0">
                    <Check size={14} />
                    MATRIX CONFIG SYNCHRONIZED!
                  </div>
                )}

                <button
                  onClick={handleSaveConfig}
                  disabled={saveLoading}
                  className="w-full sm:w-auto px-6 py-3 bg-[#00f0ff] hover:bg-[#00f0ff]/80 disabled:bg-slate-800 text-[#05070f] font-pixel text-[10px] font-black uppercase tracking-wider rounded-lg shadow-[0_4px_15px_rgba(0,240,255,0.3)] flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95"
                >
                  <Save size={13} />
                  {saveLoading ? "SYNCHRONIZING..." : "SYNCHRONIZE MATRIX [SAVE]"}
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

    </section>
  );
}
