import { useState, useEffect, useRef, useMemo, FormEvent } from 'react';
import { jsPDF } from 'jspdf';
import {
  ArrowUpRight,
  Github,
  Linkedin,
  Mail,
  ChevronRight,
  Code,
  Compass,
  Clock,
  Sparkles,
  Layers,
  Award,
  Zap,
  BookOpen,
  Send,
  Check,
  Menu,
  X,
  Terminal,
  Cpu,
  Tv,
  ExternalLink,
  ChevronDown
} from 'lucide-react';
import { motion, AnimatePresence, useScroll, useTransform } from 'motion/react';

// ==========================================
// INTERACTIVE EXPLORATIONS SUBCOMPONENTS
// ==========================================

// 1. Fluid Currents Canvas Simulation
function FluidCurrentsCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [particleCount, setParticleCount] = useState(60);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    let width = canvas.width = canvas.offsetWidth;
    let height = canvas.height = canvas.offsetHeight;

    // Handle Resize
    const resizeObserver = new ResizeObserver((entries) => {
      for (let entry of entries) {
        if (canvas) {
          width = canvas.width = entry.contentRect.width;
          height = canvas.height = entry.contentRect.height;
        }
      }
    });

    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    // Particles array
    interface Particle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      radius: number;
      alpha: number;
      color: string;
    }

    let particles: Particle[] = [];
    const mouse = { x: -1000, y: -1000, active: false };

    // Initialize particles
    function initParticles(num: number) {
      particles = [];
      for (let i = 0; i < num; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 1.2,
          vy: (Math.random() - 0.5) * 1.2,
          radius: Math.random() * 2.5 + 1,
          alpha: Math.random() * 0.5 + 0.2,
          color: i % 3 === 0 ? '#89AACC' : i % 3 === 1 ? '#4E85BF' : '#f5f5f5'
        });
      }
    }

    initParticles(particleCount);

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.active = true;
    };

    const handleMouseLeave = () => {
      mouse.active = false;
    };

    const handleCanvasClick = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const clickY = e.clientY - rect.top;

      // Spawn burst of particles on click
      for (let i = 0; i < 15; i++) {
        particles.push({
          x: clickX,
          y: clickY,
          vx: (Math.random() - 0.5) * 4,
          vy: (Math.random() - 0.5) * 4,
          radius: Math.random() * 3 + 1.5,
          alpha: 1.0,
          color: '#89AACC'
        });
      }
      if (particles.length > 150) {
        particles.splice(0, particles.length - 150);
      }
    };

    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('mouseleave', handleMouseLeave);
    canvas.addEventListener('click', handleCanvasClick);

    // Animation loop
    const render = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = 'rgba(10, 10, 10, 0.05)';
      ctx.fillRect(0, 0, width, height);

      particles.forEach((p, index) => {
        // Move particle
        p.x += p.vx;
        p.y += p.vy;

        // Attract to mouse
        if (mouse.active) {
          const dx = mouse.x - p.x;
          const dy = mouse.y - p.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 150) {
            const force = (150 - dist) / 1500;
            p.vx += (dx / dist) * force;
            p.vy += (dy / dist) * force;
          }
        }

        // Apply friction to keep velocities realistic
        p.vx *= 0.98;
        p.vy *= 0.98;

        // Soft boundaries
        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        // Fade back to original alpha if bursted
        if (p.alpha > 0.8) p.alpha -= 0.01;

        // Draw particle
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.shadowBlur = p.radius > 2 ? 8 : 0;
        ctx.shadowColor = p.color;
        ctx.fill();
        ctx.shadowBlur = 0; // reset
      });

      // Draw subtle connecting lines for nearby particles
      ctx.globalAlpha = 0.08;
      ctx.strokeStyle = '#89AACC';
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const pi = particles[i];
          const pj = particles[j];
          const dx = pi.x - pj.x;
          const dy = pi.y - pj.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 60) {
            ctx.beginPath();
            ctx.moveTo(pi.x, pi.y);
            ctx.lineTo(pj.x, pj.y);
            ctx.stroke();
          }
        }
      }

      animationId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationId);
      if (canvas) {
        canvas.removeEventListener('mousemove', handleMouseMove);
        canvas.removeEventListener('mouseleave', handleMouseLeave);
        canvas.removeEventListener('click', handleCanvasClick);
      }
      resizeObserver.disconnect();
    };
  }, [particleCount]);

  return (
    <div ref={containerRef} className="relative w-full h-[220px] bg-black/60 border border-stroke rounded-lg overflow-hidden flex flex-col justify-between p-4">
      <div className="absolute inset-0 z-0">
        <canvas ref={canvasRef} className="w-full h-full block" />
      </div>

      <div className="relative z-10 flex justify-between items-start pointer-events-none">
        <div className="flex flex-col">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#89AACC]">Fluid current vector simulator</span>
          <span className="text-[10px] text-muted">Click anywhere to inject energy vectors</span>
        </div>
        <div className="flex gap-2">
          <span className="px-2 py-0.5 bg-[#4E85BF]/20 text-[9px] text-white border border-[#4E85BF]/30 rounded uppercase tracking-wider">Interactive</span>
        </div>
      </div>

      <div className="relative z-10 flex justify-between items-center mt-auto pt-4 border-t border-stroke/20 pointer-events-auto">
        <span className="text-[10px] text-muted uppercase">Engine: Canvas 2D WebGL Filter</span>
        <div className="flex gap-3 items-center">
          <span className="text-[10px] text-muted uppercase">Density</span>
          <button
            onClick={() => setParticleCount(p => Math.max(30, p - 15))}
            className="text-[10px] bg-stroke/60 hover:bg-stroke px-2 py-0.5 rounded text-[#f5f5f5]"
          >
            -
          </button>
          <span className="text-[10px] font-mono">{particleCount}</span>
          <button
            onClick={() => setParticleCount(p => Math.min(120, p + 15))}
            className="text-[10px] bg-stroke/60 hover:bg-stroke px-2 py-0.5 rounded text-[#f5f5f5]"
          >
            +
          </button>
        </div>
      </div>
    </div>
  );
}

// 2. Simulated Key-Value Console: Whisper-DB
function WhisperDBConsole() {
  const [history, setHistory] = useState<string[]>([
    "WhisperDB v1.0.4 Online. (Type 'help' for available commands)",
    "In-memory isolated sandbox initialized successfully."
  ]);
  const [inputVal, setInputVal] = useState("");
  const [dbState, setDbState] = useState<Record<string, string>>({
    "philosophy": "build_to_learn",
    "engineer": "Tahoora Tabassum Abubakar",
    "location": "Deep_Ocean_Blue_Sector",
    "ready": "she_becomes_ready_by_building"
  });

  const consoleEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (consoleEndRef.current) {
      consoleEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [history]);

  const handleCommandSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanInput = inputVal.trim();
    if (!cleanInput) return;

    const parts = cleanInput.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const arg1 = parts[1];
    const arg2 = parts.slice(2).join(" ");

    let response = "";

    switch (cmd) {
      case 'help':
        response = "Available Commands: \n  HELP - Display this help log \n  SET <key> <value> - Store value \n  GET <key> - Retrieve value \n  DELETE <key> - Remove value \n  LIST - List all stored values \n  CLEAR - Empty command console history";
        break;
      case 'set':
        if (!arg1 || !arg2) {
          response = "Error: SET command requires both a key and a value (e.g. SET language typescript)";
        } else {
          setDbState(prev => ({ ...prev, [arg1]: arg2 }));
          response = `OK - Stored [${arg1}] = "${arg2}"`;
        }
        break;
      case 'get':
        if (!arg1) {
          response = "Error: GET command requires a key name (e.g. GET philosophy)";
        } else {
          const val = dbState[arg1];
          if (val !== undefined) {
            response = `[${arg1}] -> "${val}"`;
          } else {
            response = `Error: Key [${arg1}] not found in memory stack.`;
          }
        }
        break;
      case 'delete':
        if (!arg1) {
          response = "Error: DELETE command requires a key name";
        } else {
          if (dbState[arg1] !== undefined) {
            const newState = { ...dbState };
            delete newState[arg1];
            setDbState(newState);
            response = `OK - Removed key [${arg1}] from memory stack.`;
          } else {
            response = `Error: Key [${arg1}] does not exist.`;
          }
        }
        break;
      case 'list':
        const keys = Object.keys(dbState);
        if (keys.length === 0) {
          response = "WhisperDB is currently empty.";
        } else {
          response = "Active Stack Matrix:\n" + keys.map(k => `  ${k}: "${dbState[k]}"`).join("\n");
        }
        break;
      case 'clear':
        setHistory([]);
        setInputVal("");
        return;
      default:
        response = `Error: Command not recognized "${cmd}". Type 'help' to see active protocol list.`;
    }

    setHistory(prev => [...prev, `whisper-db> ${cleanInput}`, response]);
    setInputVal("");
  };

  return (
    <div className="w-full h-[220px] bg-black/80 border border-stroke rounded-lg p-4 font-mono text-[11px] flex flex-col justify-between">
      <div className="flex justify-between items-center pb-2 border-b border-stroke/20 mb-2">
        <div className="flex gap-2 items-center text-muted uppercase tracking-widest text-[9px]">
          <Terminal className="w-3.5 h-3.5 text-[#89AACC]" />
          <span>Whisper-DB Console Stack</span>
        </div>
        <span className="text-[9px] px-1.5 py-0.5 bg-[#4E85BF]/20 rounded text-[#89AACC]">Active Sandbox</span>
      </div>

      <div className="flex-grow overflow-y-auto mb-2 pr-1 space-y-1 scrollbar-thin select-text">
        {history.map((log, idx) => (
          <div key={idx} className="whitespace-pre-wrap leading-relaxed text-[#f5f5f5]/80">
            {log.startsWith("whisper-db>") ? (
              <span className="text-[#89AACC]">{log}</span>
            ) : log.startsWith("Error:") ? (
              <span className="text-red-400/90">{log}</span>
            ) : log.startsWith("OK") || log.startsWith("[") ? (
              <span className="text-emerald-400/90">{log}</span>
            ) : (
              <span>{log}</span>
            )}
          </div>
        ))}
        <div ref={consoleEndRef} />
      </div>

      <form onSubmit={handleCommandSubmit} className="flex gap-2 pt-2 border-t border-stroke/20">
        <span className="text-[#4E85BF]">whisper-db&gt;</span>
        <input
          type="text"
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          placeholder="Type set skill master or help..."
          className="flex-grow bg-transparent text-[#f5f5f5] outline-none border-none placeholder-muted/40 text-[11px]"
        />
        <button type="submit" className="text-[10px] text-muted hover:text-white uppercase tracking-wider font-semibold">
          Run
        </button>
      </form>
    </div>
  );
}

// 3. Neural Nodes Spark Connector
function NeuralNodesSpark() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [nodes, setNodes] = useState<Array<{ id: number; x: number; y: number; active: boolean }>>([
    { id: 1, x: 20, y: 30, active: false },
    { id: 2, x: 50, y: 70, active: true },
    { id: 3, x: 80, y: 25, active: false },
    { id: 4, x: 40, y: 15, active: false },
    { id: 5, x: 70, y: 80, active: false },
    { id: 6, x: 15, y: 75, active: false }
  ]);

  const toggleNode = (id: number) => {
    setNodes(prev => prev.map(n => n.id === id ? { ...n, active: !n.active } : n));
  };

  const handleSparkTrigger = () => {
    // Light up all nodes briefly
    setNodes(prev => prev.map(n => ({ ...n, active: true })));
    setTimeout(() => {
      setNodes(prev => prev.map(n => ({ ...n, active: Math.random() > 0.6 })));
    }, 800);
  };

  return (
    <div ref={containerRef} className="w-full h-[220px] bg-black/60 border border-stroke rounded-lg p-4 flex flex-col justify-between relative overflow-hidden select-none">
      <div className="flex justify-between items-start z-10">
        <div className="flex flex-col">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#89AACC]">Neural Synaptic Mesh</span>
          <span className="text-[10px] text-muted">Interact with nodal intersections to fire logic</span>
        </div>
        <button
          onClick={handleSparkTrigger}
          className="text-[9px] px-2 py-0.5 border border-stroke rounded bg-surface/80 hover:bg-stroke hover:text-white transition-colors uppercase tracking-wider text-muted font-bold"
        >
          Fire Spark
        </button>
      </div>

      {/* Visual Canvas of Nodes */}
      <div className="absolute inset-0 z-0">
        <svg className="w-full h-full">
          {/* Render Lines */}
          {nodes.map((n1, idx1) =>
            nodes.map((n2, idx2) => {
              if (idx1 >= idx2) return null;
              const dx = n1.x - n2.x;
              const dy = n1.y - n2.y;
              const dist = Math.sqrt(dx * dx + dy * dy);
              if (dist < 55) {
                const isBothActive = n1.active && n2.active;
                return (
                  <line
                    key={`${n1.id}-${n2.id}`}
                    x1={`${n1.x}%`}
                    y1={`${n1.y}%`}
                    x2={`${n2.x}%`}
                    y2={`${n2.y}%`}
                    stroke={isBothActive ? "url(#activeLineGrad)" : "rgba(255,255,255,0.06)"}
                    strokeWidth={isBothActive ? 1.5 : 0.8}
                    className="transition-all duration-500"
                  />
                );
              }
              return null;
            })
          )}
          <defs>
            <linearGradient id="activeLineGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#89AACC" />
              <stop offset="100%" stopColor="#4E85BF" />
            </linearGradient>
          </defs>
        </svg>

        {/* Render Node Dots */}
        {nodes.map(n => (
          <button
            key={n.id}
            onClick={() => toggleNode(n.id)}
            style={{ left: `${n.x}%`, top: `${n.y}%` }}
            className="absolute -translate-x-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center rounded-full group cursor-pointer focus:outline-none"
          >
            <span className={`absolute w-1.5 h-1.5 rounded-full z-10 transition-transform duration-300 ${n.active ? 'bg-[#89AACC] scale-125 shadow-[0_0_8px_#89AACC]' : 'bg-muted/40 group-hover:bg-muted'}`} />
            <span className={`absolute inset-0 rounded-full border transition-all duration-300 ${n.active ? 'border-[#89AACC]/40 bg-[#89AACC]/10 scale-100' : 'border-transparent bg-transparent scale-50 group-hover:scale-75 group-hover:border-stroke/30'}`} />
          </button>
        ))}
      </div>

      <div className="relative z-10 flex justify-between items-center mt-auto">
        <span className="text-[10px] text-muted uppercase">Interactive Mesh network</span>
        <span className="text-[10px] text-muted font-mono uppercase">
          Nodes Fired: {nodes.filter(n => n.active).length} / {nodes.length}
        </span>
      </div>
    </div>
  );
}

// ==========================================
// PORTFOLIO HIGH-FIDELITY VISUAL RECREATIONS
// ==========================================

