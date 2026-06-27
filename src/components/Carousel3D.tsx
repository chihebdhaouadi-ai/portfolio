import { Project } from "../types";
import { Award, Gamepad2, ArrowBigDown, ExternalLink } from "lucide-react";
import { motion } from "motion/react";

interface Carousel3DProps {
  projects: Project[];
  activeIndex: number;
  scrollValue: number; // smooth continuous scroll value
  onSelectProject: (index: number) => void;
  onExpandProject?: (project: Project) => void;
}

export default function Carousel3D({
  projects,
  activeIndex,
  scrollValue,
  onSelectProject,
  onExpandProject,
}: Carousel3DProps) {
  const totalProjects = projects.length;

  return (
    <div
      id="3d-carousel-container"
      className="relative w-full h-[500px] flex items-center justify-center select-none overflow-visible z-10"
      style={{
        perspective: "1200px",
        perspectiveOrigin: "50% 50%",
      }}
    >
      {/* Visual Depth Indicators / Retro Floor Grid Reflection */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-[480px] h-[40px] bg-cyan-500/10 rounded-full blur-xl pointer-events-none z-0" />

      {/* 3D Stationary Curved Container */}
      <div
        className="w-[550px] h-[310px] relative"
        style={{
          transformStyle: "preserve-3d",
        }}
      >
        {projects.map((proj, idx) => {
          const isActive = idx === activeIndex;

          // Calculate wrapped offset relative to activeIndex for continuous circular flow
          let offset = idx - activeIndex;
          while (offset > totalProjects / 2) offset -= totalProjects;
          while (offset < -totalProjects / 2) offset += totalProjects;

          const absOffset = Math.abs(offset);

          // Scale and opacity - non-selected cards are beautifully visible (min 0.45 opacity)
          const opacity = isActive ? 1.0 : Math.max(0.45, 0.9 - absOffset * 0.35);
          const scale = isActive ? 1.04 : 0.82;

          // 3D curved screen display positions (like a high-end curved theater screen)
          const translateX = offset * 360; // horizontal spacing between cards
          const translateZ = -absOffset * 120; // curving backwards in depth
          const rotateY = offset * -15; // angled inward towards the center camera

          return (
            <div
              key={proj.id}
              onClick={() => {
                if (isActive && onExpandProject) {
                  onExpandProject(proj);
                } else {
                  onSelectProject(idx);
                }
              }}
              className="absolute left-1/2 top-1/2 w-[540px] h-[300px] -ml-[270px] -mt-[150px] cursor-pointer select-none flex flex-col justify-between overflow-visible transition-all duration-300 ease-out"
              style={{
                transformStyle: "preserve-3d",
                transform: `translate3d(${translateX}px, 0, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                opacity: opacity,
                filter: isActive ? "none" : `blur(${absOffset * 0.6}px) brightness(${1 - absOffset * 0.15})`,
                backfaceVisibility: "visible",
              }}
            >
              {/* Inner container uses Framer Motion's layoutId for gorgeous Hero expanding animations */}
              <motion.div
                layoutId={`card-container-${proj.id}`}
                className={`w-full h-full bg-[#0b0d19] border-4 rounded-[32px] p-5 flex flex-col justify-between overflow-visible group ${
                  isActive ? "pulse-cyber" : "hover:border-slate-500"
                }`}
                style={{
                  borderColor: isActive ? proj.color : "#1e293b",
                  boxShadow: isActive
                    ? `0 0 35px ${proj.glowColor}`
                    : "0 6px 20px rgba(0,0,0,0.4)",
                }}
              >
                {/* Floating Message & Cool Blinking Arrow above active card */}
                {isActive && (
                  <div 
                    className="absolute -top-[52px] left-1/2 -translate-x-1/2 w-[240px] bg-[#0b0d19] border-2 border-yellow-400 p-1.5 shadow-[2px_2px_0px_#ff4e00] text-center font-pixel text-[8px] text-yellow-300 tracking-wider flex flex-col items-center gap-0.5 animate-bounce z-50 pointer-events-none rounded"
                    style={{ transform: "translateZ(30px)" }}
                  >
                    <span className="flex items-center gap-1">
                      🕹️ CLICK HERE FOR MORE DETAILS
                    </span>
                    <ArrowBigDown size={12} className="text-yellow-400 fill-yellow-400 animate-pulse" />
                  </div>
                )}

                {/* Card Header Screen Badge */}
                <div className="flex justify-between items-center border-b-2 border-slate-900 pb-1.5 mb-3 text-[9px] font-pixel text-slate-500">
                  <span>SLOT_0{proj.id}</span>
                  <span
                    className="flex items-center gap-0.5"
                    style={{ color: isActive ? proj.color : "#475569" }}
                  >
                    <Gamepad2 size={8} />
                    {isActive ? "ACTIVE" : "STBY"}
                  </span>
                </div>

                {/* Horizontal Layout containing Photo left & description/skills right */}
                <div className="flex-1 flex gap-4 min-h-0 overflow-hidden mb-2">
                  
                  {/* Left: Landscape Project Photo */}
                  <div className="w-[45%] relative bg-[#030408] border border-slate-900 rounded-[22px] overflow-hidden flex flex-col justify-center items-center h-full">
                    {/* Visual scanlines & overlay */}
                    <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/5 to-transparent bg-[size:100%_4px] opacity-20 pointer-events-none z-10" />
                    <div className="absolute inset-0 bg-[#00f0ff]/5 pointer-events-none z-10" />

                    {proj.imageUrl ? (
                      <img
                        src={proj.imageUrl}
                        alt={proj.title}
                        referrerPolicy="no-referrer"
                        className={`w-full h-full object-cover transition-all duration-300 ${
                          isActive ? "scale-105 opacity-90 brightness-110" : "opacity-80 grayscale-0 brightness-95"
                        }`}
                      />
                    ) : (
                      <div className="w-full h-full bg-slate-950 flex items-center justify-center text-slate-600 font-mono text-[10px]">
                        NO_DATA_MOCK.ROM
                      </div>
                    )}

                    {/* Visual indicator for inactive cards */}
                    {!isActive && (
                      <div className="absolute inset-0 bg-slate-950/30 flex flex-col items-center justify-center text-white">
                        <span className="text-[8px] font-pixel uppercase tracking-widest bg-slate-950/80 px-1.5 py-0.5 rounded border border-slate-800">
                          SEC_0{proj.id}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Right: Project description and skills */}
                  <div className="w-[55%] flex flex-col justify-between text-left h-full pr-1">
                    <div>
                      <h4
                        className="text-sm font-pixel uppercase tracking-tight truncate mb-0.5 group-hover:translate-x-1 transition-all"
                        style={{
                          color: isActive ? proj.color : "#94a3b8",
                          textShadow: isActive ? `0 0 6px ${proj.glowColor}` : "none",
                        }}
                      >
                        {proj.title}
                      </h4>
                      <p className="text-[7px] font-pixel text-slate-500 uppercase tracking-widest mb-2">
                        {proj.category}
                      </p>

                      {/* Short Description */}
                      <p className="text-[10px] font-mono text-slate-300 leading-relaxed line-clamp-3 mb-2 font-medium">
                        {proj.description}
                      </p>
                    </div>

                    {/* Skills/Tech Stack list */}
                    <div className="space-y-1">
                      <span className="text-[7px] font-pixel text-slate-500 uppercase tracking-wider block">
                        SKILLS USED:
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {proj.techStack.slice(0, 3).map((tech) => (
                          <span 
                            key={tech} 
                            className="text-[8px] font-mono bg-slate-900 border border-slate-800 text-slate-300 px-1.5 py-0.5 rounded font-semibold"
                          >
                            {tech}
                          </span>
                        ))}
                        {proj.techStack.length > 3 && (
                          <span className="text-[8px] font-mono bg-slate-950 border border-slate-900 text-slate-500 px-1.5 py-0.5 rounded">
                            +{proj.techStack.length - 3}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* External link preview line */}
                    {proj.externalLink && (
                      <div className="mt-1.5 pt-1.5 border-t border-slate-900 flex items-center justify-between">
                        <span className="text-[7px] font-pixel text-slate-500">LINK:</span>
                        <span className="text-[8px] font-pixel text-cyan-400 hover:text-cyan-300 flex items-center gap-1">
                          EXTERNAL LINK <ExternalLink size={8} />
                        </span>
                      </div>
                    )}
                  </div>

                </div>

                {/* Card Footer Score Badge */}
                <div className="mt-1.5 pt-1.5 border-t border-slate-900 flex justify-between items-center text-[8px] font-pixel text-slate-500">
                  <span className="flex items-center gap-0.5">
                    <Award size={8} />
                    SCORE:
                  </span>
                  <span className={isActive ? "text-yellow-400 font-bold font-pixel" : "text-slate-600"}>
                    {proj.score.toLocaleString()}
                  </span>
                </div>
              </motion.div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
