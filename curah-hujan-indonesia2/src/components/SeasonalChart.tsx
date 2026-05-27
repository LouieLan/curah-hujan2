import React, { useState } from "react";
import { MONTHLY_RAINFALL } from "../data";
import { CloudRain, Sun, Leaf, HelpCircle } from "lucide-react";
import { MonthlyRainfall } from "../types";
import { motion, AnimatePresence } from "motion/react";

// Staggered initial offset phase for subtle natural flowing ambient slosh
interface LiquidColumnProps {
  item: MonthlyRainfall;
  matchesFilter: boolean;
  isHovered: boolean;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  maxRainfall: number;
}

const LiquidColumn: React.FC<LiquidColumnProps> = ({
  item,
  matchesFilter,
  isHovered,
  onMouseEnter,
  onMouseLeave,
  maxRainfall,
}) => {
  const [angle, setAngle] = useState(0);
  const [time, setTime] = useState(0);
  
  const velocityRef = React.useRef(0);
  const angleRef = React.useRef(0);
  const phaseOffset = React.useRef(Math.random() * Math.PI * 2);
  const timeRef = React.useRef(0);

  React.useEffect(() => {
    let animFrame: number;
    
    const animate = () => {
      timeRef.current += 0.055;
      setTime(timeRef.current);
      
      // High-fluidity spring formula
      const springK = 0.075;
      const damping = 0.925; // viscosity deceleration
      
      // Gentle ambient floating wave sway (same whether hovered or not)
      const idleSway = Math.sin(timeRef.current + phaseOffset.current) * 0.8;
      const targetAngle = idleSway;
      
      const force = springK * (targetAngle - angleRef.current);
      velocityRef.current = (velocityRef.current + force) * damping;
      angleRef.current += velocityRef.current;
      
      setAngle(angleRef.current);
      animFrame = requestAnimationFrame(animate);
    };
    
    animFrame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animFrame);
  }, []);

  const handleMouseEnter = () => {
    onMouseEnter();
  };

  const handleMouseLeave = () => {
    onMouseLeave();
  };

  const barHeightPercent = (item.rainfall / maxRainfall) * 100;

  // Fluid physics properties for the rendering mathematics
  const yTarget = 100 - barHeightPercent;
  
  // Wave amplitude scaling with water height (taper at very bottom/top)
  const levelFactor = Math.sin(((barHeightPercent * 0.9 + 5) / 100) * Math.PI);
  const baseAmp = matchesFilter ? 1.5 : 0.4;
  const finalAmp = baseAmp * levelFactor;

  // Convert current tilt angle into visual y-axis offset differential across width of 100
  const tiltOffset = Math.tan((angle * Math.PI) / 180) * 50;

  const fgPoints: string[] = [];
  const bgPoints: string[] = [];

  // Anchor waves at bottom corners
  fgPoints.push("M 0,100");
  bgPoints.push("M 0,100");

  for (let x = 0; x <= 100; x += 5) {
    const rx = x / 100;
    
    // Capillary interface meniscus: water curves upwards exponentially close to glass tubes boundaries
    const meniscus = -4.0 * Math.exp(-x / 7.5) - 4.0 * Math.exp(-(100 - x) / 7.5);
    
    // Physical slant tilt
    const tilt = (rx - 0.5) * tiltOffset * 2.2;
    
    // Double phase offsets waves moving opposite directions
    const fgWave = Math.sin(rx * 2.2 * Math.PI + time * 3.8 + phaseOffset.current) * finalAmp;
    const bgWave = Math.sin(rx * 1.8 * Math.PI - time * 2.6 + phaseOffset.current + Math.PI * 0.5) * (finalAmp * 0.85);
    
    // Add all metrics together into final boundary heights
    const fgY = Math.max(3, Math.min(97, yTarget + tilt + fgWave + meniscus));
    const bgY = Math.max(3, Math.min(97, yTarget + tilt + bgWave + meniscus * 0.72));

    fgPoints.push(`L ${x},${fgY}`);
    bgPoints.push(`L ${x},${bgY}`);
  }

  fgPoints.push("L 100,100 Z");
  bgPoints.push("L 100,100 Z");

  const fgPath = fgPoints.join(" ");
  const bgPath = bgPoints.join(" ");

  // Color mappings
  let fillGradientId = `liquid-grad-${item.month.toLowerCase()}`;
  let fgColorStop1 = "#94a3b8"; 
  let fgColorStop2 = "#64748b"; 
  let fgColorStop3 = "#475569";
  let bgFillColor = "rgba(100, 116, 139, 0.4)";

  if (item.season === "hujan") {
    fgColorStop1 = "#22d3ee"; // Cyan-400
    fgColorStop2 = "#3b82f6"; // Blue-500
    fgColorStop3 = "#1d4ed8"; // Indigo-700
    bgFillColor = "rgba(59, 130, 246, 0.35)";
  } else if (item.season === "kemarau") {
    fgColorStop1 = "#fbbf24"; // Amber-400
    fgColorStop2 = "#f97316"; // Orange-500
    fgColorStop3 = "#c2410c"; // Orange-700
    bgFillColor = "rgba(249, 115, 22, 0.35)";
  } else if (item.season === "pancaroba") {
    fgColorStop1 = "#34d399"; // Emerald-400
    fgColorStop2 = "#10b981"; // Emerald-500
    fgColorStop3 = "#047857"; // Emerald-700
    bgFillColor = "rgba(16, 185, 129, 0.35)";
  }

  return (
    <div
      className="flex-1 flex flex-col items-center h-full justify-end cursor-pointer group"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Floating quantitative hover count popup */}
      <AnimatePresence>
        {isHovered && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 5, scale: 0.95 }}
            transition={{
              type: "spring",
              stiffness: 380,
              damping: 24,
              mass: 0.65
            }}
            className="absolute bottom-full mb-1.5 bg-white border border-slate-200 text-slate-800 rounded-xl px-2.5 py-1.5 text-xs font-mono shadow-xl flex flex-col items-center pointer-events-none z-30 origin-bottom"
          >
            <span className="font-extrabold text-slate-900">{item.rainfall} mm</span>
            <span className="text-[9px] text-slate-500 uppercase tracking-widest mt-0.5 font-bold">
              {item.season === "hujan" ? "Basah" : item.season === "kemarau" ? "Kering" : "Transisi"}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Column Pill container (Stylized as a high-fidelity glassmorphic liquid cylinder with real sway physics) */}
      <div 
        className={`relative w-full max-w-[24px] sm:max-w-[32px] h-full rounded-full border border-white/70 bg-white/10 shadow-[inset_0_2px_4px_rgba(255,255,255,0.7),inset_0_-2px_4px_rgba(0,0,0,0.03),0_4px_10px_rgba(0,0,0,0.01)] backdrop-blur-[4px] overflow-hidden flex items-end justify-center transition-all duration-300 ${
          isHovered ? "scale-x-105 border-white shadow-[0_6px_15px_rgba(0,0,0,0.06),inset_0_2px_4px_rgba(255,255,255,0.9)] ring-1 ring-white/50" : ""
        }`}
      >
        {/* Glass refraction specular highlights to mimic round cylindrical reflections */}
        <div className="absolute inset-y-0 left-1 w-[2px] bg-gradient-to-r from-white/60 via-white/20 to-transparent pointer-events-none rounded-full z-20" />
        <div className="absolute inset-y-0 right-1 w-[1px] bg-gradient-to-l from-white/30 to-transparent pointer-events-none rounded-full z-20" />
        <div className="absolute inset-x-0 top-0 h-4 bg-gradient-to-b from-white/35 to-transparent pointer-events-none rounded-t-full z-20" />

        {/* Liquid wave representation via SVGs inside the cylinder */}
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full pointer-events-none select-none"
        >
          <defs>
            <linearGradient id={fillGradientId} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={fgColorStop1} />
              <stop offset="35%" stopColor={fgColorStop2} />
              <stop offset="100%" stopColor={fgColorStop3} />
            </linearGradient>
          </defs>

          {/* Background Liquid Layer (Offset & Translucent) */}
          <path
            d={bgPath}
            fill={bgFillColor}
            className={`transition-opacity duration-300 ${matchesFilter ? "opacity-100" : "opacity-25"}`}
          />

          {/* Foreground Liquid Layer (Opaque Gradient) */}
          <path
            d={fgPath}
            fill={`url(#${fillGradientId})`}
            className={`transition-opacity duration-300 ${matchesFilter ? "opacity-100" : "opacity-15"}`}
          />
        </svg>

        {/* Dynamic microscopic physical bubbles floating upwards inside fluid */}
        {matchesFilter && isHovered && (
          <div className="absolute inset-x-0 bottom-0 h-full pointer-events-none overflow-hidden z-10">
            <div className="absolute bottom-1 right-2 w-[3.5px] h-[3.5px] rounded-full bg-white/70 animate-bubble-rise-1" />
            <div className="absolute bottom-2 left-2.5 w-[2px] h-[2px] rounded-full bg-white/60 animate-bubble-rise-2" style={{ animationDelay: "0.4s" }} />
            <div className="absolute bottom-3 right-3 w-[4.5px] h-[4.5px] rounded-full bg-white/50 animate-bubble-rise-3" style={{ animationDelay: "0.8s" }} />
            <div className="absolute bottom-1.5 left-3 w-[2.5px] h-[2.5px] rounded-full bg-white/65 animate-bubble-rise-4" style={{ animationDelay: "1.2s" }} />
          </div>
        )}
      </div>

      {/* X Axis Label */}
      <span
        className={`text-xs font-semibold mt-3 transition-colors duration-150 ${
          isHovered ? "text-slate-900" : matchesFilter ? "text-slate-650" : "text-slate-400"
        }`}
      >
        {item.month}
      </span>
    </div>
  );
};