// 1. Film Review: The Man Who Knew Infinity (2015)
function PosterInfComponent() {
  return (
    <div className="w-full h-full min-h-[500px] bg-[#fdfbf7] text-[#1c1917] font-serif p-5 md:p-8 flex flex-col justify-between border-[12px] border-double border-[#d6d3d1] rounded-2xl shadow-2xl overflow-y-auto select-none">
      {/* Top Header */}
      <div className="text-center border-b-2 border-stone-300 pb-5">
        <p className="text-[11px] font-sans text-stone-500 uppercase tracking-[0.2em] font-bold">Review on the film:</p>
        <h3 className="text-2xl md:text-3xl font-extrabold text-stone-900 tracking-tight mt-1">The Man Who Knew Infinity (2015)</h3>
        <p className="text-sm md:text-base italic text-[#7c2d12] mt-1 font-medium">A Universe in a Single Mind</p>
      </div>

      {/* Main Introduction Paragraphs */}
      <div className="my-5 text-xs md:text-sm leading-relaxed text-stone-700 text-left space-y-3 font-serif max-w-4xl mx-auto">
        <p className="first-letter:text-3xl first-letter:font-bold first-letter:text-[#7c2d12] first-letter:mr-1 first-letter:float-left">
          Cinema rarely captures the breathtaking scope of human intellect with such grace. Matt Brown's <em>The Man Who Knew Infinity</em> transcends the typical biopic.
        </p>
        <p>
          It is a deeply moving portrait of Srinivasa Ramanujan. His mind soared through the cosmos of numbers. Yet, he remained rooted in his humble beginnings in Madras, India, and the hallowed, rigid halls of Cambridge.
        </p>
      </div>

      {/* Three Horizontal/Grid Columns */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 my-4 font-sans text-[11px] leading-relaxed text-left">
        {/* Box 1 */}
        <div className="bg-[#18181b] border border-stone-800 text-stone-100 p-4 rounded-xl flex flex-col items-center text-center shadow-lg hover:translate-y-[-2px] transition-transform duration-300">
          <div className="w-10 h-10 rounded-full bg-stone-800 border border-stone-700 flex items-center justify-center text-stone-200 text-xl font-bold font-serif mb-3">
            ∞
          </div>
          <h4 className="font-bold text-[13px] text-white tracking-wide uppercase mb-2">Dev Patel's Performance</h4>
          <p className="text-[11px] text-stone-300 leading-relaxed font-normal">
            Patel imbues the self-taught prodigy with infectious wonder. His eyes convey the pure joy of uncovering hidden patterns, making abstract mathematics feel viscerally real.
          </p>
        </div>

        {/* Box 2 */}
        <div className="bg-[#1e293b] border border-slate-700 text-slate-100 p-4 rounded-xl flex flex-col items-center text-center shadow-lg hover:translate-y-[-2px] transition-transform duration-300">
          <div className="w-10 h-10 rounded-full bg-slate-800 border border-slate-600 flex items-center justify-center mb-3">
            <svg viewBox="0 0 24 24" className="w-5 h-5 text-amber-400" fill="currentColor">
              <path d="M12 2L1 21h22L12 2zm0 4l7.5 13h-15L12 6z" />
            </svg>
          </div>
          <h4 className="font-bold text-[13px] text-white tracking-wide uppercase mb-2">Jeremy Irons as Hardy</h4>
          <p className="text-[11px] text-slate-300 leading-relaxed font-normal">
            Irons masterfully portrays Hardy's evolution—from rigid skepticism to profound admiration. It is a story of a reserved mathematician discovering transcendent passion across cultural divides.
          </p>
        </div>

        {/* Box 3 */}
        <div className="bg-[#2d3a24] border border-stone-700 text-stone-100 p-4 rounded-xl flex flex-col items-center text-center shadow-lg hover:translate-y-[-2px] transition-transform duration-300">
          <div className="w-10 h-10 rounded-full bg-stone-800 border border-stone-700 flex items-center justify-center mb-3">
            <svg viewBox="0 0 24 24" className="w-5 h-5 text-emerald-400" fill="none" stroke="currentColor" strokeWidth="2">
              <polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5" />
            </svg>
          </div>
          <h4 className="font-bold text-[13px] text-white tracking-wide uppercase mb-2">A Cinematic Masterpiece</h4>
          <p className="text-[11px] text-stone-200 leading-relaxed font-normal">
            Brown contrasts India's vibrancy with England's austere atmosphere. Mathematical insights shimmer like equations, allowing audiences to glimpse the complexity of true genius.
          </p>
        </div>
      </div>

      {/* Challenges & Why it Resonates Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-6 border-t border-b border-stone-300 py-6 text-left">
        {/* Challenges Faced */}
        <div className="space-y-3 pr-0 md:pr-4">
          <h4 className="font-sans font-extrabold text-[13px] uppercase tracking-wider text-stone-800 border-b border-stone-200 pb-1.5 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#7c2d12]" /> The Challenges Faced
          </h4>
          <ul className="space-y-2 text-stone-700 text-xs font-sans">
            <li className="flex items-start gap-2.5">
              <span className="text-[#7c2d12] font-bold mt-0.5">•</span>
              <span>Prejudice from the academic establishment</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="text-[#7c2d12] font-bold mt-0.5">•</span>
              <span>Crushing poverty in his early life</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="text-[#7c2d12] font-bold mt-0.5">•</span>
              <span>Devastating toll on his health</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="text-[#7c2d12] font-bold mt-0.5">•</span>
              <span>Cultural isolation in a foreign land</span>
            </li>
          </ul>
        </div>

        {/* Why It Resonates */}
        <div className="space-y-3 pl-0 md:pl-4 border-t md:border-t-0 md:border-l border-stone-200 pt-4 md:pt-0">
          <h4 className="font-sans font-extrabold text-[13px] uppercase tracking-wider text-stone-800 border-b border-stone-200 pb-1.5 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-700" /> Why It Resonates
          </h4>
          <p className="text-stone-700 text-xs md:text-[13px] leading-relaxed font-serif">
            This is more than a historical drama—it's an ode to boundless potential. It proves that knowledge's pursuit can forge profound bonds, even amidst the most solitary of journeys.
          </p>
        </div>
      </div>

      {/* Footer Quote Card */}
      <div className="text-center pt-2 py-4 px-6 bg-stone-150 rounded-xl border border-stone-200 shadow-inner max-w-2xl mx-auto w-full">
        <p className="text-stone-800 font-serif italic text-xs md:text-sm tracking-wide">
          "A film that will leave you contemplating the infinite, long after the credits roll."
        </p>
      </div>
    </div>
  );
}

// 2. Mass Communication Through English Project Layout
function PosterCommComponent() {
  const [activeTab, setActiveTab] = useState<"film" | "blog" | "quora">("film");

  const getSummaryContent = () => {
    switch (activeTab) {
      case "film":
        return "Film Review: Analysis of educational documentaries.";
      case "blog":
        return "Blog Post: Modern influence of social media on communication.";
      case "quora":
        return "Q&A Interview: Restaurant and customer insights in Malegaon.";
    }
  };

  return (
    <div className="w-full h-full min-h-[500px] bg-[#1e112a] text-purple-150 p-6 md:p-8 flex flex-col justify-between border-4 border-[#ffb703]/30 rounded-2xl shadow-2xl relative overflow-y-auto select-none text-left">
      {/* Night Sky Stars & Crescent Moon Graphics */}
      <div className="absolute top-4 right-8 text-amber-300 opacity-80 z-10 flex flex-col items-center">
        {/* Crescent Moon SVG */}
        <svg viewBox="0 0 24 24" className="w-10 h-10 text-amber-200 drop-shadow-[0_0_8px_rgba(251,191,36,0.6)]" fill="currentColor">
          <path d="M12.3 22h-.1c-5.5 0-10-4.5-10-10 0-4.3 2.7-8 6.7-9.3.5-.2 1.1.1 1.2.7.2.5-.1 1.1-.6 1.3C6.4 5.9 4.2 9 4.2 12c0 4.3 3.5 7.8 7.8 7.8 3 0 6.1-2.2 7.3-5.3.2-.5.8-.8 1.3-.6.5.2.8.8.6 1.3-1.3 4-5 6.8-8.9 6.8z" />
        </svg>
        <span className="text-[8px] tracking-widest font-mono text-amber-300 mt-1 uppercase">UK EXCELLENCE</span>
      </div>

      {/* Decorative Starry dots */}
      <div className="absolute top-8 left-12 w-1.5 h-1.5 bg-white rounded-full animate-ping opacity-40" />
      <div className="absolute top-24 left-1/3 w-1 h-1 bg-white rounded-full animate-pulse opacity-60" />
      <div className="absolute top-16 right-1/4 w-1.5 h-1.5 bg-yellow-100 rounded-full animate-pulse opacity-75" />

      {/* Title Header */}
      <div className="border-b border-purple-800/50 pb-5 z-10 max-w-2xl">
        <h3 className="text-2xl md:text-3xl font-extrabold text-[#ffb703] tracking-tight drop-shadow-md">
          Mass Communication Through English
        </h3>
        <p className="text-xs md:text-sm text-purple-200 font-sans tracking-wide mt-1.5 uppercase font-semibold">
          An Academic Exploration of English as a Global Medium
        </p>
      </div>

      {/* Project Overview Panel */}
      <div className="my-5 p-4 bg-purple-950/70 border border-purple-700/40 rounded-xl space-y-3 z-10 max-w-2xl">
        <h4 className="text-amber-400 font-bold text-xs uppercase tracking-widest font-sans">Project Overview</h4>
        <div className="text-white text-xs md:text-sm font-semibold space-y-1">
          <p className="text-[#ffb703]">Student: Sara Anam Abubakar</p>
          <p className="text-purple-200">Roll No: 03 | Class: FY B.Sc (2026-27)</p>
        </div>
        <p className="text-xs text-purple-200 leading-relaxed">
          This project investigates English as a vital framework for modern mass communication.
        </p>
      </div>

      {/* Three Components Tabs */}
      <div className="my-4 z-10">
        <p className="text-[10px] uppercase font-bold text-purple-400 tracking-wider mb-2">Select Core Component:</p>
        <div className="grid grid-cols-3 gap-2.5 max-w-xl">
          {[
            { id: "film", label: "Film Review" },
            { id: "blog", label: "Blog Post" },
            { id: "quora", label: "Quora questions" }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`py-2 px-1 text-[10px] md:text-xs font-bold rounded-lg transition-all border duration-300 cursor-pointer text-center ${activeTab === tab.id
                ? "bg-[#ffb703] text-[#1e112a] border-[#ffb703] shadow-lg scale-105"
                : "bg-purple-900/40 text-purple-200 border-purple-800/40 hover:bg-purple-900/80 hover:border-purple-600"
                }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Summary Viewbox */}
      <div className="my-4 p-4 bg-black/40 border border-purple-800/40 rounded-xl z-10 max-w-2xl">
        <span className="text-[9px] font-mono tracking-widest text-[#ffb703] block mb-1 uppercase">Summary Description:</span>
        <p className="text-white font-serif text-sm md:text-base leading-relaxed italic">
          {getSummaryContent()}
        </p>
      </div>

      {/* Quote at the Bottom */}
      <div className="my-4 p-4 border-l-4 border-[#ffb703] bg-purple-950/40 rounded-r-xl max-w-2xl z-10">
        <p className="text-xs md:text-sm text-purple-200 italic font-medium leading-relaxed">
          "English serves as a universal connector, enabling ideas to transcend borders and reach global audiences."
        </p>
      </div>

      {/* London/European Skyline Vector at the Bottom */}
      <div className="w-full h-16 relative mt-4 opacity-35 select-none pointer-events-none">
        <svg viewBox="0 0 100 20" className="w-full h-full text-purple-950 absolute bottom-0" preserveAspectRatio="none">
          <path d="M0,20 L0,15 L5,15 L5,10 L8,10 L8,15 L12,15 L12,8 L18,8 L18,15 L22,15 L22,12 L26,12 L26,15 L30,15 L30,5 L34,5 L34,15 L38,15 L38,9 L42,9 L42,15 L46,15 L46,11 L52,11 L52,15 L58,15 L58,3 L64,3 L64,15 L70,15 L70,7 L76,7 L76,15 L82,15 L82,13 L88,13 L88,15 L94,15 L94,6 L100,6 L100,20 Z" fill="currentColor" />
        </svg>
        {/* Yellow glowing windows mapping */}
        <div className="absolute bottom-2 left-6 w-1 h-1 bg-yellow-400 rounded-sm" />
        <div className="absolute bottom-4 left-16 w-1 h-1 bg-yellow-400 rounded-sm" />
        <div className="absolute bottom-6 left-32 w-1.5 h-1 bg-yellow-400 rounded-sm" />
        <div className="absolute bottom-3 left-40 w-1 h-1 bg-yellow-300 rounded-sm" />
        <div className="absolute bottom-8 left-60 w-1.5 h-1.5 bg-yellow-400 rounded-sm" />
        <div className="absolute bottom-4 left-72 w-1 h-1 bg-yellow-400 rounded-sm" />
        <div className="absolute bottom-5 left-90 w-1.5 h-1 bg-yellow-300 rounded-sm" />
      </div>
    </div>
  );
}

// 3. Indian Talent Olympiad: National English Indian Talent Olympiad Certificate
function CertNetoComponent() {
  return (
    <div className="w-full h-full min-h-[500px] bg-[#fdfaf2] text-stone-900 p-5 md:p-8 flex flex-col justify-between border-[12px] border-[#0c2444] rounded-2xl shadow-2xl relative overflow-y-auto select-none font-sans text-left">
      {/* Top Banner Area */}
      <div className="flex flex-col md:flex-row justify-between items-center bg-[#0c2444] text-white p-4 rounded-xl shadow-lg border-b-4 border-[#e5a93b]">
        {/* Left Alphabet blocks */}
        <div className="flex gap-1.5 mb-3 md:mb-0">
          {["E", "N", "G", "L", "I", "S", "H"].map((char, i) => {
            const colors = ["bg-red-500", "bg-orange-500", "bg-yellow-500", "bg-green-500", "bg-teal-500", "bg-blue-500", "bg-purple-500"];
            return (
              <span key={i} className={`w-7 h-7 flex items-center justify-center text-white font-black text-sm rounded shadow-md ${colors[i % colors.length]}`}>
                {char}
              </span>
            );
          })}
        </div>

        {/* Right Logo details */}
        <div className="text-right flex flex-col items-center md:items-end">
          <span className="text-[10px] text-amber-400 font-bold uppercase tracking-wider">Olympiad INDIAN TALENT</span>
          <span className="text-[8px] text-stone-300 uppercase tracking-widest mt-0.5">Academic Support Group</span>
          <h4 className="text-xs md:text-sm font-black text-white mt-1 uppercase tracking-wide">National English Indian Talent Olympiad</h4>
        </div>
      </div>

      {/* Main Certificate Content */}
      <div className="text-center my-6 space-y-4">
        <h3 className="text-2xl md:text-4xl font-extrabold text-[#0c2444] tracking-wide uppercase font-serif drop-shadow-sm">
          Certificate of Merit
        </h3>
        <div className="w-24 h-1 bg-[#e5a93b] mx-auto my-2" />

        <p className="text-stone-500 italic text-sm">This is to certify that</p>
        <h4 className="text-xl md:text-3xl font-bold text-[#e5a93b] tracking-tight italic border-b border-stone-300 pb-1 max-w-lg mx-auto font-serif">
          TAHOORA TABASSUM
        </h4>

        <div className="max-w-xl mx-auto text-xs md:text-sm text-stone-700 font-semibold space-y-2 leading-relaxed">
          <p>Son / Daughter of Mr. / Mrs. <strong className="text-[#0c2444]">ABUBAKAR</strong></p>
          <div className="flex justify-center gap-6">
            <p>Class: <strong className="text-[#0c2444]">09</strong></p>
            <p>Roll No.: <strong className="text-[#0c2444]">MH1147209001</strong></p>
          </div>
          <p>School: <strong className="text-[#0c2444] uppercase">HERA ENGLISH MEDIUM SCHOOL</strong></p>

          <div className="p-4 bg-stone-100 rounded-xl border border-stone-200 mt-4 font-normal text-stone-600">
            has successfully <strong className="text-[#0c2444] font-bold">PARTICIPATED</strong> in the National English Indian Talent Olympiad (NEITO) Competition, held in the academic year <strong className="text-stone-800 font-bold">2019-20</strong>.
            <br />
            He/She is awarded this Certificate in recognition of his/her <strong className="text-[#e5a93b] font-bold">Performance Excellence</strong> in this competition.
          </div>
        </div>
      </div>

      {/* Bottom Signatures & Footer info */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end border-t border-stone-200 pt-5 text-[10px] font-bold uppercase text-stone-500 tracking-wider">
        {/* Left Signature */}
        <div className="text-center flex flex-col items-center">
          <div className="h-8 flex items-center justify-center italic text-[#0c2444] font-serif text-sm">
            P.T. Usha
          </div>
          <div className="w-28 h-px bg-stone-300 my-1" />
          <span className="font-bold text-[#0c2444]">P.T. USHA</span>
          <span className="text-[8px] text-stone-400 mt-0.5">AN OLYMPIAN CHAMPION</span>
        </div>

        {/* Center Quote / Pencils icon placeholder */}
        <div className="text-center flex flex-col items-center space-y-1.5 py-2 px-3 bg-amber-50 rounded-lg border border-amber-200/50">
          <span className="text-[#0c2444] italic text-[10px] font-medium leading-relaxed block">
            "We believe all students can achieve"
          </span>
          <span className="text-[8px] text-stone-400 font-sans block">— P.T. USHA</span>
        </div>

        {/* Right Signature */}
        <div className="text-center flex flex-col items-center">
          <div className="h-8 flex items-center justify-center italic text-[#0c2444] font-serif text-sm">
            Madhumathi M.
          </div>
          <div className="w-28 h-px bg-stone-300 my-1" />
          <span className="font-bold text-[#0c2444]">MADHUMATHI M</span>
          <span className="text-[8px] text-stone-400 mt-0.5">DIRECTOR</span>
        </div>
      </div>

      {/* Web address info bar */}
      <div className="flex justify-between items-center text-[8px] text-stone-400 font-mono mt-4 pt-2 border-t border-stone-100">
        <span>NEITO Inspires Learning</span>
        <span>www.indiantalent.org | www.educary.online</span>
      </div>
    </div>
  );
}

// 4. International English Olympiad Certificate
function CertIofComponent() {
  return (
    <div className="w-full h-full min-h-[500px] bg-[#fbf9f4] text-amber-950 p-6 md:p-8 flex flex-col justify-between border-[12px] border-double border-[#9a3412] rounded-2xl shadow-2xl relative overflow-y-auto select-none font-serif text-left">
      {/* Decorative filigree border */}
      <div className="absolute inset-4 border border-[#9a3412]/30 rounded-lg pointer-events-none" />

      {/* Left-Right Decorative corners */}
      <div className="absolute top-6 left-6 w-4 h-4 border-t-2 border-l-2 border-[#9a3412]" />
      <div className="absolute top-6 right-6 w-4 h-4 border-t-2 border-r-2 border-[#9a3412]" />
      <div className="absolute bottom-6 left-6 w-4 h-4 border-b-2 border-l-2 border-[#9a3412]" />
      <div className="absolute bottom-6 right-6 w-4 h-4 border-b-2 border-r-2 border-[#9a3412]" />

      {/* Main Grid Header & Trophy Graphic */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center z-10 my-auto">
        {/* Left Side: Trophy Graphic */}
        <div className="md:col-span-5 flex flex-col items-center justify-center p-4 bg-white/40 border border-amber-200 rounded-2xl shadow-md">
          {/* Trophy Cup */}
          <div className="w-24 h-24 text-amber-500 drop-shadow-md relative flex items-center justify-center">
            <svg viewBox="0 0 24 24" className="w-full h-full" fill="currentColor">
              <path d="M19 2H5c-1.1 0-2 .9-2 2v3c0 2.24 1.5 4.15 3.58 4.75C7.2 13.96 9.39 15 12 15s4.8-.04 5.42-3.25C19.5 11.15 21 9.24 21 7V4c0-1.1-.9-2-2-2zM5 7V4h1v5.25c-.5-.33-1-.75-1-2.25zm14 0c0 1.5-.5 1.92-1 2.25V4h1v3zm-7 11c-1.66 0-3 1.34-3 3v1h6v-1c0-1.66-1.34-3-3-3z" />
            </svg>
            {/* IOF text on trophy */}
            <span className="absolute top-6 text-[10px] font-black tracking-widest text-[#9a3412] font-sans">
              I O F
            </span>
          </div>
          <span className="text-[9px] font-sans tracking-wider font-extrabold text-amber-800 uppercase mt-2">
            International Olympiad Foundation
          </span>
        </div>

        {/* Right Side: Text info */}
        <div className="md:col-span-7 text-center md:text-left space-y-4">
          <div className="space-y-1">
            <p className="text-[10px] font-sans font-bold uppercase tracking-[0.2em] text-[#9a3412]">Certificate of Participation</p>
            <h3 className="text-xl md:text-2xl font-black text-[#9a3412] uppercase tracking-wide">
              International English Olympiad
            </h3>
            <p className="text-[9px] font-sans text-stone-500 uppercase tracking-widest">
              A Global Language Benchmark
            </p>
          </div>

          <div className="space-y-2 text-stone-700 text-xs md:text-sm font-sans font-medium">
            <p className="italic text-stone-400 font-serif">This is to certify that</p>
            <h4 className="text-lg md:text-xl font-bold text-stone-900 border-b border-stone-200 pb-1 italic font-serif">
              Tahoora Tabassum AbuBakar
            </h4>

            <div className="space-y-1 text-stone-600 text-xs">
              <p>Of Std. <strong className="text-stone-800">VII</strong></p>
              <p>From <strong className="text-stone-800 uppercase">Hera English Medium School, Malegaon</strong></p>
            </div>

            <p className="text-xs text-stone-500 font-normal pt-2 leading-relaxed font-serif">
              Has Successfully Participated in the highly competitive International English Olympiad in the session <strong className="text-stone-800 font-bold">2017-18</strong>.
            </p>
          </div>
        </div>
      </div>

      {/* Signature and Verification details */}
      <div className="flex justify-between items-end border-t border-stone-200 pt-4 text-[9px] font-sans text-stone-500 font-bold uppercase tracking-wider z-10 mt-6">
        <div className="text-left space-y-0.5">
          <span>Olympiad IOF Code</span>
          <span className="text-[8px] font-mono text-stone-400 block">IEL_S18_942</span>
        </div>
        <div className="text-right flex flex-col items-center md:items-end">
          <div className="h-6 flex items-center justify-center italic text-[#9a3412] font-serif text-sm">
            Satish K.B.
          </div>
          <div className="w-24 h-px bg-stone-300 my-1" />
          <span className="text-[#9a3412]">Satish K.B.</span>
          <span className="text-[7px] text-stone-400 mt-0.5 block">Director, IOF</span>
        </div>
      </div>
    </div>
  );
}

// GSoC'26 Project Proposal
function GsocProposalComponent() {
  return (
    <div className="w-full h-full min-h-[500px] bg-white text-stone-900 p-6 md:p-8 flex flex-col justify-between border-4 border-stone-100 rounded-2xl shadow-2xl overflow-y-auto select-none font-sans text-left relative max-w-2xl mx-auto">
      {/* Page Layout Wrapper */}
      <div className="space-y-5 flex-grow">
        {/* Top Header Label */}
        <div className="text-center">
          <p className="text-[10px] md:text-xs text-stone-400 font-medium tracking-wide">
            GSoC’22 | DBpedia | Databus-python-clientProject
          </p>
        </div>

        {/* Big Heading */}
        <div className="text-center space-y-2 mt-4">
          <h3 className="text-xl md:text-2xl font-serif text-stone-800 tracking-tight font-medium">
            GSoC’26 Project Proposal
          </h3>
          <h2 className="text-2xl md:text-3xl font-bold text-stone-900 tracking-tight">
            <span className="border-b-2 border-stone-900 pb-0.5">DBpedia: Databus-python-client</span>
          </h2>
          <p className="text-xs md:text-sm text-stone-400 mt-2 font-medium">
            Tahoora Tabassum
          </p>
        </div>

        {/* Double Border/Line Accent in Blue */}
        <div className="border-t-[3px] border-b-[3px] border-[#0ea5e9]/70 py-0.5 my-4" />

        {/* Basic Detail Section */}
        <div className="space-y-4 px-2 md:px-4">
          <h4 className="text-lg font-bold text-stone-900 border-b-2 border-stone-900 pb-0.5 w-fit">
            Basic Detail
          </h4>

          <div className="space-y-3 text-xs md:text-sm">
            <div className="space-y-1">
              <p className="font-bold text-stone-900">Full Name:</p>
              <p className="text-stone-700 pl-1 font-medium">Tahoora Tabassum Abubakar</p>
            </div>

            <div className="space-y-2">
              <p className="font-bold text-stone-900">Emails and Contacts:</p>

              <div className="pl-3 space-y-2 text-stone-700 font-medium">
                <p>
                  <span className="font-bold text-stone-900">Primary Email:</span>{" "}
                  <a href="mailto:tahoora.ansari04@gmail.com" className="text-sky-600 underline hover:text-sky-800">
                    tahoora.ansari04@gmail.com
                  </a>
                </p>
                <p>
                  <span className="font-bold text-stone-900">Secondary Email:</span>{" "}
                  <a href="mailto:ansariabubakar3022@gmail.com" className="text-sky-600 underline hover:text-sky-800">
                    ansariabubakar3022@gmail.com
                  </a>
                </p>
                <p>
                  <span className="font-bold text-stone-900">Github:</span>{" "}
                  <a href="https://github.com/Tahoora-Tabassum" target="_blank" rel="noopener noreferrer" className="text-sky-600 underline hover:text-sky-800">
                    Tahoora-Tabassum
                  </a>
                </p>
                <p>
                  <span className="font-bold text-stone-900">LinkedIn Profile:</span>{" "}
                  <a href="https://www.linkedin.com/in/tahoora-tabassum-552594247" target="_blank" rel="noopener noreferrer" className="text-sky-600 underline hover:text-sky-800">
                    Tahoora Tabassum | LinkedIn
                  </a>
                </p>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="font-bold text-stone-900">Phone:</span>
                  {/* Phone number blacked out with highlight visual exactly as shown in image */}
                  <span className="relative bg-amber-100/80 border border-amber-200 px-2 py-0.5 rounded text-[11px] font-bold text-amber-900 shadow-sm inline-flex items-center">
                    <span className="mr-1">📞</span>
                    <span className="bg-black text-black px-12 py-1 select-none pointer-events-none rounded opacity-90 relative top-[0px]" style={{ letterSpacing: "-1px" }}>
                      ••••••••••••
                    </span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Large DBpedia Logo and Network of Nodes Vector */}
        <div className="pt-6 pb-2 flex flex-col items-center justify-center">
          <div className="w-64 h-auto flex flex-col items-center justify-center relative select-none">
            {/* SVG Network + Book */}
            <svg viewBox="0 0 200 120" className="w-40 h-auto text-sky-950">
              {/* Central structure stems linking to yellow/orange circles */}
              <g stroke="#0c4a6e" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none">
                {/* Lines to nodes */}
                <line x1="100" y1="80" x2="100" y2="60" stroke="#0c4a6e" />

                <line x1="100" y1="80" x2="60" y2="70" stroke="#0c4a6e" />
                <line x1="100" y1="80" x2="140" y2="70" stroke="#0c4a6e" />

                <line x1="100" y1="60" x2="75" y2="45" stroke="#0c4a6e" />
                <line x1="100" y1="60" x2="125" y2="45" stroke="#0c4a6e" />

                <line x1="100" y1="60" x2="100" y2="25" stroke="#0c4a6e" />

                <line x1="75" y1="45" x2="90" y2="30" stroke="#0c4a6e" />
                <line x1="125" y1="45" x2="110" y2="30" stroke="#0c4a6e" />
              </g>

              {/* Circles (Nodes) */}
              <circle cx="60" cy="70" r="8" fill="#f59e0b" stroke="#0c4a6e" strokeWidth="2.5" />
              <circle cx="140" cy="70" r="8" fill="#f59e0b" stroke="#0c4a6e" strokeWidth="2.5" />

              <circle cx="75" cy="45" r="9" fill="#f59e0b" stroke="#0c4a6e" strokeWidth="2.5" />
              <circle cx="125" cy="45" r="9" fill="#f59e0b" stroke="#0c4a6e" strokeWidth="2.5" />

              <circle cx="90" cy="30" r="7" fill="#f59e0b" stroke="#0c4a6e" strokeWidth="2.5" />
              <circle cx="110" cy="30" r="7" fill="#f59e0b" stroke="#0c4a6e" strokeWidth="2.5" />

              <circle cx="100" cy="25" r="11" fill="#f59e0b" stroke="#0c4a6e" strokeWidth="2.5" />

              {/* Stylized Open Book Shape */}
              <path
                d="M100,82 C75,70 45,82 25,85 C25,85 55,80 100,95 C145,80 175,85 175,85 C155,82 125,70 100,82 Z"
                fill="#0c4a6e"
              />
            </svg>

            {/* Custom DBpedia wordmark with elegant gradient/weight exactly matching logo */}
            <div className="text-3xl font-extrabold tracking-tight text-[#0f5370] font-sans flex items-baseline select-none mt-1">
              <span>DB</span>
              <span className="font-light text-[#1b7194]">pedia</span>
            </div>
          </div>
        </div>
      </div>

      {/* Page Number 1 centered at the bottom */}
      <div className="text-center text-xs text-stone-400 font-medium pt-2 border-t border-stone-100">
        1
      </div>
    </div>
  );
}

// OS DBpedia CLI Client Component
function OsDbpediaComponent() {
  return (
    <div className="w-full h-full min-h-[450px] bg-[#050508] text-green-400 p-6 md:p-8 flex flex-col justify-between border border-white/5 rounded-2xl shadow-2xl overflow-y-auto select-none font-mono text-left max-w-2xl mx-auto">
      <div className="flex gap-1.5 pb-2.5 border-b border-white/5 items-center">
        <div className="w-1.5 h-1.5 rounded-full bg-red-500" />
        <div className="w-1.5 h-1.5 rounded-full bg-yellow-500" />
        <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
        <span className="text-[10px] text-stone-400 ml-2">tahoora@ubuntu: ~/dbpedia-databus-client</span>
      </div>

      <div className="my-5 font-mono text-[11px] md:text-xs text-left leading-relaxed space-y-4">
        <div>
          <p className="text-white/40">~$ pip install dbpedia-databus-client</p>
          <p className="text-[#89AACC]">Collecting dbpedia-databus-client...</p>
          <p className="text-emerald-400 font-bold">Successfully installed dbpedia-databus-client-1.0.4</p>
        </div>

        <div className="p-3 bg-black/60 border border-white/5 rounded-xl text-[10px] md:text-[11px] leading-normal text-white/80 space-y-1">
          <p className="text-emerald-500 font-bold mb-1"># Example dataset upload automation</p>
          <p><span className="text-[#89AACC]">from</span> dbpedia_databus <span className="text-[#89AACC]">import</span> DatabusClient</p>
          <p>client = DatabusClient(api_key=<span className="text-rose-400">"DB_SECRET_KEY_849"</span>)</p>
          <p>client.upload(Path(<span className="text-rose-400">"./meta.json"</span>), group_id=<span className="text-rose-400">"tahoora"</span>)</p>
        </div>

        <div>
          <p className="text-white/40">~$ python3 databus_publish.py</p>
          <p className="text-emerald-400 font-semibold">✓ Dataset metadata successfully uploaded to Databus (201 Created)</p>
        </div>
      </div>

      <div className="text-[9px] text-stone-500 text-center border-t border-white/5 pt-2">
        COMMITS: 12 merges • REPO: github.com/Tahoora-Tabassum/dbpedia-client
      </div>
    </div>
  );
}

// GalleryCardFace Component to dynamically render actual sub-components as face cards
function GalleryCardFace({ cardId }: { cardId: number }) {
  switch (cardId) {
    case 1:
      return (
        <div className="w-full h-full relative overflow-hidden bg-[#fdfbf7] flex items-center justify-center pointer-events-none select-none">
          <div className="absolute w-[500px] h-[550px] scale-[0.45] md:scale-[0.5] origin-center shrink-0">
            <PosterInfComponent />
          </div>
        </div>
      );
    case 2:
      return (
        <div className="w-full h-full relative overflow-hidden bg-stone-50 flex items-center justify-center pointer-events-none select-none">
          <div className="absolute w-[500px] h-[550px] scale-[0.45] md:scale-[0.5] origin-center shrink-0">
            <CreamRoseComponent />
          </div>
        </div>
      );
    case 3:
      return (
        <div className="w-full h-full relative overflow-hidden bg-[#070709] flex items-center justify-center pointer-events-none select-none">
          <div className="absolute w-[500px] h-[550px] scale-[0.45] md:scale-[0.5] origin-center shrink-0">
            <S2sAuthComponent />
          </div>
        </div>
      );
    case 4:
      return (
        <div className="w-full h-full relative overflow-hidden bg-[#050508] flex items-center justify-center pointer-events-none select-none">
          <div className="absolute w-[500px] h-[550px] scale-[0.45] md:scale-[0.5] origin-center shrink-0">
            <OsDbpediaComponent />
          </div>
        </div>
      );
    case 5:
      return (
        <div className="w-full h-full relative overflow-hidden bg-[#030303] flex items-center justify-center pointer-events-none select-none">
          <div className="absolute w-[500px] h-[550px] scale-[0.45] md:scale-[0.5] origin-center shrink-0">
            <GsocProposalComponent />
          </div>
        </div>
      );
    case 6:
      return (
        <div className="w-full h-full relative overflow-hidden bg-[#0a101f] flex items-center justify-center pointer-events-none select-none">
          <div className="absolute w-[500px] h-[550px] scale-[0.45] md:scale-[0.5] origin-center shrink-0">
            <MoodRecommenderComponent />
          </div>
        </div>
      );
    default:
      return null;
  }
}

// 5. Luxury Cosmetics: Cream Ad 1 (Gold Beauty Cream)
function CreamRoseComponent() {
  return (
    <div className="w-full h-full min-h-[500px] bg-stone-50 text-stone-900 p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-8 rounded-2xl shadow-2xl border border-stone-200 overflow-y-auto select-none bg-gradient-to-tr from-[#f5eae2] via-stone-100 to-amber-100 text-left relative">
      {/* Absolute glow decorative elements */}
      <div className="absolute top-8 left-12 text-[10px] font-sans font-bold tracking-[0.2em] text-amber-800 uppercase bg-amber-200/30 px-3 py-1 rounded-full border border-amber-300/40">
        Premium Cosmetic Ad
      </div>

      <div className="flex-1 space-y-4 md:pr-4 z-10">
        <span className="text-[9px] font-sans font-bold tracking-[0.3em] text-amber-700 block uppercase">
          FULFEEL SKIN LABS
        </span>
        <h3 className="text-3xl md:text-4xl font-serif text-stone-900 leading-none font-bold">
          Gold Beauty <br />
          <span className="text-[#b45309] italic font-light">Cream</span>
        </h3>

        {/* Decorative orange arrows */}
        <div className="flex gap-1.5 text-[#b45309] font-sans font-black text-xs">
          <span>►►►</span>
        </div>

        <p className="text-xs md:text-sm text-stone-600 leading-relaxed font-serif max-w-sm">
          Designed to support a luminous, even-toned appearance while helping the skin feel soft, refreshed, and revitalized throughout the day.
        </p>

        <div className="pt-4">
          <button className="px-5 py-2.5 bg-amber-800 hover:bg-amber-900 text-white font-sans font-extrabold text-[10px] tracking-widest rounded-full uppercase shadow-md flex items-center gap-2 cursor-pointer transition-colors duration-300">
            SHOP NOW <span>►►</span>
          </button>
        </div>
      </div>

      {/* Right Side: Product Visual Graphic */}
      <div className="w-56 h-64 bg-white/50 border border-amber-200/50 rounded-3xl shadow-xl p-5 flex flex-col items-center justify-between shrink-0 relative overflow-hidden group hover:shadow-2xl transition-shadow duration-300">
        {/* Shiny background details */}
        <div className="absolute -top-12 -right-12 w-32 h-32 bg-amber-300/20 rounded-full blur-2xl" />
        <div className="absolute -bottom-12 -left-12 w-32 h-32 bg-rose-300/20 rounded-full blur-2xl" />

        {/* Brand container mockup */}
        <div className="w-32 h-36 bg-gradient-to-b from-amber-50 to-white border-2 border-amber-200 rounded-2xl shadow-md p-3 flex flex-col items-center justify-between relative transform group-hover:scale-105 transition-transform duration-500">
          <span className="text-[8px] font-serif tracking-widest text-[#b45309] font-extrabold uppercase">
            FULFEEL
          </span>
          {/* Saffron/Gold design lines */}
          <div className="w-8 h-px bg-[#b45309]/50 my-1" />

          <div className="text-center space-y-1">
            <p className="text-[9px] font-serif font-black text-stone-800 uppercase leading-none">
              Gold Beauty
            </p>
            <p className="text-[7px] text-[#b45309] font-sans uppercase font-bold tracking-wider">
              Cream
            </p>
          </div>

          <div className="w-full bg-[#b45309] text-white text-[5px] font-sans font-black uppercase text-center py-0.5 rounded tracking-widest">
            NATURAL LAUNCH
          </div>
        </div>

        {/* Golden Metallic Rose Graphic / Placeholder */}
        <div className="z-10 flex flex-col items-center text-center space-y-1 mt-3">
          <div className="w-8 h-8 rounded-full border border-amber-500 bg-amber-50 text-amber-700 flex items-center justify-center shadow-md">
            {/* Golden Rose SVG representation */}
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z" />
            </svg>
          </div>
          <span className="text-[8px] font-serif font-bold text-[#b45309] tracking-wider block uppercase">
            Luminous Golden Saffron
          </span>
        </div>
      </div>
    </div>
  );
}

// 6. Luxury Cosmetics: Cream Ad 2 (Product Spotlight)
function CreamSpotlightComponent() {
  return (
    <div className="w-full h-full min-h-[500px] bg-stone-900 text-stone-100 p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-8 rounded-2xl shadow-2xl border border-stone-850 overflow-y-auto select-none bg-gradient-to-br from-[#1c1917] via-[#100e0d] to-neutral-950 text-left relative">
      <div className="absolute top-8 right-12 text-[10px] font-mono text-amber-500 uppercase tracking-widest">
        Product Spotlight
      </div>

      {/* Left Side: Product container nesting in front of golden botanical leaves representation */}
      <div className="w-56 h-64 flex items-center justify-center shrink-0 relative bg-[#1c1917]/80 rounded-3xl border border-stone-800 p-4 shadow-xl overflow-hidden group">
        {/* Soft backlighting */}
        <div className="absolute w-36 h-36 bg-amber-500/10 rounded-full blur-3xl z-0" />

        {/* Golden Leaves vector outlines representing the premium luxury look */}
        <svg viewBox="0 0 100 100" className="w-40 h-40 text-amber-500/20 absolute z-0 pointer-events-none transform group-hover:rotate-6 transition-transform duration-700">
          <path d="M50 10 C60 30 70 40 90 45 C70 50 60 60 50 90 C40 60 30 50 10 45 C30 40 40 30 50 10 Z" fill="currentColor" />
          <path d="M50 30 C55 40 60 45 70 47 C60 50 55 55 50 70 C45 55 40 50 30 47 C40 45 45 40 50 30 Z" fill="currentColor" opacity="0.5" />
        </svg>

        {/* Product Jar */}
        <div className="w-32 h-36 bg-gradient-to-b from-[#b45309] to-[#78350f] border-2 border-amber-400 rounded-2xl shadow-2xl p-3 flex flex-col justify-between items-center z-10 relative">
          <span className="text-[7px] text-amber-300 font-sans tracking-widest font-extrabold uppercase">
            FULFEEL
          </span>
          <div className="w-6 h-px bg-amber-400 my-0.5" />

          <div className="text-center">
            <h4 className="text-white text-[10px] font-serif font-black uppercase leading-none tracking-wide">
              Gold Beauty
            </h4>
            <p className="text-[7px] text-amber-300 font-sans uppercase font-bold tracking-widest mt-0.5">
              Cream
            </p>
          </div>

          <div className="w-full bg-black/60 text-amber-400 text-[6px] font-sans font-bold uppercase text-center py-1 rounded border border-amber-400/30 tracking-wider">
            Premium Whitening
          </div>
        </div>
      </div>

      {/* Right Side Details */}
      <div className="flex-1 space-y-4 md:pl-4 z-10">
        <span className="text-[9px] font-sans font-black tracking-[0.2em] text-amber-500 block uppercase">
          Luxury Skincare Campaign
        </span>

        <h3 className="text-2xl md:text-3xl font-serif text-white font-bold leading-tight">
          Nourish Your Skin, <br />
          <span className="text-amber-500 italic font-light">Glow With Confidence</span>
        </h3>

        <p className="text-stone-300 text-xs md:text-sm font-serif leading-relaxed max-w-sm">
          Experience the synergistic blend of organic saffron threads, rose oil, and advanced skin-smoothing lipids. Non-greasy luxury in every jar.
        </p>

        {/* UP TO GET 30% OFF Campaign circular logo */}
        <div className="flex items-center gap-4 pt-2">
          <div className="w-16 h-16 rounded-full border-2 border-amber-500 bg-amber-500/10 flex flex-col items-center justify-center text-center p-1 shadow-lg drop-shadow-[0_0_8px_rgba(245,158,11,0.3)] shrink-0 animate-pulse">
            <span className="text-[6px] text-stone-300 font-sans uppercase tracking-wider leading-none">UP TO Get</span>
            <span className="text-xs font-sans font-black text-amber-400 leading-none">30% OFF</span>
          </div>
          <div className="text-stone-400 text-xs">
            <p className="font-bold text-white uppercase text-[10px]">Limited-Time Event</p>
            <p className="text-[11px]">Free global delivery on orders exceeding $50.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// 7. PureGlow Skincare Poster Ad
function DropperMinimalComponent() {
  return (
    <div className="w-full h-full min-h-[500px] bg-[#f2f1ed] text-stone-900 p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-8 rounded-2xl shadow-2xl border border-stone-200 overflow-y-auto select-none text-left relative bg-[linear-gradient(to_right,#e4e3df_1px,transparent_1px),linear-gradient(to_bottom,#e4e3df_1px,transparent_1px)] bg-[size:20px_20px]">
      {/* TTT Creative Round Stamp on Top Right */}
      <div className="absolute top-6 right-6 w-14 h-14 rounded-full border border-stone-400/40 bg-white/80 flex flex-col items-center justify-center text-center p-1 shadow-sm z-20">
        <span className="text-[7px] text-stone-400 font-sans tracking-wide leading-none uppercase">Creative</span>
        <span className="text-xs font-serif font-black text-stone-700 leading-none my-0.5">TTT</span>
        <span className="text-[6px] text-stone-400 font-sans tracking-widest leading-none uppercase">Studio</span>
      </div>

      {/* Left Side Content */}
      <div className="flex-1 space-y-4 md:pr-4 z-10">
        <span className="text-[9px] font-sans font-bold tracking-[0.25em] text-stone-500 block uppercase">
          Pure & Organic Science
        </span>

        <h3 className="text-3xl md:text-4xl font-serif text-stone-950 font-extrabold tracking-tight">
          PureGlow <br />
          <span className="italic font-light font-serif text-stone-700">Skincare</span>
        </h3>

        <h4 className="text-xs md:text-sm font-sans font-bold text-stone-600 tracking-wider uppercase italic">
          "Love your skin, Love our care."
        </h4>

        <p className="text-xs md:text-sm text-stone-600 leading-relaxed max-w-sm font-serif">
          Elevate your skincare with pure, plant-based ingredients. Glow naturally every day!
        </p>

        <div className="pt-2 flex gap-4 text-[10px] font-sans text-stone-500 font-bold uppercase tracking-wider">
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-stone-500" />
            <span>100% Vegan</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-stone-500" />
            <span>Paraben Free</span>
          </div>
        </div>
      </div>

      {/* Right Side: Hand Holding Three Dropper Bottles Visual Mockup */}
      <div className="w-56 h-64 bg-white/40 border border-stone-300/40 rounded-3xl shadow-lg p-4 flex flex-col items-center justify-center shrink-0 relative overflow-hidden group">
        <div className="absolute top-12 left-12 w-28 h-28 bg-[#c4d6c7]/30 rounded-full blur-2xl" />

        {/* CSS/SVG representation of Three Dropper Bottles */}
        <div className="flex gap-2.5 items-end relative z-10 transform group-hover:translate-y-[-4px] transition-transform duration-500">

          {/* Yellow Serum Bottle */}
          <div className="flex flex-col items-center">
            {/* Pipette topper */}
            <div className="w-3 h-5 bg-[#b45309] rounded-t-sm" />
            <div className="w-1.5 h-3 bg-stone-300" />
            {/* Glass body */}
            <div className="w-8 h-20 bg-amber-100/90 border border-amber-300 rounded-b-md shadow-md p-1.5 flex flex-col justify-between items-center">
              <div className="w-full h-1 bg-amber-400 rounded-full" />
              <span className="text-[5px] font-sans font-bold text-amber-800 leading-none tracking-widest">GLOW</span>
              <div className="w-4 h-4 rounded-full bg-amber-400" />
            </div>
          </div>

          {/* White Dropper Bottle */}
          <div className="flex flex-col items-center transform scale-110 translate-y-[-5px]">
            {/* Pipette topper */}
            <div className="w-3.5 h-5 bg-stone-700 rounded-t-sm" />
            <div className="w-1.5 h-3.5 bg-stone-300" />
            {/* Glass body */}
            <div className="w-9 h-22 bg-white/95 border border-stone-300 rounded-b-md shadow-lg p-1.5 flex flex-col justify-between items-center">
              <div className="w-full h-1.5 bg-stone-400 rounded-full" />
              <span className="text-[5px] font-sans font-black text-stone-800 leading-none tracking-wider uppercase">PureGlow</span>
              <div className="w-5 h-5 rounded-full border border-stone-300 bg-stone-50" />
            </div>
          </div>

          {/* Blue Serum Bottle */}
          <div className="flex flex-col items-center">
            {/* Pipette topper */}
            <div className="w-3 h-5 bg-stone-800 rounded-t-sm" />
            <div className="w-1.5 h-3 bg-stone-300" />
            {/* Glass body */}
            <div className="w-8 h-20 bg-cyan-100/90 border border-cyan-300 rounded-b-md shadow-md p-1.5 flex flex-col justify-between items-center">
              <div className="w-full h-1 bg-cyan-400 rounded-full" />
              <span className="text-[5px] font-sans font-bold text-cyan-800 leading-none tracking-widest">AQUA</span>
              <div className="w-4 h-4 rounded-full bg-cyan-400" />
            </div>
          </div>
        </div>

        <span className="text-[8px] font-mono tracking-widest text-stone-500 font-bold uppercase mt-5 block z-10 text-center">
          Dermatologically Tested
        </span>
      </div>
    </div>
  );
}

// 8. Sign2Speech ML: Authentication Gateway
function S2sAuthComponent() {
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("admin123");
  const [isEstablishing, setIsEstablishing] = useState(false);

  const handleEstablish = () => {
    setIsEstablishing(true);
    setTimeout(() => {
      setIsEstablishing(false);
      alert("Session active! S2S WebSocket connection initialized.");
    }, 1200);
  };

  return (
    <div className="w-full h-full min-h-[500px] bg-[#090b10] text-cyan-400 p-6 md:p-8 flex flex-col justify-between border-2 border-cyan-950 rounded-2xl shadow-2xl overflow-y-auto select-none font-mono text-left relative">
      {/* Glow shadow grids */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#000_1px,transparent_1px),linear-gradient(to_bottom,#000_1px,transparent_1px)] bg-[size:24px_24px] opacity-20 pointer-events-none" />

      {/* Cyberpunk Header */}
      <div className="text-center z-10 py-4">
        <div className="inline-block border-2 border-cyan-400 px-6 py-2.5 bg-cyan-950/40 rounded-lg shadow-[0_0_15px_rgba(34,211,238,0.2)]">
          <h3 className="text-xl md:text-2xl font-black text-white tracking-[0.25em] font-mono leading-none">
            SIGN TO_SPEECH
          </h3>
        </div>
      </div>

      {/* Authenticate Panel */}
      <div className="max-w-sm mx-auto w-full bg-black/80 border border-cyan-900/60 p-6 rounded-xl space-y-4 shadow-xl z-10 relative">
        <div className="border-b border-cyan-950 pb-2.5">
          <h4 className="text-xs font-bold text-white tracking-widest uppercase">Authenticate</h4>
          <p className="text-[9px] text-cyan-500/60 mt-0.5 font-sans">Establish secure websocket tunnel</p>
        </div>

        <div className="space-y-1.5">
          <label className="text-[9px] uppercase tracking-wider text-cyan-500/80">Username</label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full bg-black border border-cyan-950 text-cyan-200 text-[11px] px-3 py-2 rounded focus:outline-none focus:border-cyan-500 font-mono transition-colors shadow-inner"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-[9px] uppercase tracking-wider text-cyan-500/80">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-black border border-cyan-950 text-cyan-200 text-[11px] px-3 py-2 rounded focus:outline-none focus:border-cyan-500 font-mono transition-colors shadow-inner"
          />
        </div>

        <button
          onClick={handleEstablish}
          disabled={isEstablishing}
          className="w-full bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/40 hover:border-cyan-400 text-white font-extrabold text-[10px] py-2.5 rounded transition-all tracking-widest uppercase cursor-pointer shadow-[0_0_10px_rgba(6,182,212,0.15)] flex items-center justify-center gap-2"
        >
          {isEstablishing ? (
            <span className="w-3 h-3 rounded-full border-2 border-t-transparent border-white animate-spin" />
          ) : (
            "ESTABLISH_SESSION"
          )}
        </button>

        <p className="text-[9px] text-cyan-600/60 text-center pt-2 border-t border-cyan-950/40">
          default: admin / admin123
        </p>
      </div>

      <div className="text-[8px] text-cyan-500/40 text-center z-10 pt-4 border-t border-cyan-950/20">
        SYSTEM ENGINE STATE: AUTH_REQUIRED
      </div>
    </div>
  );
}

// 9. Sign2Speech ML: Stream Monitor (Initializing)
function S2sStreamComponent() {
  const [isInitializing, setIsInitializing] = useState(true);

  return (
    <div className="w-full h-full min-h-[500px] bg-[#090b10] text-[#89AACC] p-5 md:p-6 flex flex-col justify-between border-2 border-cyan-950/40 rounded-2xl shadow-2xl overflow-y-auto select-none font-mono text-left">
      {/* Header status bar */}
      <div className="flex justify-between items-center border-b border-cyan-950/50 pb-2.5 text-[9px] font-sans">
        <div className="flex items-center gap-2 font-mono text-cyan-400">
          <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
          <span>user://admin</span>
        </div>
        <div className="flex gap-2">
          <button className="px-2 py-0.5 bg-cyan-950/40 border border-cyan-900 rounded text-[8px] text-cyan-400 hover:bg-cyan-900 transition-colors cursor-pointer">
            END_SESSION
          </button>
          <button className="px-2 py-0.5 bg-red-950/40 border border-red-900 rounded text-[8px] text-red-400 hover:bg-red-900 transition-colors cursor-pointer">
            LOGOUT
          </button>
        </div>
      </div>

      {/* Main split display */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 my-4 items-stretch">

        {/* Left Video Stream Frame */}
        <div className="md:col-span-7 bg-[#020204] border border-cyan-950 rounded-xl p-4 flex flex-col justify-between aspect-video relative overflow-hidden shadow-inner">
          <div className="absolute top-2 left-2 text-[9px] text-[#89AACC]/60 uppercase tracking-widest flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-yellow-500 animate-pulse" />
            Live MJPEG stream
          </div>

          {/* Large spinner & initializing pipeline details */}
          <div className="my-auto flex flex-col items-center justify-center space-y-3 py-6">
            <div className="w-10 h-10 rounded-full border-2 border-[#89AACC]/20 border-t-cyan-400 animate-spin" />
            <span className="text-[10px] tracking-widest text-cyan-300 font-bold uppercase animate-pulse">
              INITIALIZING_PIPELINE
            </span>
          </div>

          {/* Start Detection bottom panel */}
          <button
            onClick={() => alert("Initiating pipeline model loading...")}
            className="w-full py-2 bg-cyan-950 border border-cyan-500/30 text-white font-bold text-[9px] rounded-lg hover:bg-cyan-900 transition-colors cursor-pointer uppercase tracking-widest"
          >
            START_DETECTION
          </button>
        </div>

        {/* Right Sidebar Panel */}
        <div className="md:col-span-5 bg-[#05060a] border border-cyan-950/60 rounded-xl p-4 flex flex-col justify-between space-y-4">
          {/* Live Phrase Buffer panel */}
          <div className="space-y-1.5">
            <span className="text-[8px] uppercase tracking-wider text-[#89AACC]/60 font-bold block">
              LIVE_PHRASE_BUFFER
            </span>
            <div className="h-10 bg-black/60 border border-cyan-950 rounded p-2 flex items-center">
              <div className="w-1 h-4 bg-cyan-400 animate-pulse" />
            </div>
          </div>

          {/* Idle status indicator */}
          <div className="space-y-1">
            <div className="flex justify-between items-center text-[8px] font-bold">
              <span className="text-cyan-400">● IDLE</span>
              <span className="text-[#89AACC]/40">0%</span>
            </div>
            <div className="w-full h-1.5 bg-cyan-950/50 rounded-full overflow-hidden border border-cyan-900/30">
              <div className="w-0 h-full bg-cyan-400 transition-all duration-300" />
            </div>
            <span className="text-[7px] text-[#89AACC]/40 block uppercase">Confidence</span>
          </div>

          {/* Active sign display */}
          <div className="bg-black/40 border border-cyan-950 rounded-lg p-2 text-center">
            <span className="text-[8px] uppercase text-[#89AACC]/40 block">Active sign</span>
            <span className="text-stone-400 font-bold text-xs uppercase block mt-1">No sign detected</span>
          </div>
        </div>
      </div>

      {/* Footer system indicators */}
      <div className="flex justify-between text-[8px] text-[#89AACC]/40 border-t border-cyan-950/30 pt-2 font-mono">
        <span>MediaPipe Hands • MJPEG • Phrase engine • Session JSON export</span>
        <span>VERSION: v1.0.4</span>
      </div>
    </div>
  );
}

// 10. Sign2Speech ML: Active Hand Landmark Tracking
function S2sDetectComponent() {
  return (
    <div className="w-full h-full min-h-[500px] bg-[#090b10] text-[#89AACC] p-5 md:p-6 flex flex-col justify-between border-2 border-cyan-950/40 rounded-2xl shadow-2xl overflow-y-auto select-none font-mono text-left">
      {/* Header status bar */}
      <div className="flex justify-between items-center border-b border-cyan-950/50 pb-2.5 text-[9px] font-sans">
        <div className="flex items-center gap-2 font-mono text-cyan-400">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>user://admin</span>
        </div>
        <div className="flex gap-2">
          <button className="px-2 py-0.5 bg-cyan-950/40 border border-cyan-900 rounded text-[8px] text-cyan-400 cursor-pointer">
            END_SESSION
          </button>
          <button className="px-2 py-0.5 bg-red-950/40 border border-red-900 rounded text-[8px] text-red-400 cursor-pointer">
            LOGOUT
          </button>
        </div>
      </div>

      {/* Main active display */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 my-4 items-stretch">

        {/* Left Live feed overlaying skeletal markers */}
        <div className="md:col-span-7 bg-[#020204] border border-cyan-950 rounded-xl p-4 flex flex-col justify-between aspect-video relative overflow-hidden shadow-inner">
          <div className="absolute top-2 left-2 text-[9px] text-[#89AACC]/80 uppercase tracking-widest flex items-center gap-1.5 bg-black/60 px-2 py-0.5 rounded border border-cyan-950">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Live webcam stream
          </div>

          {/* Hands overlay tracking representation */}
          <div className="my-auto relative flex items-center justify-center py-4 bg-slate-950/40 border border-emerald-950/30 rounded-lg overflow-hidden">
            {/* Model's Face & Hands Mockup drawing using SVGs */}
            <svg viewBox="0 0 100 60" className="w-full h-full text-orange-400 max-h-[160px]">
              {/* Hand bones lines represent MediaPipe tracking skeleton */}
              <path d="M 50,45 L 53,38 L 57,32 L 62,28 M 53,38 L 58,25 L 63,16 L 66,10 L 68,6 M 57,32 L 66,20 L 72,12 L 76,8 M 62,28 L 72,25 L 78,21 L 82,18" fill="none" stroke="currentColor" strokeWidth="0.8" />
              {/* Colored Keypoints (Joint Dots) */}
              <circle cx="50" cy="45" r="1" fill="#10b981" />
              <circle cx="53" cy="38" r="0.8" fill="#10b981" />
              <circle cx="57" cy="32" r="0.8" fill="#10b981" />
              <circle cx="62" cy="28" r="0.8" fill="#10b981" />
              <circle cx="58" cy="25" r="0.6" fill="#f59e0b" />
              <circle cx="63" cy="16" r="0.6" fill="#f59e0b" />
              <circle cx="66" cy="10" r="0.6" fill="#f59e0b" />
              <circle cx="68" cy="1" r="1" fill="#fff" className="animate-ping" />
              <circle cx="68" cy="6" r="1.2" fill="#ef4444" />
              <circle cx="66" cy="20" r="0.6" fill="#3b82f6" />
              <circle cx="72" cy="12" r="0.6" fill="#3b82f6" />
              <circle cx="76" cy="8" r="1.2" fill="#ef4444" />
              {/* Outline vector face mask skeleton */}
              <ellipse cx="32" cy="28" rx="10" ry="14" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="0.5" />
              {/* Landmarks text */}
              <text x="32" y="52" textAnchor="middle" fontSize="3" fill="#89AACC" opacity="0.6" fontFamily="monospace">
                TRACKING ACTIVE [LANDMARKS: 21]
              </text>
            </svg>
          </div>

          {/* Stop Detection button */}
          <button
            onClick={() => alert("Pipeline stopped successfully.")}
            className="w-full py-2 bg-red-950/80 border border-red-500/30 text-white font-bold text-[9px] rounded-lg hover:bg-red-900 transition-colors cursor-pointer uppercase tracking-widest"
          >
            STOP_DETECTION
          </button>
        </div>

        {/* Right Sidebar Panel */}
        <div className="md:col-span-5 bg-[#05060a] border border-cyan-950/60 rounded-xl p-4 flex flex-col justify-between space-y-4">
          {/* Live Phrase Buffer panel showing Hello */}
          <div className="space-y-1.5">
            <span className="text-[8px] uppercase tracking-wider text-[#89AACC]/60 font-bold block">
              LIVE_PHRASE_BUFFER
            </span>
            <div className="h-14 bg-black border border-cyan-950 rounded p-3 flex items-center justify-between">
              <span className="text-white font-black text-xl tracking-wide uppercase">
                Hello
              </span>
              <div className="w-1 h-5 bg-cyan-400 animate-pulse" />
            </div>
          </div>

          {/* Active status indicator showing 94% */}
          <div className="space-y-1">
            <div className="flex justify-between items-center text-[8px] font-bold">
              <span className="text-emerald-400">● LIVE_STREAM</span>
              <span className="text-emerald-300">94%</span>
            </div>
            <div className="w-full h-1.5 bg-cyan-950/50 rounded-full overflow-hidden border border-cyan-900/30">
              <div className="w-[94%] h-full bg-emerald-400 transition-all duration-300" />
            </div>
            <span className="text-[7px] text-[#89AACC]/40 block uppercase">Confidence</span>
          </div>

          {/* Active sign display */}
          <div className="bg-black/60 border-2 border-emerald-950 rounded-lg p-3 text-center shadow-[0_0_10px_rgba(16,185,129,0.05)]">
            <span className="text-[8px] uppercase text-[#89AACC]/40 block">Active sign</span>
            <span className="text-emerald-300 font-extrabold text-xl tracking-wider uppercase block mt-1 drop-shadow-[0_0_4px_rgba(52,211,153,0.3)]">
              Hello
            </span>
          </div>
        </div>
      </div>

      {/* Footer system indicators */}
      <div className="flex justify-between text-[8px] text-[#89AACC]/40 border-t border-cyan-950/30 pt-2 font-mono">
        <span>MediaPipe Hands • MJPEG • Phrase engine • Session JSON export</span>
        <span>VERSION: v1.0.4</span>
      </div>
    </div>
  );
}

// 11. Sign2Speech ML: Session Intelligence Report logs
function S2sReportComponent() {
  return (
    <div className="w-full h-full min-h-[500px] bg-[#07070a] text-stone-300 p-5 md:p-6 flex flex-col justify-between border-2 border-stone-800 rounded-2xl shadow-2xl overflow-y-auto select-none font-mono text-left">
      {/* Header bar */}
      <div className="flex justify-between items-center border-b border-stone-850 pb-2.5">
        <span className="text-[11px] text-stone-200 font-black tracking-widest uppercase">
          SIG SESSION_REPORT
        </span>
        <button className="px-3 py-1 bg-stone-900 border border-stone-800 rounded text-[8px] font-bold uppercase hover:bg-stone-800 transition-colors cursor-pointer text-white">
          LOGIN
        </button>
      </div>

      {/* Session Intelligence Stats Grid */}
      <div className="grid grid-cols-4 gap-3 my-4">
        {[
          { label: "Version val", val: "211.7x" },
          { label: "Total users", val: "23" },
          { label: "Total phrases", val: "21" },
          { label: "Avg confidence", val: "0.7728" }
        ].map((card, i) => (
          <div key={i} className="bg-stone-950 border border-stone-850 p-2.5 rounded-lg text-left">
            <span className="text-[7px] text-stone-500 uppercase tracking-wider block">{card.label}</span>
            <span className="text-xs font-black text-white block mt-1">{card.val}</span>
          </div>
        ))}
      </div>

      {/* Phrase History Table from PDF Logs */}
      <div className="flex-grow my-2">
        <span className="text-[8px] font-bold text-stone-400 block mb-2 uppercase tracking-wider border-b border-stone-850 pb-1">
          Phrase history
        </span>
        <div className="overflow-x-auto max-h-[220px] overflow-y-auto pr-1">
          <table className="w-full text-left text-[9px] border-collapse leading-relaxed">
            <thead>
              <tr className="border-b border-stone-850 text-stone-500 uppercase text-[7px] font-bold">
                <th className="pb-1">Timestamp</th>
                <th className="pb-1">Detected Phrase / Letter</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-900 text-stone-300 text-[9px]">
              {[
                { time: "2024-04-18 17:33:10", text: "cat" },
                { time: "2024-04-18 17:33:40", text: "cat" },
                { time: "2024-04-18 17:33:52", text: "cat" },
                { time: "2024-04-18 17:34:21", text: "done" },
                { time: "2024-04-18 17:34:27", text: "done" },
                { time: "2024-04-18 17:34:29", text: "done" },
                { time: "2024-04-18 17:34:35", text: "l" },
                { time: "2024-04-18 17:34:50", text: "o" },
                { time: "2024-04-18 17:34:52", text: "h" },
                { time: "2024-04-18 17:34:53", text: "h" },
                { time: "2024-04-18 17:34:54", text: "h" },
                { time: "2024-04-18 17:34:55", text: "h" },
                { time: "2024-04-18 17:34:57", text: "y" },
                { time: "2024-04-18 17:34:59", text: "y" },
                { time: "2024-04-18 17:35:01", text: "y" }
              ].map((row, i) => (
                <tr key={i} className="hover:bg-stone-900/40">
                  <td className="py-1 text-stone-500 font-mono text-[8px]">{row.time}</td>
                  <td className="py-1 font-sans font-extrabold text-cyan-400">{row.text}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Footer log specs */}
      <div className="pt-2 border-t border-stone-850 text-[7px] text-stone-500 flex justify-between font-mono mt-2">
        <span>Query: SELECT * FROM chronological_phrase_buffer_history</span>
        <span>Records: 15 active entries</span>
      </div>
    </div>
  );
}

// 12. Learning Experiments: Mood Music & Quotes Selector
function MoodRecommenderComponent() {
  const [mood, setMood] = useState<"happy" | "sad" | "motivated" | "stressed" | null>(null);

  const getMoodContent = () => {
    switch (mood) {
      case "happy":
        return {
          emoji: "😊",
          quote: "Happiness is not something ready-made. It comes from your own actions. – Dalai Lama",
          songs: [
            "Happy by Pharrell Williams",
            "Can't Stop the Feeling! by Justin Timberlake",
            "Walking on Sunshine by Katrina and the Waves",
            "Uptown Funk by Mark Ronson ft. Bruno Mars"
          ]
        };
      case "stressed":
        return {
          emoji: "🧘",
          quote: "You must do the thing you think you cannot do. – Eleanor Roosevelt",
          songs: [
            "Weightless by Marconi Union",
            "River by Joni Mitchell",
            "Breathe Me by Sia",
            "The Night We Met by Lord Huron"
          ]
        };
      case "sad":
        return {
          emoji: "🌧️",
          quote: "Tears are words that need to be written. — Paulo Coelho",
          songs: [
            "Coldplay — Fix You",
            "Yesterday — The Beatles",
            "Someone Like You — Adele",
            "Skinny Love — Bon Iver"
          ]
        };
      case "motivated":
        return {
          emoji: "🔥",
          quote: "The only way to do great work is to love what you do. — Steve Jobs",
          songs: [
            "Survivor — Eye of the Tiger",
            "Lose Yourself — Eminem",
            "Remember the Name — Fort Minor",
            "Stronger — Kanye West"
          ]
        };
      default:
        return null;
    }
  };

  const current = getMoodContent();

  return (
    <div className="w-full h-full min-h-[500px] bg-slate-50 text-slate-900 p-6 md:p-8 flex flex-col justify-between border border-slate-200 rounded-2xl shadow-2xl overflow-y-auto select-none bg-gradient-to-b from-white to-slate-50/50 text-center relative font-sans">

      {/* Decorative framing */}
      <div className="max-w-md mx-auto w-full space-y-6 my-auto">

        {/* Header Title */}
        <div className="space-y-1">
          <h3 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">
            Mood Music & Quotes
          </h3>
          <p className="text-xs text-slate-500 font-medium">
            Find the perfect music and inspiration for your mood
          </p>
        </div>

        {/* Emotion Pills Selector */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 max-w-sm mx-auto">
          {[
            { id: "happy", label: "Happy", bg: "bg-blue-600 hover:bg-blue-700 text-white" },
            { id: "sad", label: "Sad", bg: "bg-blue-600 hover:bg-blue-700 text-white" },
            { id: "motivated", label: "Motivated", bg: "bg-blue-600 hover:bg-blue-700 text-white" },
            { id: "stressed", label: "Stressed", bg: "bg-blue-600 hover:bg-blue-700 text-white" }
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setMood(item.id as any)}
              className={`py-2 px-3 text-[11px] md:text-xs font-semibold rounded-full tracking-wide transition-all shadow-sm cursor-pointer ${mood === item.id
                ? "bg-slate-900 text-white scale-105"
                : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Dynamic Inner Container displaying Active state */}
        <AnimatePresence mode="wait">
          {current ? (
            <motion.div
              key={mood}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="bg-white border border-slate-100 p-5 rounded-2xl shadow-lg space-y-4 text-center max-w-sm mx-auto"
            >
              {/* Animated/Pulse Emoji representative */}
              <div className="text-4xl filter drop-shadow-md">
                {current.emoji}
              </div>

              {/* Dynamic Quote */}
              <p className="text-xs md:text-sm text-slate-700 font-serif leading-relaxed italic px-2">
                "{current.quote}"
              </p>

              {/* Playlist recommendations section */}
              <div className="space-y-2 pt-2 border-t border-slate-100 text-left">
                <span className="text-[9px] uppercase tracking-wider font-extrabold text-slate-400 block text-center">
                  Song Recommendations:
                </span>

                <div className="space-y-1.5 font-sans font-semibold text-xs text-blue-600 text-center">
                  {current.songs.map((song, i) => (
                    <p key={i} className="hover:underline cursor-pointer">
                      {song}
                    </p>
                  ))}
                </div>
              </div>

              {/* Close Button Inside Card */}
              <button
                onClick={() => setMood(null)}
                className="mt-2 text-[10px] text-slate-400 hover:text-slate-600 font-bold uppercase transition-colors tracking-widest cursor-pointer"
              >
                Close / Reset
              </button>
            </motion.div>
          ) : (
            <div className="py-8 bg-slate-50/50 border border-dashed border-slate-200 rounded-2xl max-w-sm mx-auto text-slate-400 text-xs">
              Select one of the emotion pill buttons above to load personalized quotes and songs.
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// ==========================================
// STATIC DATA FOR CURIOSITY GALLERY & SKILL DETAILS
// ==========================================
const galleryCards = [
  {
    id: 1,
    title: "Creative Layout Design",
    caption: "Elegant Interfaces",
    category: "UI/UX Design",
    image: "\tahoora-tabassum-abubakar-portfolio (1)\public\creative\Screenshot_1-7-2026_1221_.jpeg",
    desc: "A collection of interfaces and academic visual presentations exploring complex layouts and user interactions.",
    images: [
      {
        id: "inf",
        title: "The Man Who Knew Infinity (2015)",
        subtitle: "Film Review & Scholarly Poster",
        caption: "Designed with vintage academic borders, double-rule partitions, and an elegant editorial dual-column typographic system.",
        type: "poster-inf"
      },
      {
        id: "comm",
        title: "Mass Communication Through English",
        subtitle: "Project Brochure Layout",
        caption: "Deep royal-purple aesthetic displaying structural components: Film Review, Blog Post, and Quora interviews.",
        type: "poster-comm"
      }
    ]
  },
  {
    id: 2,
    title: "Product Posters",
    caption: "Commercial Designs",
    category: "Product Visual Design",
    image: "",
    desc: "Premium cosmetic brand advertising and product packaging layouts balancing bold branding with clean white space.",
    images: [
      {
        id: "gold1",
        title: "Gold Beauty Cream - Luminous Rose Edition",
        subtitle: "Luxury Skincare Poster",
        caption: "Warm golden background showcasing organic rose aesthetics, paired with elegant serif logotypes.",
        type: "cream-rose"
      },
      {
        id: "gold2",
        title: "Gold Beauty Cream - Product Spotlight",
        subtitle: "30% Off Commercial Poster",
        caption: "High-contrast advertising billboard featuring the physical cream jar alongside a bold promotional offer.",
        type: "cream-spotlight"
      },
      {
        id: "glow3",
        title: "PureGlow Skincare - Love Your Skin",
        subtitle: "Minimalist Dropper Display",
        caption: "Clean grid layout with realistic cosmetic dropper bottles illustrating modern plant-based dermatological care.",
        type: "dropper-minimal"
      }
    ]
  },
  {
    id: 3,
    title: "Sign2Speech ML System",
    caption: "Computer Vision UI",
    category: "AI & ML",
    image: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=800&q=80",
    desc: "Technical screenshots, coordinate maps, and session logs from the real-time Sign Language recognition platform.",
    images: [
      {
        id: "s2s-auth",
        title: "Sign2Speech Authentication Gateway",
        subtitle: "Cyber-Security Portal",
        caption: "Glow-accented login console interface featuring mono input fields and secure credential validations.",
        type: "s2s-auth"
      },
      {
        id: "s2s-stream",
        title: "Sign2Speech Live Stream Monitor",
        subtitle: "MJPEG Video Pipeline",
        caption: "High-performance camera monitoring panel waiting to establish raw gesture capture pipelines.",
        type: "s2s-stream"
      },
      {
        id: "s2s-detect",
        title: "Active Hand Landmark Tracking",
        subtitle: "Live OpenCV Frame",
        caption: "Real-time hand skeleton keypoints and gesture connections mapped over camera feed tracking 'Hello' with 91% confidence.",
        type: "s2s-detect"
      },
      {
        id: "s2s-report",
        title: "Session Intelligence Analytics",
        subtitle: "Cron logs & reports database",
        caption: "Tabular analytical database summarizing total sessions, prediction confidences, and chronological detection logs.",
        type: "s2s-report"
      }
    ]
  },
  {
    id: 4,
    title: "Open Source Journey",
    caption: "DBpedia Client",
    category: "Open Source",
    image: "https://images.unsplash.com/photo-1618401471353-b98aedd07871?auto=format&fit=crop&w=800&q=80",
    desc: "Contributing Python client tools and automation scripts to the DBpedia open-source organization and tracking repo commits.",
    images: [
      {
        id: "os-dbpedia",
        title: "DBpedia Databus Python SDK",
        subtitle: "Dataset Metadata CLI",
        caption: "Designing high-performance python clients, resolving issues, and documenting package schemas for global contributors.",
        type: "os-dbpedia"
      }
    ]
  },
  {
    id: 5,
    title: "Achievements & Recognition",
    caption: "Academic Credentials",
    category: "Poster Design",
    image: "https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=800&q=80",
    desc: "Earning regional recognition, project proposals approvals, and certificates in prestigious computational and English-language Olympiad competitions.",
    images: [
      {
        id: "gsoc-proposal",
        title: "GSoC'26 Project Proposal",
        subtitle: "DBpedia: Databus-python-client",
        caption: "Official Google Summer of Code project proposal cover page outlining project details, databases client details, and contact info.",
        type: "gsoc-proposal"
      },
      {
        id: "cert-neto",
        title: "National English Talent Olympiad (NETO)",
        subtitle: "First Class Merit Certificate",
        caption: "Official academic certificate of merit awarded to Tahoora Tabassum in 2020 by Indian Talent Olympiad.",
        type: "cert-neto"
      },
      {
        id: "cert-iof",
        title: "International English Olympiad (IOF)",
        subtitle: "Certificate of Participation",
        caption: "Awarded to Tahoora Tabassum AbuBakar by International Olympiad Foundation in Std VII.",
        type: "cert-iof"
      }
    ]
  },
  {
    id: 6,
    title: "Just for Fun",
    caption: "Mood Music & Quotes App",
    category: "Digital Content Creation",
    image: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=800&q=80",
    desc: "Developing playful micro-apps and tools, such as the Mood Music & Quotes recommender system, combining interface design with state routing.",
    images: [
      {
        id: "mood-select",
        title: "Mood Music & Quotes Selector",
        subtitle: "Pastel Emotion Console",
        caption: "A sleek dashboard with interactive buttons (Happy, Sad, Motivated, Stressed) designed to curate personalized content.",
        type: "mood-select"
      },
      {
        id: "mood-happy",
        title: "Dalai Lama Wisdom & Playlist",
        subtitle: "Happy Vibe Recommendations",
        caption: "Displays inspirational quotes alongside dynamic music player recommendations (e.g. Pharrell Williams - Happy).",
        type: "mood-happy"
      },
      {
        id: "mood-stressed",
        title: "Eleanor Roosevelt Wisdom & Ambient",
        subtitle: "De-stress Soundscapes",
        caption: "A soothing deep slate interface displaying calming quotes and low-latency relaxation music suggestions.",
        type: "mood-stressed"
      }
    ]
  }
];

const skillDetails: Record<string, { desc: string; usage: string; badge: string }> = {
  "Python": {
    desc: "Primary language for computational engineering, data modeling, and scripting.",
    usage: "Used to develop the core sign detection pipeline and coordinates dataset analyzer for Sign2Speech.",
    badge: "Computer Vision Core"
  },
  "Java": {
    desc: "Object-oriented program architecting and standard modular application engineering.",
    usage: "Explored during core academic computer science coursework, mastering robust systems architecture.",
    badge: "OOD Systems"
  },
  "C": {
    desc: "Low-level structural programming, manual memory mapping, and compiler fundamentals.",
    usage: "Studied to understand CPU execution stacks, pointers, and memory-constrained structures.",
    badge: "System Metal"
  },
  "PHP": {
    desc: "Server-side relational scripting and legacy database backend connectivity.",
    usage: "Built custom secure web scripts connecting to relational databanks in academic team projects.",
    badge: "Server Operations"
  },
  "OpenCV": {
    desc: "Real-time computer vision operations, video frame rendering, and matrices processing.",
    usage: "Processed incoming live webcam matrices to isolate, filter, and threshold sign gesture boundaries.",
    badge: "Image Engine"
  },
  "MediaPipe": {
    desc: "High-performance framework for hand tracking, face mesh, and skeletal landmark mapping.",
    usage: "Extracted 21 precise 3D spatial coordinate points from hand joints for real-time model inputs.",
    badge: "Landmarks Solver"
  },
  "Scikit-Learn": {
    desc: "Statistical machine learning, classifiers training, data splitters, and feature scalers.",
    usage: "Trained Random Forest and SVM models on the landmark datasets, achieving high validation metrics.",
    badge: "Classifier Stack"
  },
  "Machine Learning": {
    desc: "Study of data categorization, cross-validation, feature weights, and loss parameters optimization.",
    usage: "Applied model parameter training and dataset curation to reduce sign detection latency.",
    badge: "AI Modeling"
  },
  "Computer Vision": {
    desc: "Real-time video tracking, contours extraction, spatial orientation, and visual analytics.",
    usage: "Implemented low-latency tracking to map raw camera feeds into responsive accessibility actions.",
    badge: "Visual Tracking"
  },
  "Flask": {
    desc: "Micro web framework for serving high-performance Python REST endpoints.",
    usage: "Created local computer vision prediction services serving hand landmark inputs to dashboard.",
    badge: "REST Services"
  },
  "PostgreSQL": {
    desc: "Enterprise-grade relational database management system with advanced indexing.",
    usage: "Architected custom tables with referential integrity to store analytics and user activity logs.",
    badge: "Relational Storage"
  },
  "MySQL": {
    desc: "High-performance relational database with robust clustering and clean query execution.",
    usage: "Constructed databases for college administration worksheets and inventory tracking systems.",
    badge: "Structured DB"
  },
  "Linux": {
    desc: "Server management, command-line automation, shell scripting, and local environment configs.",
    usage: "Engineered local developer sandboxes, automated package managers, and configured shell scripts.",
    badge: "OS Terminal"
  },
  "Figma": {
    desc: "Vector UI design, high-fidelity responsive layout prototypes, interactive components, and spacing grids.",
    usage: "Crafted the entire design architecture, visual layouts, and color palettes for this portfolio.",
    badge: "Interface Master"
  },
  "UI/UX Design": {
    desc: "Applying visual hierarchy, custom grids, wireframing, high-fidelity mockups, and intuitive user experiences.",
    usage: "Crafted clean, accessible interface designs for Sign2Speech and the Mood Music platform, focusing on seamless user flows.",
    badge: "User Journeys"
  },
  "Poster Design": {
    desc: "Composition grids, typographic pairings, vector artwork, and marketing communication assets.",
    usage: "Designed a collection of professional promotional skincare posters with clean editorial layout hierarchies.",
    badge: "Marketing Assets"
  },
  "Product Visual Design": {
    desc: "Translating digital concepts into highly polished product mockups, layouts, and brand visual identities.",
    usage: "Engineered elegant cosmetic brand packaging visuals, combining minimalist product images and premium typography.",
    badge: "Brand Aesthetics"
  },
  "Digital Content Creation": {
    desc: "Creating professional promotional visuals, social media creatives, academic reports, and interactive layouts.",
    usage: "Produced various digital promotional assets and structured reports during academic and Earn & Learn activities.",
    badge: "Creative Media"
  },
  "Git": {
    desc: "Distributed version control system, branching strategies, and commit log records.",
    usage: "Managed daily workspace revisions, code merges, rollbacks, and code reviews.",
    badge: "Source Engine"
  },
  "GitHub": {
    desc: "Collaborative repository hosting, code reviews, documentation wikis, and issue tracking.",
    usage: "Maintained active repositories, customized workspace integrations, and detailed project readmes.",
    badge: "Social Code"
  },
  "Open Source": {
    desc: "Collaborating with global maintainers, documenting architectures, and fixing codebases.",
    usage: "Contributed structural metadata corrections and documentation enhancements to DBpedia.",
    badge: "Global Community"
  },
  "Automation": {
    desc: "Developing local automation flows, task runners, cron systems, and dev scripts.",
    usage: "Configured build pipelines and local workspace tasks to streamline creative work.",
    badge: "Workflow Speed"
  },
  "Problem Solving": {
    desc: "Isolating runtime faults, debugging call stacks, and designing robust data patterns.",
    usage: "Deconstructed complex accessibility problems to build functional real-world solutions.",
    badge: "Root-Cause Solver"
  }
};

// ==========================================
// LOADING SCREEN COMPONENT
// ==========================================
function LoadingScreen({ onComplete }: { onComplete: () => void }) {
  const [count, setCount] = useState(0);
  const [wordIndex, setWordIndex] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);

  const words = ["Question", "Explore", "Experiment", "Build", "Evolve"];

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = 0.5;
    }
  }, []);

  // Smooth count from 0 to 100 in 2700ms (approx 27ms per increment)
  useEffect(() => {
    let current = 0;
    const interval = setInterval(() => {
      if (current < 100) {
        current += 1;
        setCount(current);
      } else {
        clearInterval(interval);
        setTimeout(() => {
          onComplete();
        }, 400); // Wait 400ms before fading out
      }
    }, 27);
    return () => clearInterval(interval);
  }, [onComplete]);

  // Rotate words every 900ms
  useEffect(() => {
    const wordInterval = setInterval(() => {
      setWordIndex(prev => (prev + 1) % words.length);
    }, 900);
    return () => clearInterval(wordInterval);
  }, [words.length]);

  return (
    <div className="fixed inset-0 z-[9999] bg-bg flex flex-col justify-between p-8 md:p-12 overflow-hidden select-none">
      {/* Immersive Video Background */}
      <div className="absolute inset-0 z-0 opacity-15 pointer-events-none">
        <video
          ref={videoRef}
          src="https://res.cloudinary.com/gslo0s2r/video/upload/v1782895733/Boy_touches_glowing_fish_202606301955_spatmf.mp4"
          autoPlay
          muted
          loop
          playsInline
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/40"></div>
      </div>

      {/* Top Left Label */}
      <div className="relative z-10 flex flex-col gap-1">
        <span className="text-[10px] md:text-xs tracking-[0.3em] text-muted uppercase font-semibold">
          PORTFOLIO '26
        </span>
        <span className="text-[9px] text-muted/50 uppercase">
          Version 4.2.0 — Stable
        </span>
      </div>

      {/* Center Content: Cycle words */}
      <div className="relative z-10 flex-grow flex items-center justify-center">
        <AnimatePresence mode="wait">
          <motion.h2
            key={words[wordIndex]}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 0.85, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="text-4xl md:text-6xl lg:text-7xl font-display italic text-text-primary/85 text-center"
          >
            {words[wordIndex]}
          </motion.h2>
        </AnimatePresence>
      </div>

      {/* Bottom Content: Counter & Progress */}
      <div className="relative z-10 w-full flex flex-col gap-6">
        <div className="flex justify-between items-end">
          <div className="flex flex-col gap-1 text-[10px] uppercase tracking-widest text-muted">
            <span>Loading Experience</span>
            <span>Optimizing Assets</span>
          </div>
          <div className="text-7xl md:text-8xl lg:text-9xl font-display font-light tabular-nums opacity-20 select-none">
            {String(count).padStart(3, "0")}
          </div>
        </div>

        {/* Bottom Progress Bar */}
        <div className="w-full h-[3px] bg-stroke/50 relative overflow-hidden rounded-full">
          <div
            className="h-full accent-gradient transition-transform duration-75 ease-out rounded-full"
            style={{
              transform: `scaleX(${count / 100})`,
              transformOrigin: 'left',
              boxShadow: '0 0 12px rgba(137,170,204,.6)'
            }}
          />
        </div>
      </div>
    </div>
  );
}

// ==========================================
// ANIMATED COUNTER COMPONENT
// ==========================================
function AnimatedCounter({ value, suffix = "" }: { value: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const [isIntersecting, setIsIntersecting] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsIntersecting(true);
        }
      },
      { threshold: 0.1 }
    );
    if (ref.current) {
      observer.observe(ref.current);
    }
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isIntersecting) return;
    let start = 0;
    const end = value;
    if (start === end) return;
    const duration = 1500;
    const stepTime = Math.max(Math.floor(duration / end), 15);

    const timer = setInterval(() => {
      start += 1;
      setCount(start);
      if (start >= end) {
        clearInterval(timer);
      }
    }, stepTime);

    return () => clearInterval(timer);
  }, [isIntersecting, value]);

  return (
    <span ref={ref} className="tabular-nums">
      {count}{suffix}
    </span>
  );
}

