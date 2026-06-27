import { useEffect, useState } from "react";
import { Project } from "../types";
import { Cpu, Terminal, Play, HelpCircle } from "lucide-react";

interface MonitorTerminalProps {
  project: Project;
}

export default function MonitorTerminal({ project }: MonitorTerminalProps) {
  const [typedDesc, setTypedDesc] = useState("");
  const [isGlitching, setIsGlitching] = useState(false);
  const [btnPressed, setBtnPressed] = useState(false);

  useEffect(() => {
    // Trigger CRT glitch effect on change
    setIsGlitching(true);
    const glitchTimer = setTimeout(() => setIsGlitching(false), 250);

    // Fast typewriter effect for the description
    setTypedDesc("");
    let currentText = "";
    const targetText = project.description;
    let charIndex = 0;
    
    // Type out multiple chars at a time to keep it fast but retro
    const typeInterval = setInterval(() => {
      if (charIndex < targetText.length) {
        currentText += targetText.substring(charIndex, charIndex + 3);
        charIndex += 3;
        setTypedDesc(currentText);
      } else {
        clearInterval(typeInterval);
      }
    }, 15);

    return () => {
      clearTimeout(glitchTimer);
      clearInterval(typeInterval);
    };
  }, [project]);

  return (
    <div
      id="retro-crt-monitor"
      className="w-full lg:max-w-md xl:max-w-lg bg-[#0b0d19] border-4 border-[#00f0ff] flex flex-col shadow-[inset_0_0_20px_rgba(0,240,255,0.2),0_15px_30px_rgba(0,0,0,0.8)] relative z-10 font-mono"
    >
      {/* Top Monitor Bar: System Details Header */}
      <div className="bg-[#00f0ff] text-[#0b0d19] text-xs font-bold p-1.5 uppercase font-pixel tracking-wider flex justify-between items-center select-none">
        <span>System_Details.log</span>
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-[#0b0d19] animate-pulse" />
          <span className="text-[9px]">SYNC_OK</span>
        </div>
      </div>

      {/* Actual Glass CRT Screen Container */}
      <div
        className={`flex-1 min-h-[350px] p-4 font-mono text-xs flex flex-col justify-between crt-screen relative overflow-hidden select-none transition-all duration-150 ${
          isGlitching ? "brightness-150 scale-x-[0.99] scale-y-[1.05]" : ""
        }`}
      >
        <div className="crt-scanlines" />

        {isGlitching ? (
          // CRT Glitch lines
          <div className="absolute inset-0 flex flex-col justify-center items-center bg-[#070e1b] z-20">
            <div className="w-full h-1 bg-white opacity-60 animate-bounce" />
            <div className="text-cyan-400 font-pixel text-sm uppercase animate-pulse">
              SYNCING VECTOR...
            </div>
            <div className="w-full h-2 bg-white opacity-40" />
          </div>
        ) : null}

        {/* Header Metadata Section */}
        <div>
          <div className="flex justify-between items-center text-[10px] text-cyan-400 mb-2 border-b border-white/10 pb-1.5 font-pixel">
            <span>CAT: {project.category}</span>
            <span style={{ color: project.color }}>ROM: {project.romSize}</span>
          </div>

          {/* Project Title with Blinking Retro Tag */}
          <div className="mb-3">
            <h3
              className="text-2xl font-pixel uppercase tracking-tight flex items-baseline gap-1 font-black"
              style={{
                color: "#f8fafc",
                textShadow: `0 0 10px ${project.glowColor}`,
              }}
            >
              {project.title}
            </h3>
            <div className="flex gap-2 items-center mt-1 text-[10px] font-pixel text-slate-400">
              <span>SCORE:</span>
              <span className="text-[#ffee00] font-bold">
                {project.score.toLocaleString()}
              </span>
              <span className="text-slate-600">|</span>
              <span>LAUNCH:</span>
              <span className="text-[#ff4e00]">{project.releaseYear}</span>
            </div>
          </div>

          {/* Typewriter Description Box */}
          <div className="bg-[#05070f] border-2 border-slate-800 p-3 rounded mb-4 font-vt text-lg text-slate-300 min-h-[100px] leading-relaxed relative">
            <span className="text-slate-300">{typedDesc}</span>
            <span className="w-2.5 h-4 inline-block align-middle ml-1 bg-cyan-400 animate-pulse" />
          </div>

          {/* Feature List */}
          <div className="mb-4">
            <div className="text-[10px] font-pixel text-slate-400 mb-2 tracking-wider">
              CORE PROTOCOLS:
            </div>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {project.features.map((feat, i) => (
                <li
                  key={i}
                  className="flex items-center gap-1.5 text-xs text-slate-400 font-mono"
                >
                  <span
                    className="w-1.5 h-1.5 rotate-45"
                    style={{ backgroundColor: project.color }}
                  />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Tech Chips Grid */}
        <div>
          <div className="text-[10px] font-pixel text-slate-400 mb-2 tracking-wider">
            SYSTEM FIRMWARE:
          </div>
          <div className="flex flex-wrap gap-2 mb-2">
            {project.techStack.map((tech, i) => (
              <span
                key={i}
                className="px-2 py-0.5 text-[10px] bg-slate-950 border border-slate-800 rounded font-pixel text-slate-300 flex items-center gap-1 shadow-inner"
              >
                <Cpu size={8} style={{ color: project.color }} />
                {tech}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Monitor Bottom Control Panel & Launch button */}
      <div className="bg-[#121526] p-3 border-t-2 border-slate-800 flex flex-col gap-3">
        {/* Huge glowing CTA Arcade style orange button */}
        <button
          onClick={() => {
            setBtnPressed(true);
            setTimeout(() => setBtnPressed(false), 200);
            
            // Retro beep and redirect to the project's external link!
            const targetUrl = project.externalLink || "https://github.com";
            
            // Open the external project link in a new tab safely
            window.open(targetUrl, "_blank", "noopener,noreferrer");
          }}
          className={`w-full py-3 bg-[#ff4e00] text-[#0b0d19] font-pixel font-bold uppercase text-xs tracking-wider transition-all duration-100 flex items-center justify-center gap-2 cursor-pointer select-none ${
            btnPressed
              ? "translate-x-1 translate-y-1 shadow-none"
              : "shadow-[4px_4px_0px_white] active:translate-x-1 active:translate-y-1 active:shadow-none"
          }`}
        >
          <Play size={10} className="fill-[#0b0d19]" />
          LAUNCH_EXTERNAL_LINK 🌐
        </button>
        <div className="text-center text-[8px] opacity-30 select-none tracking-widest font-mono text-[#00f0ff]">
          SECURED_CONNECTION_0x88912
        </div>
      </div>
    </div>
  );
}