export default function SeasonalChart() {
  const [activeSeasonFilter, setActiveSeasonFilter] = useState<"all" | "hujan" | "kemarau" | "pancaroba">("all");
  const [hoveredMonth, setHoveredMonth] = useState<string | null>(null);

  // Maximum rainfall for chart scaling
  const maxRainfall = 350;

  return (
    <div className="relative w-full rounded-3xl glass-panel p-6 shadow-sm">
      {/* Chart Title and Season Filters */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <span className="text-xs font-mono text-indigo-700 font-bold uppercase tracking-wider">
            MUSIMAN
          </span>
          <h3 className="text-2xl font-serif text-slate-900 font-bold mt-0.5">
            Pola Curah Hujan Bulanan
          </h3>
          <p className="text-xs text-slate-650 mt-1">
            Data rata-rata fluktuasi curah hujan bulanan di Indonesia.
          </p>
        </div>

        {/* Season Filter Chips */}
        <div className="flex flex-wrap items-center bg-white/45 p-1 rounded-2xl border border-white/60 shadow-sm text-xs font-semibold">
          <button
            onClick={() => setActiveSeasonFilter("all")}
            className={`px-3 py-1.5 rounded-xl cursor-pointer transition-all ${
              activeSeasonFilter === "all"
                ? "bg-slate-200/80 text-slate-800 font-bold shadow"
                : "text-slate-600 hover:text-slate-950 font-medium"
            }`}
          >
            Semua Bulan
          </button>
          <button
            onClick={() => setActiveSeasonFilter("hujan")}
            className={`px-3 py-1.5 rounded-xl cursor-pointer transition-all flex items-center gap-1.5 ${
              activeSeasonFilter === "hujan"
                ? "bg-blue-600 text-white shadow font-bold"
                : "text-slate-600 hover:text-slate-950 font-medium"
            }`}
          >
            <CloudRain className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Musim</span> Hujan
          </button>
          <button
            onClick={() => setActiveSeasonFilter("kemarau")}
            className={`px-3 py-1.5 rounded-xl cursor-pointer transition-all flex items-center gap-1.5 ${
              activeSeasonFilter === "kemarau"
                ? "bg-amber-600 text-white shadow font-bold"
                : "text-slate-600 hover:text-slate-950 font-medium"
            }`}
          >
            <Sun className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Musim</span> Kemarau
          </button>
          <button
            onClick={() => setActiveSeasonFilter("pancaroba")}
            className={`px-3 py-1.5 rounded-xl cursor-pointer transition-all flex items-center gap-1.5 ${
              activeSeasonFilter === "pancaroba"
                ? "bg-teal-600 text-white shadow font-bold"
                : "text-slate-600 hover:text-slate-950 font-medium"
            }`}
          >
            <Leaf className="w-3.5 h-3.5" />
            Pancaroba
          </button>
        </div>
      </div>

      {/* Bar Chart Canvas */}
      <div className="relative w-full bg-white/20 rounded-2xl border border-white/50 p-6 shadow-sm">
        
        {/* Y Axis Guides (Visual grid lines running full-width behind) */}
        <div className="absolute inset-x-6 top-6 bottom-16 flex flex-col justify-between pointer-events-none select-none">
          <div className="border-t border-slate-300/40 w-full h-0" />
          <div className="border-t border-slate-300/40 w-full h-0" />
          <div className="border-t border-slate-300/40 w-full h-0" />
          <div className="border-t border-slate-300/20 w-full h-0" />
        </div>

        {/* Y Axis Metric Labels on the Left, aligned with the grid lines */}
        <div className="absolute left-6 top-6 bottom-16 flex flex-col justify-between pointer-events-none text-[10px] font-mono text-slate-500 select-none z-20">
          <div className="font-bold -translate-y-[6px]">
            <span className="sm:inline hidden">300 mm (Sangat Tinggi)</span>
            <span className="sm:hidden">300 mm</span>
          </div>
          <div className="font-bold -translate-y-[6px]">
            <span className="sm:inline hidden">200 mm (Tinggi)</span>
            <span className="sm:hidden">200 mm</span>
          </div>
          <div className="font-bold -translate-y-[6px]">
            <span className="sm:inline hidden">100 mm (Sedang)</span>
            <span className="sm:hidden">100 mm</span>
          </div>
          <div className="h-0" />
        </div>

        {/* Dynamic Interactive Column Grid */}
        <div className="relative h-60 mt-4 flex items-end justify-between gap-1 sm:gap-2.5 z-10 select-none pl-14 sm:pl-36 md:pl-40">
          {MONTHLY_RAINFALL.map((item) => {
            // Check if matches active filter
            const matchesFilter = activeSeasonFilter === "all" || item.season === activeSeasonFilter;
            const isHovered = hoveredMonth === item.month;

            return (
              <LiquidColumn
                key={item.month}
                item={item}
                matchesFilter={matchesFilter}
                isHovered={isHovered}
                maxRainfall={maxRainfall}
                onMouseEnter={() => setHoveredMonth(item.month)}
                onMouseLeave={() => setHoveredMonth(null)}
              />
            );
          })}
        </div>
      </div>

      {/* Under-Chart Peaks Tags (Puncak Hujan & Kemarau - as seen in the video) */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="flex items-center gap-3.5 p-4 rounded-xl bg-blue-50/50 border border-blue-100">
          <div className="w-2.5 h-10 rounded-full bg-blue-500 shrink-0" />
          <div>
            <h4 className="text-blue-950 text-sm font-bold">Puncak Musim Hujan</h4>
            <p className="text-blue-800 text-xs mt-0.5 font-mono font-medium">
              Januari - Maret (~250 - 320 mm)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3.5 p-4 rounded-xl bg-amber-50/50 border border-amber-100">
          <div className="w-2.5 h-10 rounded-full bg-amber-500 shrink-0" />
          <div>
            <h4 className="text-amber-950 text-sm font-bold">Puncak Musim Kemarau</h4>
            <p className="text-amber-800 text-xs mt-0.5 font-mono font-medium">
              Juli - Agustus (~65 - 80 mm)
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
