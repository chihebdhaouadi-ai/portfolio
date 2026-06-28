import { Project } from "../types";
import { motion } from "motion/react";
import { X, ExternalLink, ShieldAlert, Cpu, Terminal, Sparkles, Database, Layers, Flame } from "lucide-react";

interface ProjectDetailsPageProps {
  project: Project;
  onClose: () => void;
}

export default function ProjectDetailsPage({ project, onClose }: ProjectDetailsPageProps) {
  // Synthesise specific metrics and dummy table data based on project attributes
  const specDetails = [
    { label: "ENGINE SECTOR", value: `SEC_0${project.id}` },
    { label: "ROM CACHE SIZE", value: project.romSize },
    { label: "RELEASE YEAR", value: project.releaseYear },
    { label: "LATENCY DELAY", value: "1.2 ms" },
    { label: "GLOW COLOR METRIC", value: project.color },
    { label: "COMPUTE EFFICIENCY", value: "O(N log N)" },
  ];

  const additionalSpecs = [
    { module: "Core Parser", status: "STABLE", memory: "12 KB" },
    { module: "Visual Matrix", status: "ACTIVE", memory: "128 KB" },
    { module: "Synth Buffer", status: "SYNCHRONIZED", memory: "64 KB" },
  ];

  const renderContentBlock = (
    block: Project["contentBlocks"][number],
    index: number
  ) => {
    switch (block.type) {
      case "text":
        return (
          <div key={block.id} className="space-y-3">
            {block.title && (
              <h3 className="text-sm font-pixel text-white uppercase tracking-wide">
                {block.title}
              </h3>
            )}
            <p className="text-xs text-slate-300 leading-relaxed font-mono">
              {block.text}
            </p>
          </div>
        );
      case "list":
        return (
          <div key={block.id} className="space-y-3">
            {block.title && (
              <h3 className="text-sm font-pixel text-white uppercase tracking-wide">
                {block.title}
              </h3>
            )}
            <ul className="list-disc list-inside space-y-2 text-xs text-slate-300 font-mono">
              {block.items.map((item, idx) => (
                <li key={`${block.id}-item-${idx}`}>{item}</li>
              ))}
            </ul>
          </div>
        );
      case "image":
        return (
          <div key={block.id} className="space-y-3">
            {block.title && (
              <h3 className="text-sm font-pixel text-white uppercase tracking-wide">
                {block.title}
              </h3>
            )}
            {block.url ? (
              <div className="rounded-3xl overflow-hidden border border-slate-800 bg-slate-950">
                <img
                  src={block.url}
                  alt={block.caption || block.title || project.title}
                  className="w-full h-auto object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
            ) : (
              <div className="rounded-3xl border border-dashed border-slate-700 bg-slate-950 py-10 text-center text-slate-500 text-[10px]">
                IMAGE URL NOT PROVIDED
              </div>
            )}
            {block.caption && (
              <p className="text-[10px] text-slate-400 uppercase tracking-wider font-pixel">
                {block.caption}
              </p>
            )}
          </div>
        );
      case "video":
        return (
          <div key={block.id} className="space-y-3">
            {block.title && (
              <h3 className="text-sm font-pixel text-white uppercase tracking-wide">
                {block.title}
              </h3>
            )}
            {block.url ? (
              <div className="rounded-3xl border border-slate-800 bg-slate-950 overflow-hidden">
                <video
                  controls
                  src={block.url}
                  className="w-full h-auto min-h-[220px] bg-black"
                />
              </div>
            ) : (
              <div className="rounded-3xl border border-dashed border-slate-700 bg-slate-950 py-10 text-center text-slate-500 text-[10px]">
                VIDEO URL NOT PROVIDED
              </div>
            )}
            {block.caption && (
              <p className="text-[10px] text-slate-400 uppercase tracking-wider font-pixel">
                {block.caption}
              </p>
            )}
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <motion.div
      layoutId={`card-container-${project.id}`}
      className="fixed inset-0 z-50 overflow-y-auto bg-[#05070e] text-slate-100 flex flex-col font-mono"
      initial={{ borderRadius: "16px" }}
      animate={{ borderRadius: "0px" }}
      exit={{ borderRadius: "16px" }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
    >
      {/* Immersive CRT Overlay and Grid */}
      <div className="absolute inset-0 pixel-grid z-0 opacity-40 pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/[0.01] to-transparent bg-[size:100%_4px] opacity-30 pointer-events-none z-10" />

      {/* Main Container */}
      <div className="relative z-10 w-full max-w-6xl mx-auto px-4 py-8 md:px-8 flex-1 flex flex-col gap-6 select-none">
        
        {/* Top Sticky/Floating Navigation Bar with Close Button */}
        <div className="flex items-center justify-between border-b-2 border-slate-800 pb-4">
          <div className="flex items-center gap-4">
            {/* Close Button "X" */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                onClose();
              }}
              className="p-2.5 bg-slate-900 hover:bg-[#ff4e00] text-slate-400 hover:text-[#0b0d19] border-2 border-slate-800 hover:border-slate-300 rounded-lg transition-all active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer shadow-[2px_2px_0px_rgba(0,0,0,0.5)] font-pixel text-[10px]"
            >
              <X size={14} className="stroke-[3]" />
              <span>[ ESC ] CLOSE</span>
            </button>

            <div className="hidden sm:flex items-center gap-2 text-[10px] text-slate-500 font-pixel">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
              <span>SECURE DATA TRANSFER MODULE_0{project.id}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[10px] font-pixel text-yellow-400 bg-yellow-400/10 border border-yellow-400/30 px-2 py-1 rounded">
              ROM RECORD FILE
            </span>
          </div>
        </div>

        {/* Content Header Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start mt-2">
          
          {/* Left Column: Cover and Gallery */}
          <div className="md:col-span-7 space-y-4">
            
            {/* Main Cover Image */}
            <div 
              className="relative aspect-video bg-slate-950 border-4 rounded-2xl overflow-hidden shadow-2xl flex items-center justify-center"
              style={{ borderColor: project.color }}
            >
              {project.imageUrl ? (
                <img
                  src={project.imageUrl}
                  alt={project.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover opacity-90"
                />
              ) : (
                <div className="text-slate-600">NO_DATA_MOCK.ROM</div>
              )}
              
              {/* Visual Laser Accent Overlay */}
              <div 
                className="absolute inset-0 pointer-events-none" 
                style={{
                  background: `linear-gradient(to bottom, transparent 40%, ${project.glowColor} 50%, transparent 60%)`,
                  opacity: 0.15
                }} 
              />
              
              {/* Overlay Badge */}
              <div className="absolute bottom-4 left-4 bg-slate-950/90 border-2 border-slate-800 text-white px-3 py-1.5 rounded-lg text-[9px] font-pixel tracking-wider flex items-center gap-1.5">
                <Layers size={10} style={{ color: project.color }} />
                <span>ACTIVE DISPLAY RENDER</span>
              </div>
            </div>

            {/* Simulated Technical Screenshots Gallery (Framer Bento look) */}
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-[#0b0d19] border border-slate-800 p-2 rounded-xl text-center flex flex-col justify-center items-center h-24">
                <Terminal size={16} className="text-slate-500 mb-1" />
                <span className="text-[7px] font-pixel text-slate-400">INPUT LOG</span>
                <span className="text-[8px] text-slate-500 mt-1 font-mono">0x77FF00A</span>
              </div>
              <div className="bg-[#0b0d19] border border-slate-800 p-2 rounded-xl text-center flex flex-col justify-center items-center h-24">
                <Cpu size={16} className="text-slate-500 mb-1" />
                <span className="text-[7px] font-pixel text-slate-400">CPU COST</span>
                <span className="text-[8px] text-emerald-400 mt-1 font-mono">4.2% MIN</span>
              </div>
              <div className="bg-[#0b0d19] border border-slate-800 p-2 rounded-xl text-center flex flex-col justify-center items-center h-24">
                <Database size={16} className="text-slate-500 mb-1" />
                <span className="text-[7px] font-pixel text-slate-400">SECTOR INDEX</span>
                <span className="text-[8px] text-cyan-400 mt-1 font-mono">ROM_0{project.id}</span>
              </div>
            </div>

          </div>

          {/* Right Column: Title info, key metrics */}
          <div className="md:col-span-5 space-y-4">
            
            <div className="bg-[#0b0d19] border-2 border-slate-800 p-5 rounded-2xl space-y-4 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-white/5 to-transparent pointer-events-none rounded-bl-full" />
              
              <div>
                <span className="text-[8px] font-pixel bg-slate-900 border border-slate-800 text-slate-400 px-2 py-0.5 rounded-md uppercase tracking-widest">
                  {project.category}
                </span>
                <h1 
                  className="text-2xl md:text-3xl font-pixel uppercase tracking-tight mt-2.5"
                  style={{ 
                    color: project.color,
                    textShadow: `0 0 10px ${project.glowColor}`
                  }}
                >
                  {project.title}
                </h1>
                <p className="text-[9px] font-pixel text-slate-500 tracking-wider uppercase mt-1">
                  YEAR OF SYNCHRONIZATION: {project.releaseYear}
                </p>
              </div>

              <div className="h-[2px] bg-slate-800/80 w-full" />

              {/* Core summary specs table */}
              <div className="space-y-1.5">
                <h3 className="text-[9px] font-pixel text-slate-400 tracking-wider uppercase">
                  SYSTEM TELEMETRY DATAFRAME
                </h3>
                <div className="border border-slate-800 rounded-xl overflow-hidden bg-slate-950">
                  <table className="w-full text-left border-collapse text-[11px] font-mono">
                    <thead>
                      <tr className="border-b border-slate-800 bg-[#0c0e1a]">
                        <th className="p-2.5 text-[8px] font-pixel text-slate-500 uppercase">SYS_PARAMETER</th>
                        <th className="p-2.5 text-[8px] font-pixel text-slate-500 uppercase text-right">METRIC_LOG</th>
                      </tr>
                    </thead>
                    <tbody>
                      {specDetails.map((spec) => (
                        <tr key={spec.label} className="border-b border-slate-900/60 hover:bg-[#0b0d19]/60">
                          <td className="p-2.5 text-slate-400 font-medium">{spec.label}</td>
                          <td className="p-2.5 text-right font-bold" style={{ color: project.color }}>{spec.value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* High score badge */}
              <div className="flex items-center justify-between bg-slate-950 border border-slate-800 p-3 rounded-xl">
                <span className="text-[8px] font-pixel text-slate-400 uppercase">SYSTEM VALUATION:</span>
                <span className="text-yellow-400 font-pixel text-sm font-bold tracking-tight">
                  {project.score.toLocaleString()} PTS
                </span>
              </div>

            </div>

          </div>

        </div>

        {/* Technical Article / In-depth Writeup Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-2">
          
          {/* Main Article Body (Column Span 8) */}
          <div className="lg:col-span-8 space-y-6">
            
            <div className="bg-[#0b0d19] border border-slate-800 p-6 rounded-2xl space-y-4">
              <h2 className="text-sm font-pixel text-white uppercase tracking-wider flex items-center gap-2 pb-2 border-b border-slate-800">
                <Sparkles size={14} className="text-yellow-400" />
                PROJECT ARCHITECTURE & CORE CONCEPT
              </h2>

              <div className="space-y-4">
                {project.contentBlocks && project.contentBlocks.length > 0 ? (
                  project.contentBlocks.map((block, index) => renderContentBlock(block, index))
                ) : (
                  <p className="text-xs text-slate-300 leading-relaxed font-mono">
                    {project.description}
                  </p>
                )}
              </div>

              <div className="space-y-3 pt-2">
                <h3 className="text-[10px] font-pixel text-cyan-400 uppercase tracking-wide">
                  IMPLEMENTATION LOGS
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed font-mono">
                  The primary technical challenge of building <strong style={{ color: project.color }}>{project.title}</strong> was ensuring smooth rendering speeds while managing heavy data structures. In this prototype stage, the engineering was designed to leverage fully declarative TypeScript loops that pipeline calculations on a localized cycle. This optimized frame handling and secured a consistent chiptune synth rate.
                </p>
              </div>

              <div className="bg-slate-950 border border-slate-900 p-4 rounded-xl space-y-3">
                <div className="text-[9px] font-pixel text-slate-500 uppercase">MICROSECTOR PROCESS MEMORY STATUS</div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-[11px] font-mono">
                    <thead>
                      <tr className="border-b border-slate-900 text-[8px] font-pixel text-slate-400">
                        <th className="pb-2">MODULE_SEC</th>
                        <th className="pb-2">STATUS</th>
                        <th className="pb-2 text-right">CACHE_COST</th>
                      </tr>
                    </thead>
                    <tbody>
                      {additionalSpecs.map((spec) => (
                        <tr key={spec.module} className="border-b border-slate-900/40">
                          <td className="py-2 text-slate-300">{spec.module}</td>
                          <td className="py-2">
                            <span className="px-1.5 py-0.5 rounded text-[8px] font-pixel bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                              {spec.status}
                            </span>
                          </td>
                          <td className="py-2 text-right text-slate-400">{spec.memory}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

          </div>

          {/* Right Bento Box: Features Checklists & Action Buttons (Column Span 4) */}
          <div className="lg:col-span-4 space-y-4">
            
            {/* Features list */}
            <div className="bg-[#0b0d19] border border-slate-800 p-5 rounded-2xl space-y-4">
              <h3 className="text-xs font-pixel text-white uppercase tracking-wider flex items-center gap-1.5 pb-2 border-b border-slate-800">
                <Flame size={12} className="text-red-500 animate-pulse" />
                KEY UTILITIES
              </h3>

              <div className="space-y-3">
                {project.features.map((feat, i) => (
                  <div key={i} className="flex items-start gap-2.5 text-xs">
                    <span 
                      className="w-4 h-4 rounded border-2 flex items-center justify-center text-[9px] font-pixel select-none shrink-0 mt-0.5"
                      style={{ borderColor: project.color, color: project.color }}
                    >
                      ✓
                    </span>
                    <span className="text-slate-300 font-mono tracking-tight leading-snug">
                      {feat}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Action Button */}
            {project.externalLink && (
              <a
                href={project.externalLink}
                target="_blank"
                rel="noopener noreferrer"
                className="block text-center py-4 bg-[#ff4e00] text-[#0b0d19] hover:bg-[#ff6c20] font-pixel text-xs font-bold uppercase tracking-wider rounded-2xl shadow-[4px_4px_0px_white] active:translate-y-0.5 active:shadow-none transition-all flex items-center justify-center gap-2 cursor-pointer border-2 border-[#ff4e00]"
              >
                <ExternalLink size={12} className="stroke-[3]" />
                LAUNCH RUNTIME DECK 🌐
              </a>
            )}

            {/* System warning simulator decorative box */}
            <div className="bg-slate-950 border border-slate-900 p-4 rounded-2xl flex gap-3 items-start">
              <ShieldAlert size={20} className="text-[#ff4e00] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="text-[8px] font-pixel text-slate-400">EXTERNAL SECURITY NOTICE</div>
                <p className="text-[10px] text-slate-500 leading-normal">
                  Launching the runtime deck initiates an external socket to GitHub repositories. Ensure your network port protocols allow outbound sandbox communication.
                </p>
              </div>
            </div>

          </div>

        </div>

      </div>
    </motion.div>
  );
}
