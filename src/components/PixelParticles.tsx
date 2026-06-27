import { useEffect, useRef } from "react";

interface Particle {
  x: number;
  y: number;
  size: number;
  speedY: number;
  color: string;
  opacity: number;
  pulseSpeed: number;
  pulseTime: number;
}

export default function PixelParticles() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let particles: Particle[] = [];
    const colors = ["#00f0ff", "#bd00ff", "#ff5a00", "#ffe600", "#39ff14"];

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    window.addEventListener("resize", resizeCanvas);
    resizeCanvas();

    // Initialize particles
    const initParticles = () => {
      particles = [];
      const count = Math.min(60, Math.floor(window.innerWidth / 20));
      for (let i = 0; i < count; i++) {
        particles.push(createParticle(true));
      }
    };

    const createParticle = (randomY = false): Particle => {
      const size = Math.floor(Math.random() * 4) + 2; // 2px to 5px squares (pixel art style)
      return {
        x: Math.random() * canvas.width,
        y: randomY ? Math.random() * canvas.height : canvas.height + 10,
        size,
        speedY: -(Math.random() * 0.4 + 0.1), // floating upwards slowly
        color: colors[Math.floor(Math.random() * colors.length)],
        opacity: Math.random() * 0.5 + 0.2,
        pulseSpeed: Math.random() * 0.02 + 0.01,
        pulseTime: Math.random() * Math.PI,
      };
    };

    initParticles();

    // Loop
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw pixel grid overlay lightly
      ctx.fillStyle = "rgba(6, 8, 20, 0.4)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.y += p.speedY;
        p.pulseTime += p.pulseSpeed;
        
        // Calculate flashing/pulsing opacity
        const currentOpacity = p.opacity * (0.6 + 0.4 * Math.sin(p.pulseTime));

        // Draw retro pixel particle as a square
        ctx.fillStyle = p.color;
        ctx.globalAlpha = currentOpacity;
        ctx.shadowBlur = p.size * 2;
        ctx.shadowColor = p.color;
        ctx.fillRect(p.x, p.y, p.size, p.size);

        // Reset shadow
        ctx.shadowBlur = 0;
        ctx.globalAlpha = 1;

        // Reset if offscreen
        if (p.y < -10) {
          particles[i] = createParticle(false);
        }
      }

      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      id="pixel-particles-canvas"
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none z-0"
    />
  );
}
