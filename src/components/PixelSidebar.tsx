import { useState } from "react";
import { Zap, Sparkles, X, ChevronRight, Code, Terminal, Heart } from "lucide-react";

interface PixelSidebarProps {
  progress: number; // 0 to 1
  activeIndex: number;
  totalCount: number;
}

export default function PixelSidebar({ progress, activeIndex, totalCount }: PixelSidebarProps) {
  const blockCount = 10; // Number of pixel blocks in the track
  const filledBlocks = Math.round(progress * blockCount);
  
  // Modal & form states
  const [isOpen, setIsOpen] = useState(false);
  const [ideaText, setIdeaText] = useState("");
  const [selectedTemplate, setSelectedTemplate] = useState("DAPP GAME");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedSpecs, setGeneratedSpecs] = useState<any>(null);

  const templates = [
    { name: "3D WORLD", tech: ["React", "Three.js", "WebGPU"], complexity: "HARD", score: "1,200,000 PTS" },
    { name: "SaaS MATRIX", tech: ["Next.js", "Tailwind CSS", "Supabase"], complexity: "MEDIUM", score: "950,000 PTS" },
    { name: "AI SYNTH", tech: ["Vite", "Gemini API", "Web Audio"], complexity: "EXPERT", score: "1,850,000 PTS" },
    { name: "DAPP GAME", tech: ["TypeScript", "HTML5", "Solidity"], complexity: "HARD", score: "1,400,000 PTS" }
  ];

  const handleGenerate = () => {
    if (!ideaText.trim() && !selectedTemplate) return;
    setIsGenerating(true);
    setGeneratedSpecs(null);

    // Simulate retro loading specs
    setTimeout(() => {
      const selected = templates.find(t => t.name === selectedTemplate) || templates[0];
      setGeneratedSpecs({
        title: ideaText.trim().toUpperCase() || `PROJECT_${selected.name}`,
        tech: selected.tech,
        complexity: selected.complexity,
        score: selected.score,
        sector: `SEC_0${Math.floor(Math.random() * 9) + 1}`,
        timeframe: "3 - 5 DAYS"
      });
      setIsGenerating(false);
    }, 1800);
  };

  return (
    <div
      id="arcade-hud-sidebar"
      className="hidden md:flex flex-col justify-between h-[82vh] w-48 bg-[#121526] border-4 border-[#b026ff] p-3 font-mono select-none relative z-30 text-xs shadow-[0_0_20px_rgba(176,38,255,0.2)] rounded"
    >
      {/* Red led accent light & Header */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 bg-red-600 rounded-full animate-ping" />
            <span className="text-[9px] font-pixel text-red-500 tracking-wider">P1_ONLINE</span>
          </div>
          <span className="text-[8px] text-slate-500 font-pixel bg-slate-900 px-1 py-0.5 border border-slate-800 rounded">v4.2</span>
        </div>

        <div className="border-b-2 border-dashed border-slate-800 pb-2 mb-3">
          <div className="text-slate-500 text-[9px] font-pixel mb-0.5">HI-SCORE</div>
          <div className="text-yellow-400 text-base font-pixel tracking-tighter">9,999,900</div>
        </div>

        <div className="mb-3">
          <div className="text-slate-500 text-[9px] font-pixel mb-0.5">STAGE SECTOR</div>
          <div className="text-cyan-400 text-xs font-pixel flex items-center justify-between">
            <span>0{activeIndex + 1} / 0{totalCount}</span>
            <span className="animate-pulse">▲</span>
          </div>
        </div>
      </div>

      {/* Centerpiece: Pixelated Scroll Progress Block Tracker */}
      <div className="flex-1 flex flex-col justify-center items-center my-1.5">
        <div className="text-[7px] font-pixel text-slate-400 mb-1.5 tracking-widest uppercase text-center leading-normal">
          SCROLL<br />LEVEL
        </div>

        <div className="flex flex-col gap-0.5 w-8 bg-[#0b0d19] p-1 border-2 border-[#00f0ff] rounded">
          {Array.from({ length: blockCount }).map((_, i) => {
            // Index from bottom to top for progress filling up
            const blockIndex = blockCount - 1 - i;
            const isFilled = blockIndex < filledBlocks;
            const isTopFilled = blockIndex === filledBlocks - 1;

            return (
              <div
                key={i}
                className={`h-3.5 w-full transition-all duration-300 ${
                  isFilled
                    ? "bg-[#00f0ff] shadow-[0_0_8px_#00f0ff]"
                    : "bg-white/5"
                } ${isTopFilled ? "animate-pulse" : ""}`}
              />
            );
          })}
        </div>
      </div>

      {/* Smart UX UI Interaction Widget */}
      <div className="my-2 p-2 border-2 border-[#00f0ff] bg-[#0b0d19] shadow-[2px_2px_0px_#b026ff] rounded text-center">
        <div className="text-[8px] font-pixel text-slate-300 mb-1 leading-normal uppercase">
          Got an idea?
        </div>
        <button
          onClick={() => setIsOpen(true)}
          className="w-full py-1 bg-[#b026ff] hover:bg-[#c24aff] text-white text-[8px] font-pixel font-bold uppercase tracking-wider shadow-[2px_2px_0px_#00f0ff] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer flex items-center justify-center gap-1"
        >
          <Zap size={8} className="text-yellow-400 animate-pulse animate-bounce" />
          MAKE IT REAL
        </button>
      </div>

      {/* Footer statistics */}
      <div className="border-t-2 border-dashed border-slate-800 pt-2 flex flex-col gap-1">
        <div className="flex justify-between text-[9px]">
          <span className="text-slate-500">SYS_TEMP:</span>
          <span className="text-emerald-400 font-mono font-bold">38°C</span>
        </div>
        <div className="flex justify-between text-[9px]">
          <span className="text-slate-500">COGNITIVE:</span>
          <span className="text-purple-400 font-mono font-bold">ACTIVE</span>
        </div>
      </div>

      {/* Smart UX Modal Overlay */}
      {isOpen && (
        <div className="fixed inset-0 bg-[#04060c]/80 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[#0b0d19] border-4 border-[#00f0ff] p-5 shadow-[8px_8px_0px_#b026ff] rounded-lg text-left select-none relative font-mono text-slate-100">
            
            {/* Header */}
            <div className="flex justify-between items-center border-b-2 border-[#b026ff] pb-2 mb-4">
              <h3 className="text-sm font-pixel font-bold text-white tracking-wider flex items-center gap-1.5">
                <Sparkles size={14} className="text-yellow-400" />
                IDEA GENERATOR SECTOR
              </h3>
              <button 
                onClick={() => {
                  setIsOpen(false);
                  setGeneratedSpecs(null);
                  setIdeaText("");
                }}
                className="p-1 hover:bg-slate-800 text-slate-400 hover:text-white rounded border border-transparent hover:border-slate-700"
              >
                <X size={14} />
              </button>
            </div>

            {/* Modal Body */}
            {!generatedSpecs ? (
              <div className="space-y-4">
                <p className="text-xs text-slate-300 leading-relaxed font-vt text-sm">
                  Describe your design or product concept below. Our retro core system will compile custom interactive specs and calculate an estimated high-score valuation.
                </p>

                {/* Input Idea text */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-pixel text-cyan-400 block uppercase">
                    Your Concept Idea:
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Minimalist retro music tracker..."
                    value={ideaText}
                    onChange={(e) => setIdeaText(e.target.value)}
                    className="w-full bg-[#05070f] border-2 border-slate-800 focus:border-[#00f0ff] p-2 text-xs text-white rounded font-mono outline-none"
                    maxLength={50}
                  />
                </div>

                {/* Select Base Template */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-pixel text-cyan-400 block uppercase">
                    Select Baseline Framework:
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {templates.map((temp) => (
                      <button
                        key={temp.name}
                        onClick={() => setSelectedTemplate(temp.name)}
                        className={`p-2 border text-[9px] font-pixel rounded text-center transition-all ${
                          selectedTemplate === temp.name
                            ? "bg-[#00f0ff] text-[#0b0d19] border-[#00f0ff] font-bold"
                            : "bg-[#05070f] text-slate-400 border-slate-800 hover:border-slate-700"
                        }`}
                      >
                        {temp.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Action button */}
                <button
                  onClick={handleGenerate}
                  disabled={isGenerating}
                  className="w-full py-2.5 bg-[#ff4e00] text-[#0b0d19] font-pixel text-xs font-bold uppercase tracking-wider shadow-[4px_4px_0px_white] hover:bg-[#ff6420] active:translate-y-0.5 active:shadow-none transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {isGenerating ? (
                    <>
                      <span className="w-3 h-3 border-2 border-[#0b0d19] border-t-transparent rounded-full animate-spin" />
                      COMPILING DATA...
                    </>
                  ) : (
                    <>
                      <Zap size={12} className="text-[#ffee00] fill-[#ffee00]" />
                      GENERATE SPECS
                    </>
                  )}
                </button>
              </div>
            ) : (
              // Generated results screen
              <div className="space-y-4">
                <div className="bg-[#05070f] border-2 border-emerald-500/50 p-3 rounded space-y-2">
                  <div className="text-[9px] font-pixel text-emerald-400 flex items-center gap-1">
                    <Terminal size={10} />
                    COMPILATION SUCCESSFUL
                  </div>

                  <div className="space-y-1.5 pt-1 border-t border-slate-900">
                    <div className="text-xs font-pixel text-white">
                      {generatedSpecs.title}
                    </div>
                    
                    <div className="grid grid-cols-2 gap-2 text-[10px] pt-1">
                      <div>
                        <span className="text-slate-500 block uppercase font-pixel text-[8px]">complexity:</span>
                        <span className="text-[#ff4e00] font-pixel">{generatedSpecs.complexity}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block uppercase font-pixel text-[8px]">target sector:</span>
                        <span className="text-cyan-400 font-pixel">{generatedSpecs.sector}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block uppercase font-pixel text-[8px]">est_score:</span>
                        <span className="text-yellow-400 font-pixel font-bold">{generatedSpecs.score}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block uppercase font-pixel text-[8px]">dev_cycle:</span>
                        <span className="text-white font-pixel">{generatedSpecs.timeframe}</span>
                      </div>
                    </div>

                    <div className="pt-2">
                      <span className="text-slate-500 block uppercase font-pixel text-[8px] mb-1">suggested stack:</span>
                      <div className="flex flex-wrap gap-1">
                        {generatedSpecs.tech.map((t: string) => (
                          <span key={t} className="px-1.5 py-0.5 bg-slate-950 border border-slate-800 rounded text-[9px] text-slate-300 font-mono">
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => {
                      alert("TRANSMITTING RETRO SPECS SHEET TO GALAXY COMMS BUFFER... TRANSMISSION COMPLETED! 🚀");
                      setIsOpen(false);
                      setGeneratedSpecs(null);
                      setIdeaText("");
                    }}
                    className="flex-1 py-2 bg-emerald-500 text-slate-950 font-pixel text-[10px] font-bold uppercase tracking-wider shadow-[3px_3px_0px_white] active:translate-y-0.5 active:shadow-none transition-all flex items-center justify-center gap-1 cursor-pointer"
                  >
                    LOCK_SPECS
                  </button>
                  <button
                    onClick={() => setGeneratedSpecs(null)}
                    className="px-4 py-2 bg-transparent border border-slate-700 text-slate-400 font-pixel text-[9px] uppercase hover:bg-slate-900 rounded cursor-pointer"
                  >
                    RETRY
                  </button>
                </div>
              </div>
            )}

            <div className="mt-4 text-center text-[7px] text-slate-600 font-pixel">
              SECURE SPEC BUFFER 0x1102A_LOADED
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