// ==========================================
// PHILOSOPHY SECTION COMPONENT
// ==========================================
function PhilosophySection() {
  const containerRef = useRef<HTMLDivElement>(null);

  // We use scroll scrollYProgress over the section to reveal words gracefully
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"]
  });

  const headlineWords = [
    "I",
    "don't",
    "learn",
    "because",
    "I",
    "know.",
    "I",
    "learn",
    "because",
    "I",
    "wonder."
  ];

  const paragraphs = [
    "I've never believed that someone has to be completely prepared before beginning.",
    "Every meaningful thing I've built started with a single question:",
    "\"What happens if I try?\"",
    "That question led me into open source, computer vision, interface design, and accessibility.",
    "Each project became another way to learn—not after I was ready, but by becoming ready through building."
  ];
  const paragraphWords = paragraphs.join(" ").split(" ");
  // Tokenize paragraphs into words and assign a global sequence index for staggered fade
  const paraWords = useMemo(() => paragraphs.map(p => p.split(" ")), []);

  const totalWords = useMemo(() => {
    return paraWords.reduce((acc, words) => acc + words.length, 0);
  }, [paraWords]);

  // Render pre-calculated indices
  const paragraphsWithIndices = useMemo(() => {
    let globalIdx = 0;
    return paraWords.map((words) => {
      const mapped = words.map((word) => ({
        text: word,
        idx: globalIdx++
      }));
      return mapped;
    });
  }, [paraWords]);

  return (
    <section
      id="philosophy"
      ref={containerRef}
      className="relative min-h-screen w-full flex items-center justify-center overflow-hidden py-24 md:py-32 border-b border-stroke/10 bg-[#020202]"
    >
      {/* Background remains underwater cinematic with a stronger blur */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <video
          autoPlay
          muted
          loop
          playsInline
          className="w-full h-full object-cover filter blur-xl opacity-30"
          src="https://res.cloudinary.com/gslo0s2r/video/upload/v1782895767/Ambient_animation_from_background_202606302131_xwfnkv.mp4"
        />
        <div className="absolute inset-0 bg-[#020202]/90 backdrop-blur-2xl" />
      </div>

      <div className="relative z-10 max-w-[850px] mx-auto px-6 text-center flex flex-col justify-center items-center gap-12">
        {/* Headline with word fade */}
        <div className="flex flex-wrap justify-center gap-x-3 gap-y-2 max-w-3xl">
          {headlineWords.map((word, idx) => {
            const startRange = 0.02 + (idx / headlineWords.length) * 0.12;
            const endRange = startRange + 0.04;
            const opacity = useTransform(scrollYProgress, [startRange, endRange], [0.15, 1]);
            const scale = useTransform(scrollYProgress, [startRange, endRange], [0.95, 1]);
            return (
              <motion.span
                key={idx}
                style={{ opacity, scale }}
                className="text-4xl md:text-5xl lg:text-6xl font-sans font-medium tracking-tight text-white leading-tight select-none"
              >
                {word === "wonder." ? <span className="font-display italic font-light text-[#89AACC]">{word}</span> : word}
              </motion.span>
            );
          })}
        </div>

        {/* Below Text with word fade */}
        <div className="flex flex-wrap justify-center text-center max-w-2xl leading-relaxed">
          {paragraphWords.map((word, idx) => {
            const startRange = 0.10 + (idx / paragraphWords.length) * 0.16;
            const endRange = startRange + 0.03;
            const opacity = useTransform(scrollYProgress, [startRange, endRange], [0.12, 1]);
            const color = useTransform(
              scrollYProgress,
              [startRange, endRange],
              ["rgba(255,255,255,0.12)", word.startsWith("Curiosity") ? "#89AACC" : "#f5f5f5"]
            );
            return (
              <motion.span
                key={idx}
                style={{ opacity, color }}
                className="inline-block mr-2 text-base md:text-lg lg:text-xl font-display italic font-light tracking-wide leading-relaxed py-1 select-none"
              >
                {word}
              </motion.span>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ==========================================
// CORE APPLICATION COMPONENT
// ==========================================
export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [activeNav, setActiveNav] = useState("home");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Background Video Refs for programmatic PlaybackRate reduction
  const heroVideoRef = useRef<HTMLVideoElement>(null);
  const secondaryVideoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (!isLoading) {
      const videos = document.querySelectorAll("video");
      videos.forEach((video) => {
        video.playbackRate = 0.5;
      });
    }
  }, [isLoading]);

  // State managers for sections
  const [projectFilter, setProjectFilter] = useState("All");
  const [activeJourneyIndex, setActiveJourneyIndex] = useState(3); // default 2026
  const [activeExploration, setActiveExploration] = useState<"fluid" | "whisper" | "synapse">("fluid");
  const [activeSkillCat, setActiveSkillCat] = useState("All");

  // New states for Curiosity Gallery and Skills Timeline
  const [selectedCard, setSelectedCard] = useState<number | null>(null);
  const [selectedCardImageIdx, setSelectedCardImageIdx] = useState<number>(0);
  const [selectedSkill, setSelectedSkill] = useState<string | null>(null);
  const [activeMood, setActiveMood] = useState<"happy" | "sad" | "motivated" | "stressed">("happy");
  const [isFanned, setIsFanned] = useState(false);

  useEffect(() => {
    setSelectedCardImageIdx(0);
  }, [selectedCard]);

  // Professional Resume PDF generator
  const downloadResume = () => {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    // Color Palette
    const primaryColor = [13, 27, 42]; // Deep dark navy
    const secondaryColor = [78, 133, 191]; // Slate blue (#4E85BF)
    const textColor = [40, 40, 40]; // Dark grey
    const lightText = [120, 120, 120]; // Muted grey

    // Page Setup
    const margin = 20;
    const pageWidth = doc.internal.pageSize.width;
    let y = 20;

    // Helper functions
    const setHeading = (text: string) => {
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(14);
      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.text(text, margin, y);

      // Underline accent bar
      y += 2;
      doc.setDrawColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
      doc.setLineWidth(0.5);
      doc.line(margin, y, pageWidth - margin, y);
      y += 6;
    };

    // --- HEADER ---
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(24);
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text("TAHOORA TABASSUM", margin, y);
    y += 6;

    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(11);
    doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
    doc.text("Software Engineer & UI/UX Designer", margin, y);
    y += 8;

    // Contact Grid (two columns)
    doc.setFontSize(9);
    doc.setTextColor(textColor[0], textColor[1], textColor[2]);
    doc.text("Email: tahoora.ansari04@gmail.com", margin, y);
    doc.text("LinkedIn: linkedin.com/in/tahoora-tabassum-91551231b", pageWidth / 2 + 10, y);
    y += 5;
    doc.text("GitHub: github.com/Tahoora-Tabassum", margin, y);
    doc.text("Portfolio: ai.studio/build", pageWidth / 2 + 10, y);
    y += 12;

    // --- SUMMARY ---
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text("PROFESSIONAL SUMMARY", margin, y);
    y += 4;
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(textColor[0], textColor[1], textColor[2]);
    const summaryText = "Forward-thinking Computer Science student and software developer passionate about computer vision, machine learning, and human-centric design. Experienced in building full-stack applications with elegant user interfaces, crafting detailed brand visuals, and contributing to open-source communities.";
    const splitSummary = doc.splitTextToSize(summaryText, pageWidth - 2 * margin);
    doc.text(splitSummary, margin, y);
    y += splitSummary.length * 4.5 + 8;

    // --- EDUCATION ---
    setHeading("EDUCATION");
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text("Bachelor of Science in Computer Science", margin, y);
    doc.setFont('Helvetica', 'normal');
    doc.text("2023 - Present", pageWidth - margin - 25, y);
    y += 4.5;
    doc.setFont('Helvetica', 'italic');
    doc.setFontSize(9.5);
    doc.setTextColor(lightText[0], lightText[1], lightText[2]);
    doc.text("Hera English Medium School & Academic Center", margin, y);
    y += 8;

    // --- EXPERIENCE & PROJECTS ---
    setHeading("PROJECTS & RELEVANT WORK");

    // Project 1: Sign2Speech
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text("Sign2Speech: Real-time Sign Language Translator", margin, y);
    doc.setFont('Helvetica', 'normal');
    doc.text("Lead Developer", pageWidth - margin - 30, y);
    y += 4.5;
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(textColor[0], textColor[1], textColor[2]);
    const s2sDesc = "• Designed and engineered a fully interactive real-time hand-gesture translation platform using Python, OpenCV, and MediaPipe to bridge communication gaps for hearing-impaired communities.\n• Created secure login session gates, a high-performance camera MJPEG streaming pipeline, and robust analytical database telemetry logging user session metrics.\n• Formulated coordinate landmarks mapping to achieve a high detection accuracy rate (over 91% confidence).";
    const splitS2S = doc.splitTextToSize(s2sDesc, pageWidth - 2 * margin);
    doc.text(splitS2S, margin, y);
    y += splitS2S.length * 4.5 + 6;

    // Project 2: Mood Music & Quotes
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text("Mood Music & Quotes App", margin, y);
    doc.setFont('Helvetica', 'normal');
    doc.text("Creator & Designer", pageWidth - margin - 32, y);
    y += 4.5;
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(textColor[0], textColor[1], textColor[2]);
    const moodDesc = "• Conceptualized and designed an elegant, responsive ambient music and motivational quote recommendation system matching user emotion states.\n• Integrated custom curated song playlist selectors and animated quote carousels to offer deep relaxation UI experiences.";
    const splitMood = doc.splitTextToSize(moodDesc, pageWidth - 2 * margin);
    doc.text(splitMood, margin, y);
    y += splitMood.length * 4.5 + 8;

    // --- TECHNICAL & DESIGN SKILLS ---
    setHeading("TECHNICAL & DESIGN SKILLS");

    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);

    doc.text("Programming Languages & AI:", margin, y);
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(textColor[0], textColor[1], textColor[2]);
    doc.text("Python, Java, C, PHP, OpenCV, MediaPipe, Scikit-Learn", margin + 55, y);
    y += 5.5;

    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text("Design & Media Production:", margin, y);
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(textColor[0], textColor[1], textColor[2]);
    doc.text("Figma, UI/UX Design, Poster Design, Product Visuals, Content Creation", margin + 55, y);
    y += 5.5;

    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text("Database Systems & DevOps:", margin, y);
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(textColor[0], textColor[1], textColor[2]);
    doc.text("PostgreSQL, MySQL, Linux, Git, GitHub, Automation Flow", margin + 55, y);
    y += 10;

    // --- AWARDS & EXCELLENCE ---
    setHeading("HONORS & EXTRA-CURRICULAR EXCELLENCE");

    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text("National English Talent Olympiad (NETO) - First Class Merit", margin, y);
    doc.setFont('Helvetica', 'normal');
    doc.text("2020", pageWidth - margin - 10, y);
    y += 4.5;
    doc.setFont('Helvetica', 'italic');
    doc.setFontSize(9);
    doc.setTextColor(lightText[0], lightText[1], lightText[2]);
    doc.text("Awarded by Indian Talent Olympiad for exceptional linguistic mastery.", margin, y);
    y += 6;

    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text("International English Olympiad (IOF) - Participation Award", margin, y);
    doc.setFont('Helvetica', 'normal');
    doc.text("2018", pageWidth - margin - 10, y);
    y += 4.5;
    doc.setFont('Helvetica', 'italic');
    doc.setFontSize(9);
    doc.setTextColor(lightText[0], lightText[1], lightText[2]);
    doc.text("Recognized for robust performance at the international level by Olympiad Foundation.", margin, y);

    // Save PDF
    doc.save("Tahoora_Tabassum_Resume.pdf");
  };

  // Parallax scroll refs and transforms
  const gallerySectionRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: gallerySectionRef,
    offset: ["start end", "end start"]
  });

  // Calculate card speed transformations
  const card1Y = useTransform(scrollYProgress, [0, 1], [80, -120]);
  const card2Y = useTransform(scrollYProgress, [0, 1], [180, -260]);
  const card3Y = useTransform(scrollYProgress, [0, 1], [120, -180]);

  const card4Y = useTransform(scrollYProgress, [0, 1], [-60, 100]);
  const card5Y = useTransform(scrollYProgress, [0, 1], [-140, 220]);
  const card6Y = useTransform(scrollYProgress, [0, 1], [-100, 160]);

  // Rotations
  const card1Rotate = useTransform(scrollYProgress, [0, 1], [-3, 3]);
  const card2Rotate = useTransform(scrollYProgress, [0, 1], [2, -4]);
  const card3Rotate = useTransform(scrollYProgress, [0, 1], [-4, 2]);
  const card4Rotate = useTransform(scrollYProgress, [0, 1], [3, -2]);
  const card5Rotate = useTransform(scrollYProgress, [0, 1], [-2, 4]);
  const card6Rotate = useTransform(scrollYProgress, [0, 1], [4, -3]);

  // Left Content Opacity Fade Out as user scrolls out of the section
  const textOpacity = useTransform(scrollYProgress, [0.6, 0.85], [1, 0]);

  // Keyboard Navigation for Lightbox
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (selectedCard === null) return;
      if (e.key === 'Escape') {
        setSelectedCard(null);
      } else if (e.key === 'ArrowRight') {
        setSelectedCard(prev => prev !== null ? (prev === 6 ? 1 : prev + 1) : null);
      } else if (e.key === 'ArrowLeft') {
        setSelectedCard(prev => prev !== null ? (prev === 1 ? 6 : prev - 1) : null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedCard]);

  const renderActiveSubImage = (type: string) => {
    switch (type) {
      case "poster-inf":
        return <PosterInfComponent />;
      case "poster-comm":
        return <PosterCommComponent />;
      case "cream-rose":
        return <CreamRoseComponent />;
      case "cream-spotlight":
        return <CreamSpotlightComponent />;
      case "dropper-minimal":
        return <DropperMinimalComponent />;
      case "s2s-auth":
        return <S2sAuthComponent />;
      case "s2s-stream":
        return <S2sStreamComponent />;
      case "s2s-detect":
        return <S2sDetectComponent />;
      case "s2s-report":
        return <S2sReportComponent />;
      case "cert-neto":
        return <CertNetoComponent />;
      case "cert-iof":
        return <CertIofComponent />;
      case "gsoc-proposal":
        return <GsocProposalComponent />;
      case "os-dbpedia":
        return <OsDbpediaComponent />;
      case "mood-select":
      case "mood-happy":
      case "mood-stressed":
        return <MoodRecommenderComponent />;
      default:
        return null;
    }
  };

  // Contact Form States
  const [formName, setFormName] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formSubject, setFormSubject] = useState("");
  const [formMessage, setFormMessage] = useState("");
  const [formSending, setFormSending] = useState(false);
  const [formSuccess, setFormSuccess] = useState(false);

  const handleContactSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!formName || !formEmail || !formMessage) return;

    setFormSending(true);
    // Simulate premium visual transmit state
    setTimeout(() => {
      setFormSending(false);
      setFormSuccess(true);
    }, 1800);
  };

  const resetContactForm = () => {
    setFormName("");
    setFormEmail("");
    setFormSubject("");
    setFormMessage("");
    setFormSuccess(false);
  };

  // Static Data Arrays
  const projects = useMemo(() => [
    {
      id: "aether-flow",
      title: "Aether-Flow",
      category: "Systems",
      desc: "An experimental decentralized task-orchestrator and pipeline runner designed to process workflows at the network edge with sub-millisecond coordination.",
      tech: ["TypeScript", "WebAssembly", "Rust", "gRPC"],
      github: "#",
      demo: "#",
      metric: "Sub-ms Latency"
    },
    {
      id: "oceanic-net",
      title: "Oceanic-Net",
      category: "Creative Code",
      desc: "An interactive, GPU-driven visual fluid dynamics simulator mapping deep marine current flows using custom GLSL shaders and physics-based particle vectors.",
      tech: ["React", "WebGL", "Three.js", "GLSL"],
      github: "#",
      demo: "#",
      metric: "60 FPS Fluidity"
    },
    {
      id: "vortex-ide",
      title: "Vortex-IDE",
      category: "Full Stack",
      desc: "A collaborative, cloud-native IDE designed for real-time multiplayer code review featuring sandboxed isolated container runtimes and visual AST representations.",
      tech: ["React", "Express", "Docker", "Socket.io"],
      github: "#",
      demo: "#",
      metric: "15k+ Sandboxes"
    },
    {
      id: "deep-vision",
      title: "Deep-Vision AI",
      category: "Systems",
      desc: "A fast local computer-vision platform operating entirely within browser sandboxes utilizing ONNX models to track moving object vector fields.",
      tech: ["Next.js", "ONNX Web", "Python", "WASM"],
      github: "#",
      demo: "#",
      metric: "Edge Local Inference"
    }
  ], []);

  const journeyPoints = useMemo(() => [
    {
      year: "2023",
      title: "The Genesis Protocol",
      role: "Writing First Code & Broken Compilers",
      desc: "A journey born from unfiltered curiosity. Began writing procedural scripts, dismantling open-source structures, breaking compiler states, and learning how system blocks snap together from the metal upwards."
    },
    {
      year: "2024",
      title: "Architecture Stack",
      role: "Architecting Full-Stack Systems",
      desc: "Shifted focus to architectural complexity. Engineered production-grade services, integrated relational/key-value databanks, scaled collaborative socket loops, and learned to manage network asynchronous states."
    },
    {
      year: "2025",
      title: "The Canvas Resonance",
      role: "Creative Coding & Spatial Shaders",
      desc: "Began blending aesthetics with computational logic. Deeply researched computer graphics, generative systems, physics vectors, GPU rendering pipelines, and premium fluid animations using GSAP and canvas matrices."
    },
    {
      year: "2026",
      title: "Edge Horizon",
      role: "High-Performance Edge Computing",
      desc: "Now pushing the boundaries of edge virtualization, custom protocols, WebAssembly integrations, and low-latency system models. Focused on high-fidelity visual products. 'She becomes ready by building.'"
    }
  ], []);

  const skills = useMemo(() => [
    { name: "TypeScript", cat: "Languages", level: 95 },
    { name: "JavaScript", cat: "Languages", level: 98 },
    { name: "Rust", cat: "Languages", level: 78 },
    { name: "Python", cat: "Languages", level: 82 },
    { name: "React / NextJS", cat: "Frameworks", level: 96 },
    { name: "Express / NodeJS", cat: "Frameworks", level: 92 },
    { name: "Three.js / WebGL", cat: "Aesthetics & Tools", level: 85 },
    { name: "Tailwind CSS", cat: "Aesthetics & Tools", level: 95 },
    { name: "GSAP / Framer Motion", cat: "Aesthetics & Tools", level: 92 },
    { name: "PostgreSQL", cat: "Systems & DB", level: 88 },
    { name: "Redis", cat: "Systems & DB", level: 85 },
    { name: "Docker & Kubernetes", cat: "Systems & DB", level: 80 }
  ], []);

  const experience = useMemo(() => [
    {
      period: "2025 - PRESENT",
      role: "Founding Engineer",
      company: "Synapse Labs",
      bullets: [
        "Orchestrate frontend logic for advanced AI flow visualizers with highly demanding graphic rendering.",
        "Refactored custom canvas engine components to boost performance from 35 FPS to a solid 60 FPS under intensive payload streams.",
        "Author clean TypeScript models and custom microservice protocols to handle real-time streaming sockets."
      ]
    },
    {
      period: "2024 - 2025",
      role: "Core Full-Stack Developer",
      company: "CoreDraft Technologies",
      bullets: [
        "Developed custom document synchronization engines using OT and CRDT synchronization strategies.",
        "Engineered visual developer dashboards that simplify microservice health metrics and docker containers.",
        "Accelerated client onboarding workflows through a fully custom, responsive and premium UI design system."
      ]
    },
    {
      period: "2023 - PRESENT",
      role: "Creative Technology Consultant",
      company: "Independent / Open Source",
      bullets: [
        "Create custom interactive web experiences with high visual polish, smooth scroll systems, and canvas animations.",
        "Maintain and contribute modular updates to open-source UI libraries, interactive nodes, and system hooks."
      ]
    }
  ], []);

  const filteredProjects = useMemo(() => {
    if (projectFilter === "All") return projects;
    return projects.filter(p => p.category === projectFilter);
  }, [projectFilter, projects]);

  const filteredSkills = useMemo(() => {
    if (activeSkillCat === "All") return skills;
    return skills.filter(s => s.cat === activeSkillCat);
  }, [activeSkillCat, skills]);

  const scrollSection = (id: string) => {
    setMobileMenuOpen(false);
    setActiveNav(id);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // ScrollSpy to sync active link in navigation automatically
  useEffect(() => {
    const handleScroll = () => {
      const sections = ["home", "projects", "journey", "explorations", "skills", "experience", "stats", "philosophy", "contact"];
      const scrollPos = window.scrollY + 200;

      for (const section of sections) {
        const el = document.getElementById(section);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPos >= top && scrollPos < top + height) {
            setActiveNav(section);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="bg-bg text-text-primary overflow-x-hidden min-h-screen font-body relative selection:bg-white selection:text-black">
      {/* Loading Screen Overlay */}
      {isLoading && <LoadingScreen onComplete={() => setIsLoading(false)} />}

      {/* ==========================================
          NAVBAR COMPONENT
          ========================================== */}
      <nav id="navbar" className="fixed top-0 left-0 w-full z-50 glass-panel border-b border-stroke/40 px-6 py-4 md:px-12 flex justify-between items-center transition-all duration-300">
        <button
          onClick={() => scrollSection('home')}
          className="relative group cursor-pointer flex items-center gap-2"
        >
          {/* Custom animated logo indicator */}
          <div className="w-5 h-5 rounded-sm flex items-center justify-center border border-[#89AACC]/40 bg-white/5 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-[#89AACC] to-[#4E85BF] opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <span className="text-[10px] font-mono z-10 text-white font-bold">T</span>
          </div>
          <span className="text-xs tracking-[0.25em] font-bold uppercase text-[#f5f5f5] group-hover:text-[#89AACC] transition-colors duration-300">
            TAHOORA A.
          </span>
        </button>

        {/* Desktop Links */}
        <div className="hidden lg:flex items-center gap-10">
          {[
            { id: "projects", label: "Work" },
            { id: "journey", label: "Journey" },
            { id: "explorations", label: "Explorations" },
            { id: "skills", label: "Skills" },
            { id: "experience", label: "Experience" },
            { id: "contact", label: "Connect" }
          ].map(link => (
            <button
              key={link.id}
              onClick={() => scrollSection(link.id)}
              className={`text-[10px] uppercase tracking-[0.25em] font-medium transition-all duration-300 relative py-1 hover:text-white cursor-pointer ${activeNav === link.id ? 'text-[#89AACC]' : 'text-muted'}`}
            >
              {link.label}
              {activeNav === link.id && (
                <span className="absolute bottom-0 left-0 w-full h-[1.5px] accent-gradient" />
              )}
            </button>
          ))}
        </div>

        {/* Action Button */}
        <div className="hidden lg:block">
          <button
            onClick={() => scrollSection('contact')}
            className="text-[10px] uppercase tracking-[0.2em] font-semibold border border-[#89AACC]/30 hover:border-[#89AACC] px-4 py-2 rounded bg-[#89AACC]/5 hover:bg-[#89AACC]/10 text-[#f5f5f5] transition-all duration-300 relative group overflow-hidden cursor-pointer"
          >
            <span className="relative z-10">Collaborate '26</span>
          </button>
        </div>

        {/* Mobile Menu Toggle Button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="lg:hidden p-1 hover:text-white transition-colors cursor-pointer text-muted"
          aria-label="Toggle Mobile Menu"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>

        {/* Mobile Navigation Panel */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="absolute top-full left-0 w-full bg-[#0a0a0a]/95 backdrop-blur-xl border-b border-stroke flex flex-col p-6 gap-5 lg:hidden z-40"
            >
              {[
                { id: "projects", label: "Selected Works" },
                { id: "journey", label: "The Journey" },
                { id: "explorations", label: "Live Explorations" },
                { id: "skills", label: "Capabilities" },
                { id: "experience", label: "Experience Log" },
                { id: "contact", label: "Establish Connection" }
              ].map(link => (
                <button
                  key={link.id}
                  onClick={() => scrollSection(link.id)}
                  className={`text-[11px] uppercase tracking-[0.2em] text-left py-2 border-b border-stroke/30 hover:text-white transition-colors cursor-pointer ${activeNav === link.id ? 'text-[#89AACC]' : 'text-muted'}`}
                >
                  {link.label}
                </button>
              ))}
              <button
                onClick={() => scrollSection('contact')}
                className="w-full text-center text-[10px] uppercase tracking-[0.2em] font-bold border border-[#89AACC]/30 py-3 rounded bg-[#89AACC]/5 text-[#f5f5f5] mt-2 hover:bg-[#89AACC]/15 transition-all"
              >
                Collaborate '26
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* ==========================================
          SECTION 2 — HERO
          ========================================== */}
      <section id="home" className="relative z-20 h-screen flex flex-col justify-between items-center px-6 md:px-12 py-24 md:py-32 overflow-hidden select-none">
        {/* Ambient Video Background */}
        <div className="absolute inset-0 z-0">
          <video
            ref={heroVideoRef}
            src="https://res.cloudinary.com/gslo0s2r/video/upload/v1782895733/Boy_touches_glowing_fish_202606301955_spatmf.mp4"
            autoPlay
            muted
            loop
            playsInline
            className="w-full h-full object-cover"
          />
          {/* Overlays requested */}
          <div className="absolute inset-0 bg-black/25 z-10" />
          <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/20 to-transparent z-10" />
          {/* Ambient center blur light */}
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[350px] h-[350px] md:w-[600px] md:h-[600px] bg-[#4E85BF] opacity-10 rounded-full blur-[100px] md:blur-[140px] pointer-events-none" />
        </div>

        {/* Hero Display Text - Centered */}
        <div className="relative z-10 flex-grow flex flex-col items-center justify-center max-w-4xl text-center">
          <div className="mb-4">
            <span className="text-[10px] md:text-xs uppercase tracking-[0.45em] text-[#89AACC] font-bold animate-pulse">
              Engineer • Designer • Builder
            </span>
          </div>

          <h1 className="text-5xl md:text-7xl lg:text-9xl leading-[0.95] font-display italic tracking-tight font-light mb-8 select-all text-white">
            Tahoora <span className="opacity-30 not-italic font-bold">Tabassum</span> <br />
            <span className="text-white/90">Abubakar</span>
          </h1>

          <div className="flex justify-center items-center gap-6 mt-2">
            <div className="h-[1.5px] w-12 md:w-20 bg-gradient-to-r from-transparent to-[#89AACC]/40" />
            <p className="text-xs md:text-sm text-muted max-w-sm tracking-[0.05em] leading-relaxed italic select-all">
              "The path to innovation begins with curiosity"
            </p>
            <div className="h-[1.5px] w-12 md:w-20 bg-gradient-to-l from-transparent to-[#4E85BF]/40" />
          </div>

          {/* Call to action button */}
          <button
            onClick={() => scrollSection('projects')}
            className="mt-12 text-[10px] md:text-xs uppercase tracking-[0.25em] font-semibold flex items-center gap-2 group border-b border-stroke py-2 text-muted hover:text-white transition-colors duration-300 cursor-pointer"
          >
            Explore Selected Work
            <ChevronDown className="w-3.5 h-3.5 text-[#89AACC] group-hover:translate-y-1 transition-transform duration-300" />
          </button>
        </div>

        {/* Scroll down indicator */}
        <div className="relative z-10 flex flex-col items-center gap-3">
          <span className="text-[9px] text-muted/60 uppercase tracking-[0.25em]">Scroll Down</span>
          <div className="w-[1.5px] h-10 bg-stroke/30 relative overflow-hidden rounded-full">
            <div className="absolute left-0 top-0 w-full h-4 bg-[#89AACC] rounded-full animate-scroll-down" />
          </div>
        </div>
      </section>

      {/* ==========================================
          SECONDARY CONTAINER WRAPPER
          (Includes Secondary video background and overlays)
          ========================================== */}
      <div className="relative z-10 min-h-screen">
        {/* Continuous Secondary Loop background pinned to background of this container */}
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          <video
            ref={secondaryVideoRef}
            src="https://res.cloudinary.com/gslo0s2r/video/upload/v1782895767/Ambient_animation_from_background_202606302131_xwfnkv.mp4"
            autoPlay
            muted
            loop
            playsInline
            className="w-full h-full object-cover fixed top-0 left-0"
          />
          <div className="absolute inset-0 bg-[#040404]/60 z-10" /> {/* Clean 55–60% dark overlay to keep content highly focusable */}
          <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-bg to-transparent z-10" />
        </div>

        {/* Content sections overlaid on background */}
        <div className="relative z-10">

          {/* ==========================================
              SECTION 3 — FEATURED EXPLORATIONS
              ========================================== */}
          <section id="projects" className="bg-bg py-12 md:py-16 border-b border-stroke/20">
            <div className="max-w-[1200px] mx-auto px-6 md:px-10 lg:px-16">

              {/* Header block with Framer Motion reveal */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 1, ease: [0.25, 0.1, 0.25, 1] }}
                className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6"
              >
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-px bg-stroke block" />
                    <span className="text-xs text-muted uppercase tracking-[0.3em] font-medium">Featured Explorations</span>
                  </div>
                  <h2 className="text-4xl md:text-5xl font-sans font-medium tracking-tight text-white">
                    Curiosity in <span className="font-display italic font-light text-[#89AACC]">action</span>
                  </h2>
                  <p className="text-xs md:text-sm text-muted max-w-xl mt-1 leading-relaxed font-sans">
                    Every project represents a question I wanted to answer, an idea I wanted to explore, or a skill I challenged myself to learn by building.
                  </p>
                </div>

                {/* Desktop Button - hidden on mobile */}
                <motion.a
                  href="https://github.com/Tahoora-Tabassum"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden md:inline-flex items-center gap-2 px-6 py-2.5 rounded-full border border-stroke bg-surface/40 hover:bg-white hover:text-black hover:border-white text-xs font-semibold uppercase tracking-wider transition-all duration-300 group shadow-lg shadow-black/30"
                  whileHover={{ y: -2 }}
                  whileTap={{ y: 0 }}
                >
                  View GitHub <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-300" />
                </motion.a>
              </motion.div>

              {/* Bento Grid */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-6">

                {/* Project Card 1 (Span 7) */}
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8, ease: [0.25, 0.1, 0.25, 1] }}
                  className="group relative md:col-span-7 rounded-3xl border border-stroke bg-surface/20 hover:bg-surface/30 backdrop-blur-md overflow-hidden p-8 flex flex-col justify-between min-h-[400px] transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_0_30px_rgba(137,170,204,0.12)] cursor-pointer"
                >
                  {/* Subtle vector hand landmarks collage behind */}
                  <div className="absolute right-4 bottom-4 w-1/2 h-2/3 overflow-hidden pointer-events-none opacity-20 group-hover:opacity-30 group-hover:scale-105 transition-all duration-700 hidden md:block">
                    <svg viewBox="0 0 200 200" className="w-full h-full text-[#89AACC]/70">
                      <path d="M 40,160 L 55,120 L 70,80 L 80,60 L 85,50" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 3" />
                      <path d="M 40,160 L 80,110 L 100,70 L 110,40" fill="none" stroke="currentColor" strokeWidth="1.5" />
                      <path d="M 40,160 L 110,120 L 130,80 L 140,50" fill="none" stroke="currentColor" strokeWidth="1.5" />
                      <path d="M 40,160 L 140,140 L 160,110 L 170,85" fill="none" stroke="currentColor" strokeWidth="1.5" />
                      <circle cx="40" cy="160" r="4" fill="#4E85BF" className="animate-pulse" />
                      <circle cx="55" cy="120" r="3" fill="#89AACC" />
                      <circle cx="70" cy="80" r="3" fill="#89AACC" />
                      <circle cx="85" cy="50" r="4" fill="#fff" />
                      <circle cx="110" cy="40" r="4" fill="#fff" />
                      <circle cx="140" cy="50" r="4" fill="#fff" />
                      <text x="10" y="25" fill="currentColor" fontSize="7" fontFamily="monospace" opacity="0.6">mp_hands.Hands(confidence=0.7)</text>
                      <text x="10" y="38" fill="currentColor" fontSize="7" fontFamily="monospace" opacity="0.6">predict_live(landmarks)</text>
                    </svg>
                  </div>

                  {/* Top content */}
                  <div className="relative z-10">
                    <div className="flex justify-between items-start mb-4">
                      <span className="text-[10px] font-mono tracking-widest text-[#89AACC] uppercase bg-[#89AACC]/10 px-3 py-1 rounded-full border border-[#89AACC]/15">
                        AI • Computer Vision • Accessibility
                      </span>
                    </div>
                    <h3 className="text-2xl font-sans font-medium text-white mb-3">
                      Sign2Speech
                    </h3>
                    <p className="text-xs md:text-sm text-muted leading-relaxed max-w-md">
                      A real-time Sign Language to Speech system built using OpenCV, MediaPipe, Flask, Scikit-Learn, and Python. Developed to make communication more accessible by converting live hand gestures into spoken words.
                    </p>
                  </div>

                  {/* Buttons inside overlay */}
                  <div className="relative z-30 mt-auto pt-6 flex flex-wrap gap-2.5">
                    <a
                      href="https://github.com/Tahoora-Tabassum/Sign2Speech-Converter"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 bg-white/10 hover:bg-white hover:text-black border border-white/15 text-white font-semibold text-[10px] rounded-full uppercase tracking-wider flex items-center gap-1.5 transition-all duration-300"
                    >
                      <Github className="w-3.5 h-3.5" /> Repository
                    </a>
                    <span className="px-4 py-2 bg-surface/60 border border-stroke text-muted/60 font-semibold text-[10px] rounded-full uppercase tracking-wider flex items-center gap-1.5">
                      Live Preview N/A
                    </span>
                  </div>

                  {/* Glass Hover Label Overlay */}
                  <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-center justify-center z-20 pointer-events-none">
                    <div className="px-5 py-2 rounded-full border border-[#89AACC]/30 bg-black/70 shadow-[0_0_15px_rgba(137,170,204,0.25)] flex items-center gap-1.5 transform translate-y-2 group-hover:translate-y-0 transition-all duration-500">
                      <span className="text-[10px] uppercase tracking-widest font-semibold text-white/90">View —</span>
                      <span className="text-[10px] font-display italic font-semibold text-[#89AACC]">Sign2Speech</span>
                    </div>
                  </div>
                </motion.div>

                {/* Project Card 2 (Span 5) */}
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8, delay: 0.1, ease: [0.25, 0.1, 0.25, 1] }}
                  className="group relative md:col-span-5 rounded-3xl border border-stroke bg-surface/20 hover:bg-surface/30 backdrop-blur-md overflow-hidden p-8 flex flex-col justify-between min-h-[400px] transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_0_30px_rgba(137,170,204,0.12)] cursor-pointer"
                >
                  {/* Subtle mock contributions grid */}
                  <div className="absolute right-4 bottom-4 w-1/2 h-1/2 overflow-hidden pointer-events-none opacity-20 group-hover:opacity-30 group-hover:scale-105 transition-all duration-700 hidden md:block">
                    <div className="grid grid-cols-7 gap-1 p-2 bg-black/40 border border-stroke rounded-lg">
                      {Array.from({ length: 28 }).map((_, i) => {
                        const bg = i % 7 === 0 ? 'bg-emerald-500/20' :
                          i % 5 === 0 ? 'bg-[#89AACC]/70' :
                            i % 3 === 0 ? 'bg-emerald-500/40' : 'bg-transparent border border-stroke/20';
                        return <div key={i} className={`w-2.5 h-2.5 rounded-sm ${bg}`} />;
                      })}
                    </div>
                    <div className="p-2 font-mono text-[7px] text-muted/60 leading-tight">
                      <div>$ git push origin DBpedia</div>
                      <div className="text-[#89AACC]">Proposal accepted</div>
                    </div>
                  </div>

                  {/* Top content */}
                  <div className="relative z-10">
                    <div className="flex justify-between items-start mb-4">
                      <span className="text-[10px] font-mono tracking-widest text-[#89AACC] uppercase bg-[#89AACC]/10 px-3 py-1 rounded-full border border-[#89AACC]/15">
                        DBpedia • Git • GitHub
                      </span>
                    </div>
                    <h3 className="text-2xl font-sans font-medium text-white mb-3">
                      Open Source Journey
                    </h3>
                    <p className="text-xs md:text-sm text-muted leading-relaxed">
                      My first step into open source began with curiosity. From learning Git and GitHub to contributing documentation and metadata improvements for DBpedia, every contribution strengthened my understanding of collaborative software development.
                    </p>
                  </div>

                  {/* Action link */}
                  <div className="relative z-30 mt-auto pt-6 flex">
                    <span className="text-[10px] font-semibold text-muted/80 uppercase tracking-wider flex items-center gap-1.5">
                      DBpedia Collaborations
                    </span>
                  </div>

                  {/* Glass Hover Label Overlay */}
                  <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-center justify-center z-20 pointer-events-none">
                    <div className="px-5 py-2 rounded-full border border-[#89AACC]/30 bg-black/70 shadow-[0_0_15px_rgba(137,170,204,0.25)] flex items-center gap-1.5 transform translate-y-2 group-hover:translate-y-0 transition-all duration-500">
                      <span className="text-[10px] uppercase tracking-widest font-semibold text-white/90">View —</span>
                      <span className="text-[10px] font-display italic font-semibold text-[#89AACC]">Open Source Journey</span>
                    </div>
                  </div>
                </motion.div>

                {/* Project Card 3 (Span 5) */}
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8, ease: [0.25, 0.1, 0.25, 1] }}
                  className="group relative md:col-span-5 rounded-3xl border border-stroke bg-surface/20 hover:bg-surface/30 backdrop-blur-md overflow-hidden p-8 flex flex-col justify-between min-h-[400px] transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_0_30px_rgba(137,170,204,0.12)] cursor-pointer"
                >
                  {/* Subtle vector graphics design layouts */}
                  <div className="absolute right-4 bottom-4 w-1/2 h-1/2 overflow-hidden pointer-events-none opacity-20 group-hover:opacity-30 group-hover:scale-105 transition-all duration-700 hidden md:block">
                    <div className="relative w-full h-full flex items-center justify-center border border-stroke/30 rounded-xl p-2 bg-black/20">
                      <div className="absolute w-16 h-16 rounded-full bg-[#89AACC]/20 blur-md" />
                      <div className="absolute w-12 h-12 rounded bg-gradient-to-tr from-amber-500/10 to-rose-500/10 border border-stroke/40" />
                      <div className="text-[9px] font-display italic text-white/40 uppercase tracking-widest">POSTER GRID</div>
                    </div>
                  </div>

                  {/* Top content */}
                  <div className="relative z-10">
                    <div className="flex justify-between items-start mb-4">
                      <span className="text-[10px] font-mono tracking-widest text-[#89AACC] uppercase bg-[#89AACC]/10 px-3 py-1 rounded-full border border-[#89AACC]/15">
                        Posters • UI • Visual Design
                      </span>
                    </div>
                    <h3 className="text-2xl font-sans font-medium text-white mb-3">
                      Creative Design
                    </h3>
                    <p className="text-xs md:text-sm text-muted leading-relaxed">
                      A collection of promotional posters, digital creatives, and interface designs created during my part-time work and personal design exploration.
                    </p>
                  </div>

                  {/* Action link */}
                  <div className="relative z-30 mt-auto pt-6 flex">
                    <span className="text-[10px] font-semibold text-[#89AACC] uppercase tracking-wider flex items-center gap-1">
                      Visual Collections ↗
                    </span>
                  </div>

                  {/* Glass Hover Label Overlay */}
                  <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-center justify-center z-20 pointer-events-none">
                    <div className="px-5 py-2 rounded-full border border-[#89AACC]/30 bg-black/70 shadow-[0_0_15px_rgba(137,170,204,0.25)] flex items-center gap-1.5 transform translate-y-2 group-hover:translate-y-0 transition-all duration-500">
                      <span className="text-[10px] uppercase tracking-widest font-semibold text-white/90">View —</span>
                      <span className="text-[10px] font-display italic font-semibold text-[#89AACC]">Creative Collection</span>
                    </div>
                  </div>
                </motion.div>

                {/* Project Card 4 (Span 7) */}
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8, delay: 0.1, ease: [0.25, 0.1, 0.25, 1] }}
                  className="group relative md:col-span-7 rounded-3xl border border-stroke bg-surface/20 hover:bg-surface/30 backdrop-blur-md overflow-hidden p-8 flex flex-col justify-between min-h-[400px] transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_0_30px_rgba(137,170,204,0.12)] cursor-pointer"
                >
                  {/* Technology node lines background */}
                  <div className="absolute right-4 bottom-4 w-1/2 h-2/3 overflow-hidden pointer-events-none opacity-15 group-hover:opacity-25 group-hover:scale-105 transition-all duration-700 hidden md:block">
                    <svg viewBox="0 0 200 200" className="w-full h-full text-white/40">
                      <line x1="40" y1="50" x2="100" y2="80" stroke="currentColor" strokeWidth="1" />
                      <line x1="100" y1="80" x2="150" y2="40" stroke="currentColor" strokeWidth="1" />
                      <line x1="100" y1="80" x2="110" y2="150" stroke="currentColor" strokeWidth="1" />
                      <circle cx="40" cy="50" r="5" fill="#89AACC" />
                      <circle cx="100" cy="80" r="6" fill="#4E85BF" />
                      <circle cx="150" cy="40" r="4" fill="#fff" />
                      <text x="45" y="45" fill="currentColor" fontSize="7" fontFamily="monospace">Mood_Engine.ts</text>
                      <text x="115" y="145" fill="currentColor" fontSize="7" fontFamily="monospace">Wasm_Sandbox</text>
                    </svg>
                  </div>

                  {/* Top content */}
                  <div className="relative z-10">
                    <div className="flex justify-between items-start mb-4">
                      <span className="text-[10px] font-mono tracking-widest text-[#89AACC] uppercase bg-[#89AACC]/10 px-3 py-1 rounded-full border border-[#89AACC]/15">
                        Experiments • Learning
                      </span>
                    </div>
                    <h3 className="text-2xl font-sans font-medium text-white mb-3">
                      Always Exploring
                    </h3>
                    <p className="text-xs md:text-sm text-muted leading-relaxed max-w-md">
                      This space reflects ongoing experiments, ideas, prototypes, and technologies I'm currently exploring. Curiosity drives every new project, even before I know where it will lead.
                    </p>
                  </div>

                  {/* Action link */}
                  <div className="relative z-30 mt-auto pt-6 flex">
                    <span className="text-[10px] font-semibold text-[#89AACC] uppercase tracking-wider flex items-center gap-1.5">
                      Experimental Prototypes Active
                    </span>
                  </div>

                  {/* Glass Hover Label Overlay */}
                  <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-center justify-center z-20 pointer-events-none">
                    <div className="px-5 py-2 rounded-full border border-[#89AACC]/30 bg-black/70 shadow-[0_0_15px_rgba(137,170,204,0.25)] flex items-center gap-1.5 transform translate-y-2 group-hover:translate-y-0 transition-all duration-500">
                      <span className="text-[10px] uppercase tracking-widest font-semibold text-white/90">View —</span>
                      <span className="text-[10px] font-display italic font-semibold text-[#89AACC]">Current Explorations</span>
                    </div>
                  </div>
                </motion.div>

              </div>
            </div>
          </section>

          {/* ==========================================
              SECTION 4 — JOURNEY
              ========================================== */}
          <section id="journey" className="py-24 md:py-32 px-6 md:px-12 max-w-[1200px] mx-auto border-b border-stroke/20">

            {/* Header Block */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, ease: [0.25, 0.1, 0.25, 1] }}
              className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6"
            >
              <div className="flex flex-col gap-2">
                <span className="text-[10px] uppercase tracking-[0.3em] text-[#89AACC] font-bold">Journey</span>
                <h2 className="text-4xl md:text-5xl font-sans font-medium tracking-tight text-white mt-1">
                  Learning through <span className="font-display italic font-light text-[#89AACC]">doing</span>
                </h2>
                <p className="text-xs md:text-sm text-muted max-w-xl mt-1 leading-relaxed">
                  I believe experience teaches what preparation alone cannot. Every milestone below started with curiosity rather than certainty.
                </p>
              </div>

              {/* Desktop Button - Links to Portfolio Resume */}
              <motion.button
                onClick={(e) => { e.preventDefault(); downloadResume(); }}
                className="hidden md:inline-flex items-center gap-2 px-6 py-2.5 rounded-full border border-stroke bg-surface/40 hover:bg-white hover:text-black hover:border-white text-xs font-semibold uppercase tracking-wider transition-all duration-300 group shadow-lg shadow-black/30 cursor-pointer"
                whileHover={{ y: -2 }}
                whileTap={{ y: 0 }}
              >
                Download Resume <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-300" />
              </motion.button>
            </motion.div>

            {/* Visual Learning Timeline Vertical Cards */}
            <div className="flex flex-col gap-5 max-w-4xl mx-auto">
              {[
                {
                  milestone: "2023",
                  title: "Started Computer Science",
                  desc: "Beginning the journey with curiosity and a willingness to explore beyond the classroom."
                },
                {
                  milestone: "Open Source",
                  title: "Discovered Git, GitHub, MLH, LFX, Outreachy, and GSoC",
                  desc: "Learned by contributing instead of waiting to feel ready."
                },
                {
                  milestone: "Accessibility",
                  title: "Began building Sign2Speech",
                  desc: "After seeing an MIT project and asking: What if software alone could do this?"
                },
                {
                  milestone: "Creative Work",
                  title: "Designed posters, product creatives, and user interfaces",
                  desc: "While working on real-world digital content."
                },
                {
                  milestone: "Today",
                  title: "Still exploring. Still building. Still learning.",
                  desc: ""
                }
              ].map((card, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: idx * 0.1, ease: [0.25, 0.1, 0.25, 1] }}
                  className="group relative flex flex-col md:flex-row items-center justify-between gap-6 px-8 md:px-12 py-6 md:py-8 rounded-3xl md:rounded-full border border-stroke bg-surface/20 hover:bg-surface/35 backdrop-blur-md hover:border-[#89AACC]/40 transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_0_25px_rgba(137,170,204,0.12)] overflow-hidden"
                >
                  {/* Subtle hover glow spot inside capsule */}
                  <div className="absolute -inset-10 bg-radial from-[#4E85BF]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

                  {/* Year/Milestone Pill */}
                  <div className="flex-shrink-0 flex items-center justify-center md:justify-start w-full md:w-44">
                    <span className="px-5 py-2.5 rounded-full text-[11px] font-semibold tracking-wider uppercase text-white bg-gradient-to-r from-[#89AACC]/80 to-[#4E85BF]/80 shadow-[0_0_12px_rgba(137,170,204,0.2)] border border-white/10 text-center block w-full md:w-auto">
                      {card.milestone}
                    </span>
                  </div>

                  {/* Content (Title & Desc) */}
                  <div className="flex-grow flex flex-col text-center md:text-left gap-1 max-w-2xl">
                    <h3 className="text-sm md:text-base font-semibold text-white tracking-wide">
                      {card.title}
                    </h3>
                    {card.desc && (
                      <p className="text-xs text-muted leading-relaxed">
                        {card.desc}
                      </p>
                    )}
                  </div>

                  {/* Elegant decorative verification spark */}
                  <div className="hidden md:flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#89AACC] animate-pulse" />
                    <span className="font-mono text-[9px] text-muted/50 uppercase tracking-widest">ACTIVE</span>
                  </div>
                </motion.div>
              ))}
            </div>

          </section>

          {/* ==========================================
              SECTION 5 — CURIOSITY GALLERY
              ========================================== */}
          <section
            id="explorations"
            ref={gallerySectionRef}
            className="relative w-full py-24 md:py-32 border-b border-stroke/20"
          >
            {/* Local ambient darkened overlay (60-65%) to highlight gallery cards */}
            <div className="absolute inset-0 bg-black/35 z-0 pointer-events-none" />

            {/* Container */}
            <div className="relative w-full z-10">
              <div className="max-w-[1400px] mx-auto w-full px-6 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">

                {/* Left Column: Pinned Content (z-10) */}
                <div
                  className="lg:col-span-5 flex flex-col gap-5 z-20"
                >
                  <span className="text-xs uppercase tracking-[0.3em] text-[#89AACC] font-bold">
                    Curiosity Gallery
                  </span>

                  <h2 className="text-4xl md:text-5xl font-sans font-medium tracking-tight text-white leading-tight">
                    Visual <span className="font-display italic font-light text-[#89AACC] block sm:inline">Exploration</span>
                  </h2>

                  <p className="text-xs md:text-sm text-muted max-w-[560px] leading-relaxed">
                    "Whether designing interfaces, creating promotional artwork, experimenting with layouts, or building AI-powered tools, every project begins with a simple question:
                    <br /><br />
                    <span className="text-[#89AACC] font-mono italic text-[11px] md:text-xs font-semibold bg-[#89AACC]/5 px-3 py-1.5 rounded border border-[#89AACC]/10 block w-fit">
                      'What happens if I try?'
                    </span>"
                  </p>

                  {/* Explore More Button with Animated Gradient Border */}
                  <div className="mt-4 relative group/btn p-[1.5px] rounded-full overflow-hidden transition-transform duration-300 hover:scale-[1.03] active:scale-95 shadow-lg shadow-[#89AACC]/10 w-fit">
                    <div className="absolute inset-0 bg-gradient-to-r from-[#89AACC] via-[#4E85BF] to-[#89AACC] bg-[length:200%_auto] animate-gradient-shift" />
                    <a
                      href="https://github.com/Tahoora-Tabassum"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="relative flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-[#050505]/95 hover:bg-black text-white text-xs font-semibold uppercase tracking-wider transition-colors duration-300"
                    >
                      Explore More ↗
                    </a>
                  </div>
                </div>

                {/* Right Column: Interactive Card Bundle */}
                <div className="lg:col-span-7 w-full flex flex-col items-center justify-center relative min-h-[550px] md:min-h-[650px] p-2 md:p-6 select-none z-20">

                  {/* Control Bar for Card Bundle */}
                  <div className="mb-6 flex flex-col sm:flex-row items-center justify-between w-full max-w-xl gap-4 bg-white/5 border border-white/10 px-5 py-3 rounded-2xl backdrop-blur-md z-30">
                    <div className="text-left">
                      <h4 className="text-xs font-bold font-mono text-[#89AACC] uppercase tracking-wider">
                        Interactive Design Deck
                      </h4>
                      <p className="text-[10px] text-muted">
                        {isFanned ? "Select any card below to open its high-fidelity detail view" : "Hover or click the stack to fan out and browse"}
                      </p>
                    </div>

                    <button
                      onClick={() => setIsFanned(!isFanned)}
                      className="px-4 py-2 rounded-full bg-[#4E85BF] hover:bg-[#89AACC] text-white hover:text-black font-semibold text-[10px] font-mono tracking-wider transition-all duration-300 shadow-md shadow-[#4E85BF]/15 cursor-pointer flex items-center gap-2 whitespace-nowrap"
                    >
                      {isFanned ? (
                        <>
                          <span>🗂️</span>
                          <span>STACK DECK</span>
                        </>
                      ) : (
                        <>
                          <span>📂</span>
                          <span>FAN DECK</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Cards Container - absolute/overflow visible centering parent */}
                  <div
                    className="w-full flex-grow flex items-center justify-center relative min-h-[420px] md:min-h-[480px] overflow-visible"
                    onMouseEnter={() => setIsFanned(true)}
                    onMouseLeave={() => setIsFanned(false)}
                  >
                    {isFanned ? (
                      /* Fanned Grid Mode - using responsive flex/grid with Framer Motion layout morphing */
                      <motion.div
                        layout
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6 w-full max-w-3xl justify-center items-center p-2 z-20"
                      >
                        {galleryCards.map((card, idx) => (
                          <motion.div
                            key={card.id}
                            layoutId={`gallery-card-${card.id}`}
                            whileHover={{ scale: 1.05, y: -8, zIndex: 50 }}
                            onClick={() => setSelectedCard(card.id)}
                            className="group relative aspect-[3/4] rounded-2xl overflow-hidden border border-white/10 bg-[#0e0e12] shadow-xl hover:shadow-[0_0_30px_rgba(137,170,204,0.15)] transition-shadow duration-500 cursor-pointer w-full flex flex-col justify-between"
                          >
                            {/* Accent line on top of card */}
                            <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#89AACC] to-[#4E85BF] opacity-80 z-20" />

                            <div className="relative w-full h-full pointer-events-none">
                              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent z-10 pointer-events-none" />
                              <GalleryCardFace cardId={card.id} />
                            </div>

                            {/* Card Content Footer Overlay */}
                            <div className="absolute inset-x-0 bottom-0 p-3 z-15 text-left bg-gradient-to-t from-[#0e0e12] via-black/50 to-transparent pt-8 flex flex-col justify-end">
                              <span className="text-[8px] font-mono uppercase tracking-widest text-[#89AACC] mb-1">
                                {card.category}
                              </span>
                              <h5 className="text-xs font-semibold text-white tracking-tight leading-snug group-hover:text-[#89AACC] transition-colors">
                                {card.title}
                              </h5>
                              <p className="text-[9px] text-stone-400 mt-1 line-clamp-1 italic">
                                {card.caption}
                              </p>
                            </div>
                          </motion.div>
                        ))}
                      </motion.div>
                    ) : (
                      /* Stacked Bundle Mode - stacked physically with interactive pre-fan spreads */
                      <motion.div
                        layout
                        onClick={() => setIsFanned(true)}
                        className="relative w-64 h-80 md:w-72 md:h-90 flex items-center justify-center cursor-pointer group/stack z-20"
                        title="Click to fan out"
                      >
                        {galleryCards.map((card, idx) => {
                          // Standard beautiful rotational and translational offsets for stacked pile
                          const rotationMap = [-8, 4, -2, 6, -4, 3];
                          const xMap = [-12, 8, -6, 10, -4, 4];
                          const yMap = [-10, -4, 4, -2, 8, 12];

                          const cardRotation = rotationMap[idx % rotationMap.length];
                          const cardX = xMap[idx % xMap.length];
                          const cardY = yMap[idx % yMap.length];
                          const zIndex = (idx + 1) * 10;

                          return (
                            <motion.div
                              key={card.id}
                              layoutId={`gallery-card-${card.id}`}
                              style={{
                                zIndex,
                              }}
                              animate={{
                                rotate: cardRotation,
                                x: cardX,
                                y: cardY,
                              }}
                              whileHover={{
                                // Stretches out slightly on hover as a pre-fan teaser
                                rotate: cardRotation * 1.5,
                                x: cardX * 2.2,
                                y: cardY * 1.6,
                                scale: 1.02,
                              }}
                              className="absolute w-full h-full rounded-2xl overflow-hidden border border-white/10 bg-[#0e0e12] shadow-2xl flex flex-col justify-between"
                            >
                              {/* Accent top border */}
                              <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#89AACC] to-[#4E85BF] opacity-80 z-20" />

                              <div className="relative w-full h-full pointer-events-none">
                                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent z-10 pointer-events-none" />
                                <GalleryCardFace cardId={card.id} />
                              </div>

                              {/* Footer overlay */}
                              <div className="absolute inset-x-0 bottom-0 p-3 z-15 text-left bg-gradient-to-t from-[#0e0e12] via-black/55 to-transparent pt-8 flex flex-col justify-end pointer-events-none">
                                <span className="text-[8px] font-mono uppercase tracking-widest text-[#89AACC] mb-1">
                                  {card.category}
                                </span>
                                <h5 className="text-xs font-semibold text-white tracking-tight leading-snug">
                                  {card.title}
                                </h5>
                              </div>
                            </motion.div>
                          );
                        })}

                        {/* Hover Prompt Badge */}
                        <div className="absolute -bottom-8 bg-black/90 border border-white/10 px-4 py-1.5 rounded-full text-[9px] font-mono text-[#89AACC] tracking-wider uppercase shadow-xl group-hover/stack:scale-105 transition-transform duration-300 z-50 whitespace-nowrap">
                          ✨ Tap or Hover to Fan Deck
                        </div>
                      </motion.div>
                    )}
                  </div>

                </div>

              </div>
            </div>
          </section>

          {/* ==========================================
              SECTION 6 — EXPERIENCE & SKILLS
              ========================================== */}
          <section id="skills" className="py-24 md:py-32 px-6 md:px-12 max-w-7xl mx-auto border-b border-stroke/20">

            {/* Elegant Header Block */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="flex flex-col gap-3 mb-16 text-center md:text-left max-w-3xl"
            >
              <span className="text-xs uppercase tracking-[0.3em] text-[#89AACC] font-bold">Experience</span>
              <h2 className="text-4xl md:text-5xl lg:text-6xl font-sans font-medium tracking-tight text-white mt-1 leading-tight">
                Building <span className="font-display italic font-light text-[#89AACC]">without waiting</span>
              </h2>
              <p className="text-xs md:text-sm text-muted mt-2 leading-relaxed max-w-2xl">
                "I've never believed that experience only comes from jobs. Every technology I've learned started with curiosity, experimentation, and the willingness to build before feeling ready."
              </p>
            </motion.div>

            {/* Interactive Section Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">

              {/* Left Side: Timeline of Experience (Span 7) */}
              <div id="experience" className="lg:col-span-7 space-y-6 md:space-y-8 relative pl-4 md:pl-8 border-l border-stroke/40">

                {/* Connector Nodes */}
                <div className="absolute top-2 left-0 -translate-x-1/2 w-[1px] h-[95%] bg-gradient-to-b from-[#89AACC] via-[#4E85BF]/40 to-transparent" />

                {[
                  {
                    id: "earn-learn",
                    title: "Earn & Learn",
                    company: "JAT Arts, Science & Commerce College (SPPU)",
                    duration: "1 Year",
                    desc: "Supported faculty through documentation, academic resources, scheduling, and administrative workflows while balancing academic responsibilities."
                  },
                  {
                    id: "ecommerce",
                    title: "E-Commerce Operations",
                    company: "Active Independent Work",
                    duration: "Current",
                    desc: "Creating professional product listings, optimized content, digital assets, and marketplace-ready visuals to maintain solid marketing reach."
                  },
                  {
                    id: "creative-design",
                    title: "Creative Design",
                    company: "Freelance / Part-time",
                    duration: "Current",
                    desc: "Designing promotional posters, product creatives, portfolio interfaces, and branding materials using modern design tools."
                  },
                  {
                    id: "independent-learning",
                    title: "Independent Learning",
                    company: "Ongoing Journey",
                    duration: "Ongoing",
                    desc: "Continuously exploring AI, Computer Vision, Machine Learning, UI/UX Design, Open Source, Backend Development, and emerging technologies through hands-on experimentation."
                  }
                ].map((item, idx) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, x: -15 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: idx * 0.1 }}
                    className="relative group glass-panel rounded-3xl p-6 md:p-8 hover:bg-surface/30 hover:border-[#89AACC]/30 transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_0_25px_rgba(137,170,204,0.08)]"
                  >
                    {/* Glowing Timeline Node marker */}
                    <div className="absolute top-8 left-0 -translate-x-[22px] md:-translate-x-[38px] w-2.5 h-2.5 rounded-full bg-stroke border border-[#89AACC] group-hover:bg-[#89AACC] group-hover:scale-125 group-hover:shadow-[0_0_8px_#89AACC] transition-all duration-300" />

                    <div className="flex flex-wrap justify-between items-start gap-4 mb-3">
                      <div>
                        <h3 className="text-lg md:text-xl font-sans font-medium text-white group-hover:text-[#89AACC] transition-colors duration-300">
                          {item.title}
                        </h3>
                        <p className="text-[10px] md:text-xs text-muted/80 uppercase font-mono tracking-wider">
                          {item.company}
                        </p>
                      </div>
                      <span className="px-3.5 py-1 text-[9px] md:text-[10px] font-mono font-bold tracking-wider uppercase text-[#89AACC] bg-[#89AACC]/10 rounded-full border border-[#89AACC]/15">
                        {item.duration}
                      </span>
                    </div>

                    <p className="text-xs md:text-sm text-muted leading-relaxed">
                      {item.desc}
                    </p>
                  </motion.div>
                ))}

              </div>

              {/* Right Side: Interactive Skill Cloud Matrix (Span 5) */}
              <div className="lg:col-span-5 flex flex-col gap-6">

                <div className="glass-panel rounded-3xl p-6 md:p-8 flex flex-col gap-6">
                  <div className="flex flex-col gap-1 pb-4 border-b border-stroke/40">
                    <span className="text-[10px] font-mono tracking-widest text-[#89AACC] uppercase font-bold">
                      Skill Cloud Matrix
                    </span>
                    <h3 className="text-xl font-display font-light italic text-white">
                      Select any chip to compile context
                    </h3>
                  </div>

                  {/* Skills Cloud Container */}
                  <div className="space-y-6">
                    {[
                      { cat: "Programming", skills: ["Python", "Java", "C", "PHP"] },
                      { cat: "AI & ML", skills: ["OpenCV", "MediaPipe", "Scikit-Learn", "Machine Learning", "Computer Vision"] },
                      { cat: "Backend", skills: ["Flask", "PostgreSQL", "MySQL", "Linux"] },
                      { cat: "Designs", skills: ["Figma", "UI/UX Design", "Poster Design", "Product Visual Design", "Digital Content Creation"] },
                      { cat: "Development", skills: ["Git", "GitHub", "Open Source", "Automation", "Problem Solving"] }
                    ].map((group) => (
                      <div key={group.cat} className="flex flex-col gap-2">
                        <span className="text-[9px] font-mono uppercase tracking-widest text-muted/70 font-semibold">
                          {group.cat}
                        </span>

                        <div className="flex flex-wrap gap-2">
                          {group.skills.map((skill) => {
                            const isSelected = selectedSkill === skill;
                            return (
                              <button
                                key={skill}
                                onClick={() => setSelectedSkill(isSelected ? null : skill)}
                                className={`px-3 py-1.5 rounded-full text-[10px] font-medium tracking-wider transition-all duration-300 cursor-pointer flex items-center gap-1.5 ${isSelected ? 'accent-gradient text-white shadow-[0_0_15px_rgba(137,170,204,0.35)] border border-transparent translate-y-[-1px]' : 'bg-surface/50 border border-stroke text-muted hover:text-white hover:border-[#89AACC]/40 hover:shadow-[0_0_12px_rgba(137,170,204,0.15)]'}`}
                              >
                                <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-white' : 'bg-stroke border border-muted/50'} transition-all`} />
                                <span>{skill}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>

                </div>

                {/* Dynamic Context Spotlight Panel */}
                <AnimatePresence mode="wait">
                  {selectedSkill ? (
                    <motion.div
                      key={selectedSkill}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 15 }}
                      transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
                      className="glass-panel rounded-3xl p-6 md:p-8 border border-[#89AACC]/30 shadow-[0_0_30px_rgba(137,170,204,0.12)] flex flex-col gap-4 relative overflow-hidden"
                    >
                      {/* Accent glow corner */}
                      <div className="absolute -top-12 -right-12 w-24 h-24 rounded-full bg-[#89AACC]/10 blur-xl pointer-events-none" />

                      <div className="flex justify-between items-start gap-4">
                        <div className="flex flex-col">
                          <span className="text-[9px] font-mono text-[#89AACC] uppercase tracking-wider">
                            {skillDetails[selectedSkill]?.badge || "Verified Skill"}
                          </span>
                          <h4 className="text-2xl font-sans font-medium text-white mt-1">
                            {selectedSkill}
                          </h4>
                        </div>
                        <button
                          onClick={() => setSelectedSkill(null)}
                          className="text-[9px] font-mono text-muted hover:text-white uppercase tracking-wider border-b border-stroke hover:border-white pb-0.5"
                        >
                          Clear
                        </button>
                      </div>

                      <div className="space-y-3.5 pt-2 text-xs md:text-sm">
                        <div className="flex gap-2 items-start leading-relaxed text-[#f5f5f5]/90">
                          <span className="text-muted/60 uppercase font-mono text-[9px] w-14 flex-shrink-0 mt-0.5">Core:</span>
                          <p>{skillDetails[selectedSkill]?.desc}</p>
                        </div>
                        <div className="flex gap-2 items-start leading-relaxed text-[#89AACC]">
                          <span className="text-muted/60 uppercase font-mono text-[9px] w-14 flex-shrink-0 mt-0.5">Usage:</span>
                          <p className="italic">"{skillDetails[selectedSkill]?.usage}"</p>
                        </div>
                      </div>

                      <div className="mt-4 pt-4 border-t border-stroke/30 flex justify-between items-center text-[9px] font-mono text-muted/50">
                        <span>PROTOCOL STATUS — VERIFIED</span>
                        <span className="text-emerald-400">CONNECT STABLE</span>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="no-selection"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="glass-panel rounded-3xl p-8 border border-stroke text-center text-muted/50 flex flex-col items-center justify-center min-h-[140px]"
                    >
                      <Sparkles className="w-5 h-5 text-muted/30 mb-2 animate-pulse" />
                      <p className="text-xs uppercase tracking-wider font-mono">
                        Spotlight Idle
                      </p>
                      <p className="text-[10px] max-w-[220px] mt-1">
                        Select any skill chip above to visualize real application context.
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>

              </div>

            </div>
          </section>

          {/* ==========================================
              SECTION 7 — IMPACT & MINDSET
              ========================================== */}
          <section id="stats" className="relative bg-bg py-16 md:py-24 overflow-hidden border-b border-stroke/20">
            {/* Cinematic Background Overlay */}
            <div className="absolute inset-0 z-0 pointer-events-none opacity-40">
              <video
                src="https://res.cloudinary.com/gslo0s2r/video/upload/v1782895767/Ambient_animation_from_background_202606302131_xwfnkv.mp4"
                autoPlay
                muted
                loop
                playsInline
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/60" />
            </div>

            <div className="relative z-10 max-w-[1200px] mx-auto px-6 md:px-10 lg:px-16">

              {/* Header block with Framer Motion reveal */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 1.0 }}
                className="flex flex-col gap-3 mb-16 text-center max-w-3xl mx-auto"
              >
                <span className="text-xs uppercase tracking-[0.3em] text-[#89AACC] font-bold">Mindset</span>
                <h2 className="text-4xl md:text-5xl lg:text-6xl font-sans font-medium tracking-tight text-white mt-1">
                  What Drives <span className="font-display italic font-light text-[#89AACC]">Me</span>
                </h2>
                <p className="text-xs md:text-sm text-muted mt-3 leading-relaxed max-w-2xl mx-auto italic">
                  "Progress doesn't begin with certainty. It begins with the willingness to explore, experiment, and keep building."
                </p>
              </motion.div>

              {/* Stats Grid - Premium 3-Column Layout */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
                {[
                  {
                    title: "Learning by Doing",
                    value: "∞",
                    isNumeric: false,
                    desc: "I believe experience teaches what books alone cannot. Instead of waiting to feel ready, I learn by building."
                  },
                  {
                    title: "Technologies Explored",
                    value: 15,
                    suffix: "+",
                    isNumeric: true,
                    desc: "Python, Computer Vision, Machine Learning, Flask, OpenCV, MediaPipe, Figma, Git, Linux, Java, C, Databases and more."
                  },
                  {
                    title: "Open Source Journey",
                    value: "Growing",
                    isNumeric: false,
                    desc: "Contributed to DBpedia, participated in GSoC, MLH, Outreachy, LFX, Hacktoberfest-style events, coding challenges, and continuously learning collaborative development."
                  },
                  {
                    title: "Curiosity",
                    value: 100,
                    suffix: "%",
                    isNumeric: true,
                    desc: "Every unfamiliar technology becomes an invitation to explore."
                  },
                  {
                    title: "Independent Learner",
                    value: "24/7",
                    isNumeric: false,
                    desc: "Most of my learning has happened outside the classroom through experimentation and building real projects."
                  },
                  {
                    title: "Future Vision",
                    value: "∞",
                    isNumeric: false,
                    desc: "To build technology that genuinely improves people's lives through AI, accessibility, and meaningful innovation."
                  }
                ].map((card, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-50px" }}
                    transition={{ duration: 0.8, delay: idx * 0.1 }}
                    className="group relative glass-panel p-6 md:p-8 rounded-3xl border border-white/5 hover:border-[#89AACC]/40 transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_20px_40px_rgba(0,0,0,0.5)] flex flex-col justify-between overflow-hidden"
                  >
                    {/* Floating Glow Effect */}
                    <div className="absolute -right-16 -bottom-16 w-32 h-32 rounded-full bg-[#4E85BF]/5 group-hover:bg-[#89AACC]/15 blur-3xl transition-all duration-500 pointer-events-none" />

                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-widest text-[#89AACC] font-bold">{card.title}</span>

                      {/* Large Counter or Value */}
                      <div className="text-5xl md:text-6xl font-display font-light text-white my-6 select-none leading-none tracking-tight">
                        {card.isNumeric ? (
                          <AnimatedCounter value={card.value as number} suffix={card.suffix} />
                        ) : (
                          <span className="bg-gradient-to-r from-white via-white to-white/70 bg-clip-text text-transparent">
                            {card.value}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Card Description */}
                    <p className="text-xs md:text-sm text-muted leading-relaxed group-hover:text-text-primary transition-colors duration-300">
                      {card.desc}
                    </p>
                  </motion.div>
                ))}
              </div>

            </div>
          </section>

          {/* ==========================================
              SECTION 8 — PHILOSOPHY
              ========================================== */}
          <PhilosophySection />

          {/* ==========================================
              SECTION 9 — CONTACT & TRANSMISSION
              ========================================== */}
          <section id="contact" className="relative py-24 md:py-32 overflow-hidden border-b border-stroke/20">
            {/* Cinematic Secondary Looping Video reversed/flipped vertically with scale-y-[-1] */}
            <div className="absolute inset-0 z-0 pointer-events-none scale-y-[-1] opacity-50">
              <video
                src="https://res.cloudinary.com/gslo0s2r/video/upload/v1782895767/Ambient_animation_from_background_202606302131_xwfnkv.mp4"
                autoPlay
                muted
                loop
                playsInline
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/60" />
            </div>

            {/* Continuous Marquee */}
            <div className="w-full overflow-hidden border-y border-stroke/40 py-4 bg-black/20 backdrop-blur-sm relative z-10 select-none">
              <motion.div
                animate={{ x: ["0%", "-50%"] }}
                transition={{ duration: 40, ease: "linear", repeat: Infinity }}
                className="flex whitespace-nowrap text-[10px] md:text-xs font-mono tracking-[0.25em] text-[#89AACC] uppercase"
              >
                <span className="pr-4">
                  {Array(10).fill("CURIOSITY IS MY COMPASS • LEARNING BY BUILDING • ALWAYS EXPLORING • BUILDING WHAT MATTERS • ").join("")}
                </span>
                <span>
                  {Array(10).fill("CURIOSITY IS MY COMPASS • LEARNING BY BUILDING • ALWAYS EXPLORING • BUILDING WHAT MATTERS • ").join("")}
                </span>
              </motion.div>
            </div>

            <div className="relative z-10 max-w-4xl mx-auto px-6 md:px-12 mt-16 md:mt-24 text-center">

              {/* Main CTA */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 1.0 }}
                className="flex flex-col gap-3 mb-12"
              >
                <span className="text-[10px] uppercase tracking-[0.3em] text-[#89AACC] font-bold">Secure Transmission Protocol</span>
                <h2 className="text-4xl md:text-5xl lg:text-6xl font-display font-light text-white leading-tight">
                  Let's build <span className="font-display italic font-light text-[#89AACC]">something meaningful</span>.
                </h2>
                <p className="text-xs md:text-sm text-muted max-w-xl mx-auto mt-4 leading-relaxed font-sans">
                  "If you have an opportunity, an idea, research, open-source collaboration, internship, or simply want to connect with someone who genuinely enjoys learning, I'd love to hear from you."
                </p>
              </motion.div>

              {/* Action Buttons */}
              <div className="flex flex-wrap justify-center items-center gap-6 mb-20">
                {/* Primary: Email Me with rotating/animated gradient border & scale on hover */}
                <motion.a
                  href="mailto:tahoora.ansari04@gmail.com"
                  className="relative p-[1.5px] rounded-full inline-flex items-center justify-center overflow-hidden group cursor-pointer"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-[#89AACC] via-[#4E85BF] to-[#89AACC] rounded-full animate-gradient-shift opacity-80 group-hover:opacity-100 transition-opacity" />
                  <div className="relative px-8 py-3.5 bg-black rounded-full text-xs font-mono font-bold uppercase tracking-widest text-white transition-colors group-hover:bg-black/80 flex items-center gap-2">
                    <span>Email Me</span>
                    <Send className="w-3.5 h-3.5 text-[#89AACC] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </div>
                </motion.a>

                {/* Secondary: Download Resume */}
                <motion.button
                  onClick={(e) => { e.preventDefault(); downloadResume(); }}
                  className="px-8 py-4 rounded-full border border-stroke bg-surface/40 hover:bg-white hover:text-black hover:border-white text-xs font-mono font-bold uppercase tracking-widest text-white/95 transition-all duration-300 flex items-center gap-2 shadow-lg shadow-black/30 cursor-pointer"
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <span>Download Resume</span>
                  <ArrowUpRight className="w-4 h-4" />
                </motion.button>
              </div>

              {/* Contact Cards Grid with glassmorphism, upward scroll animation, hover glow */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 md:gap-5 mb-16">
                {[
                  { label: "Email", value: "tahoora.ansari04@gmail.com", href: "mailto:tahoora.ansari04@gmail.com", icon: <Mail className="w-4 h-4 text-[#89AACC]" /> },
                  { label: "Location", value: "India", href: null, icon: <Compass className="w-4 h-4 text-[#89AACC]" /> },
                  { label: "LinkedIn", value: "Tahoora Tabassum", href: "https://www.linkedin.com/in/tahoora-tabassum-91551231b/", icon: <Linkedin className="w-4 h-4 text-[#89AACC]" /> },
                  { label: "GitHub", value: "Tahoora-Tabassum", href: "https://github.com/Tahoora-Tabassum", icon: <Github className="w-4 h-4 text-[#89AACC]" /> },
                  { label: "Dev.to", value: "tahoora_tabassum", href: "https://dev.to/tahoora_tabassum", icon: <Code className="w-4 h-4 text-[#89AACC]" /> }
                ].map((item, idx) => {
                  const CardContent = (
                    <div className="flex items-center gap-4 relative z-10 w-full text-left">
                      <div className="w-10 h-10 rounded-full border border-stroke bg-white/5 flex items-center justify-center group-hover:border-[#89AACC]/40 group-hover:bg-[#89AACC]/10 transition-all duration-300 flex-shrink-0">
                        {item.icon}
                      </div>
                      <div className="flex flex-col overflow-hidden">
                        <span className="text-[8px] font-mono uppercase tracking-wider text-muted">{item.label}</span>
                        <span className="text-xs font-semibold text-white/90 group-hover:text-[#89AACC] transition-colors duration-300 truncate">
                          {item.value}
                        </span>
                      </div>
                    </div>
                  );

                  return (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, y: 35 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.6, delay: idx * 0.08 }}
                      className="group relative glass-panel p-4 rounded-2xl border border-white/5 hover:border-[#89AACC]/30 transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_12px_24px_rgba(0,0,0,0.4)] overflow-hidden"
                    >
                      <div className="absolute -right-8 -bottom-8 w-16 h-16 rounded-full bg-[#89AACC]/5 group-hover:bg-[#89AACC]/15 blur-2xl transition-all duration-500 pointer-events-none" />
                      {item.href ? (
                        <a href={item.href} target={item.href.startsWith("mailto:") ? undefined : "_blank"} rel="noopener noreferrer" className="block w-full cursor-pointer">
                          {CardContent}
                        </a>
                      ) : (
                        <div className="w-full">
                          {CardContent}
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </div>

            </div>
          </section>

          {/* ==========================================
              FOOTER
              ========================================== */}
          <footer className="relative py-16 md:py-24 px-6 md:px-12 max-w-7xl mx-auto border-t border-stroke/40 select-none">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 items-start">

              {/* Left Side: TT Monogram Brand Block */}
              <div className="flex flex-col gap-3">
                <button
                  onClick={() => scrollSection('home')}
                  className="relative group cursor-pointer flex items-center gap-2 self-start"
                >
                  <div className="w-6 h-6 rounded-sm flex items-center justify-center border border-[#89AACC]/40 bg-white/5 relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-r from-[#89AACC] to-[#4E85BF] opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    <span className="text-xs font-mono z-10 text-white font-bold">T</span>
                  </div>
                  <span className="text-xs tracking-[0.25em] font-bold uppercase text-[#f5f5f5] group-hover:text-[#89AACC] transition-colors duration-300">
                    TT Monogram
                  </span>
                </button>
                <div className="flex flex-col gap-1 mt-2 text-left">
                  <span className="text-sm font-sans font-medium text-white">Tahoora Tabassum Abubakar</span>
                  <span className="text-[10px] font-mono text-muted uppercase">Computer Science Graduate</span>
                  <span className="text-[10px] font-mono text-[#89AACC] uppercase tracking-wider font-bold">Curious Builder</span>
                </div>
              </div>

              {/* Center Side: Smooth Navigation Links */}
              <div className="flex flex-col gap-4 text-left md:items-center">
                <div className="flex flex-col gap-4 text-left">
                  <span className="text-[10px] font-mono text-muted/60 uppercase tracking-widest font-bold">Navigation</span>
                  <div className="flex flex-col gap-2.5">
                    {[
                      { id: "home", label: "Origin" },
                      { id: "journey", label: "Journey" },
                      { id: "skills", label: "Toolkit" },
                      { id: "explorations", label: "Experiments" },
                      { id: "contact", label: "Connect" }
                    ].map((item) => (
                      <button
                        key={item.id}
                        onClick={() => scrollSection(item.id)}
                        className="text-xs text-muted hover:text-[#89AACC] transition-colors duration-300 cursor-pointer text-left py-0.5"
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Side: Availability Indicator */}
              <div className="flex flex-col gap-4 text-left md:items-end">
                <div className="flex flex-col gap-4 text-left max-w-[240px]">
                  <span className="text-[10px] font-mono text-muted/60 uppercase tracking-widest font-bold">Availability Protocol</span>
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center gap-2">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                      </span>
                      <span className="text-[10px] font-mono font-bold text-emerald-400 uppercase tracking-widest">Available for</span>
                    </div>
                    <div className="flex flex-col gap-1.5 pl-4 border-l border-stroke">
                      {["Internships", "Open Source", "Research", "Collaborations", "Freelance Design"].map((role, idx) => (
                        <span key={idx} className="text-xs text-muted/90">{role}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

            </div>

            {/* Bottom copyright line */}
            <div className="mt-16 pt-8 border-t border-stroke/40 flex flex-col md:flex-row justify-between items-center gap-4 text-center md:text-left select-none text-muted/50 text-[10px]">
              <span>© 2026 Tahoora Tabassum Abubakar. Designed with curiosity.</span>
              <span className="max-w-md text-center md:text-right font-sans leading-relaxed">
                Built with React, TypeScript, GSAP, Framer Motion, Tailwind CSS and countless hours of exploration.
              </span>
            </div>
          </footer>

          {/* Lightbox Modal */}
          <AnimatePresence>
            {selectedCard !== null && (() => {
              const activeCard = galleryCards.find(c => c.id === selectedCard);
              const activeSubImage = activeCard?.images?.[selectedCardImageIdx] || activeCard?.images?.[0];
              return (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="fixed inset-0 z-50 bg-black/95 backdrop-blur-2xl flex flex-col justify-between p-4 md:p-8"
                  onClick={() => setSelectedCard(null)}
                >
                  {/* Top Bar */}
                  <div className="flex justify-between items-center w-full z-10 p-2 md:p-4">
                    <div className="flex flex-col text-left">
                      <span className="text-[10px] font-mono text-[#89AACC] uppercase tracking-widest font-bold">
                        {activeCard?.category}
                      </span>
                      <h3 className="text-xl font-sans font-medium text-white">
                        {activeCard?.title}
                      </h3>
                    </div>
                    <button
                      onClick={() => setSelectedCard(null)}
                      className="p-3 rounded-full bg-white/5 border border-white/10 text-white hover:bg-white hover:text-black transition-colors duration-300 cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Core Content Screen with Dynamic Sub-Image Tabs */}
                  <div
                    className="flex-grow flex flex-col items-center justify-center max-w-4xl mx-auto w-full p-4"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {/* Horizontal sub-image selectors */}
                    {activeCard?.images && activeCard.images.length > 1 && (
                      <div className="flex flex-wrap justify-center gap-1.5 mb-4 z-10">
                        {activeCard.images.map((imgObj, idx) => (
                          <button
                            key={idx}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedCardImageIdx(idx);
                            }}
                            className={`px-3 py-1 rounded-full text-[10px] font-mono tracking-wider transition-all cursor-pointer ${selectedCardImageIdx === idx
                              ? "bg-white text-black font-semibold shadow-lg scale-105 border border-white"
                              : "bg-white/10 hover:bg-white/20 border border-white/5 text-stone-300 hover:text-white"
                              }`}
                          >
                            {imgObj.title}
                          </button>
                        ))}
                      </div>
                    )}

                    <div className="relative max-h-[60vh] md:max-h-[70vh] w-full flex items-center justify-center rounded-3xl overflow-hidden border border-stroke/60 bg-surface">
                      {activeSubImage?.type ? (
                        /* Render our high-fidelity interactive sub-image screens */
                        <div className="w-full h-full p-1 bg-black/40">
                          {renderActiveSubImage(activeSubImage.type)}
                        </div>
                      ) : activeCard?.image ? (
                        <img
                          src={activeCard.image}
                          alt={activeCard.title}
                          referrerPolicy="no-referrer"
                          className="max-h-[60vh] md:max-h-[70vh] object-contain rounded-2xl"
                        />
                      ) : null}
                    </div>
                  </div>

                  {/* Bottom Info Bar & Navigation */}
                  <div
                    className="flex flex-col md:flex-row justify-between items-center gap-6 w-full max-w-4xl mx-auto z-10 p-4 md:p-6 bg-black/60 backdrop-blur-md rounded-2xl border border-white/5"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="text-left max-w-md">
                      <p className="text-xs text-muted leading-relaxed">
                        {activeCard?.desc}
                      </p>
                      {activeSubImage?.caption && (
                        <p className="text-[10px] text-[#89AACC] font-mono mt-2 uppercase tracking-wide">
                          Current Display: {activeSubImage.caption}
                        </p>
                      )}
                    </div>

                    {/* Navigation Actions */}
                    <div className="flex items-center gap-4">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedCard(prev => prev !== null ? (prev === 1 ? 6 : prev - 1) : null);
                        }}
                        className="px-4 py-2 rounded-full border border-stroke bg-surface hover:border-[#89AACC] text-xs font-mono text-white/80 hover:text-white transition-colors duration-300 cursor-pointer"
                      >
                        ← Prev
                      </button>
                      <span className="text-[10px] font-mono text-muted uppercase">
                        {selectedCard} / 6
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedCard(prev => prev !== null ? (prev === 6 ? 1 : prev + 1) : null);
                        }}
                        className="px-4 py-2 rounded-full border border-stroke bg-surface hover:border-[#89AACC] text-xs font-mono text-white/80 hover:text-white transition-colors duration-300 cursor-pointer"
                      >
                        Next →
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })()}
          </AnimatePresence>

        </div>
      </div>
    </div>
  );
}
