import React, { useState } from "react";
import { ProvinceData } from "../types";
import { PROVINCES } from "../data";
import { motion, AnimatePresence } from "motion/react";
import { MapPin, ZoomIn, ZoomOut, RotateCcw, CloudRain, Info, Calendar, Map, Layers, Image as ImageIcon } from "lucide-react";
// @ts-ignore
import mapImage from "../assets/images/indonesia_map_silhouette_1779767744400.png";

const labelOffsets: Record<string, { x: number; y: number; align: "left" | "right" | "center"; hasLine?: boolean }> = {
  // SUMATERA
  aceh: { x: -45, y: -25, align: "right", hasLine: true },
  sumut: { x: -40, y: 10, align: "right", hasLine: true },
  sumbar: { x: -45, y: 15, align: "right", hasLine: true },
  riau: { x: 35, y: -20, align: "left", hasLine: true },
  jambi: { x: 35, y: 15, align: "left", hasLine: true },
  sumsel: { x: -35, y: 20, align: "right", hasLine: true },
  bengkulu: { x: -35, y: -15, align: "right", hasLine: true },
  lampung: { x: -30, y: 15, align: "right", hasLine: true },
  babel: { x: 35, y: 25, align: "left", hasLine: true },
  kepri: { x: 30, y: -20, align: "left", hasLine: true },

  // JAWA
  dki: { x: 10, y: -25, align: "left", hasLine: true },
  jabar: { x: -30, y: 20, align: "right", hasLine: true },
  banten: { x: -35, y: 20, align: "right", hasLine: true },
  jateng: { x: 0, y: -22, align: "center", hasLine: true },
  diy: { x: -25, y: 20, align: "right", hasLine: true },
  jatim: { x: 25, y: 20, align: "left", hasLine: true },

  // BALI & LESSER SUNDA
  bali: { x: 15, y: -20, align: "left", hasLine: true },
  ntb: { x: 0, y: 20, align: "center", hasLine: true },
  ntt: { x: 0, y: 25, align: "center", hasLine: true },

  // KALIMANTAN
  kalbar: { x: 25, y: -30, align: "left", hasLine: true },
  kalteng: { x: -25, y: 25, align: "right", hasLine: true },
  kalsel: { x: 20, y: 25, align: "left", hasLine: true },
  kaltim: { x: 30, y: -15, align: "left", hasLine: true },
  kalara: { x: 25, y: -15, align: "left", hasLine: true },

  // SULAWESI
  sulut: { x: 25, y: -20, align: "left", hasLine: true },
  sulteng: { x: 25, y: 15, align: "left", hasLine: true },
  sulsel: { x: 25, y: 25, align: "left", hasLine: true },
  sultra: { x: 25, y: 20, align: "left", hasLine: true },
  gorontalo: { x: 0, y: -20, align: "center", hasLine: true },
  sulbar: { x: -25, y: 15, align: "right", hasLine: true },

  // MALUKU & PAPUA
  maluku: { x: 0, y: 25, align: "center", hasLine: true },
  malut: { x: 20, y: -25, align: "left", hasLine: true },
  papua_barat: { x: 25, y: -20, align: "left", hasLine: true },
  papua: { x: 25, y: -20, align: "left", hasLine: true },
  papua_tengah: { x: 0, y: 25, align: "center", hasLine: true },
  papua_pegunungan: { x: 0, y: -25, align: "center", hasLine: true },
  papua_barat_daya: { x: -30, y: -20, align: "right", hasLine: true },
  papua_selatan: { x: -25, y: 25, align: "right", hasLine: true }
};

interface MapIndonesiaProps {
  selectedProvince: ProvinceData | null;
  onSelectProvince: (province: ProvinceData) => void;
}

export default function MapIndonesia({ selectedProvince, onSelectProvince }: MapIndonesiaProps) {
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [hoveredProvince, setHoveredProvince] = useState<ProvinceData | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [mapStyle, setMapStyle] = useState<"photo" | "silhouette" | "hologram">("photo");

  // Map limits
  const minZoom = 1;
  const maxZoom = 4;

  const handleZoomIn = () => {
    setZoom((prev) => Math.min(prev + 0.5, maxZoom));
  };

  const handleZoomOut = () => {
    setZoom((prev) => {
      const next = Math.max(prev - 0.5, minZoom);
      if (next === 1) {
        setPan({ x: 0, y: 0 }); // reset pan on full zoom out
      }
      return next;
    });
  };

  const handleReset = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (zoom === 1) return; // Only allow panning if zoomed in
    setIsDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setPan({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y,
    });
  };

  const handleMouseUpOrLeave = () => {
    setIsDragging(false);
  };

  // Base island style class generators based on mapStyle
  const getIslandClass = (type: "main" | "outer" | "small", islandName?: string) => {
    const isIslandSelected = selectedProvince && (
      (selectedProvince.island.toLowerCase().includes("sumatera") && islandName === "sumatra") ||
      (selectedProvince.island.toLowerCase().includes("jawa") && islandName === "java") ||
      (selectedProvince.island.toLowerCase().includes("kalimantan") && islandName === "kalimantan") ||
      (selectedProvince.island.toLowerCase().includes("sulawesi") && islandName === "sulawesi") ||
      ((selectedProvince.island.toLowerCase().includes("nusa") || selectedProvince.island.toLowerCase().includes("bali")) && islandName === "lesser-sunda") ||
      (selectedProvince.island.toLowerCase().includes("maluku") && islandName === "maluku") ||
      (selectedProvince.island.toLowerCase().includes("papua") && islandName === "papua")
    );

    if (isIslandSelected) {
      return "fill-[url(#glass-liquid-glow)] stroke-cyan-300 stroke-[2px] filter drop-shadow-[0_0_12px_rgba(34,211,238,0.7)] hover:opacity-100 transition-all duration-550 animate-[pulse_4s_infinite_ease-in-out] pointer-events-auto cursor-pointer";
    }

    if (mapStyle === "photo") {
      // In photo mode, SVGs can either be invisible guides or semi-transparent outlines
      switch (type) {
        case "main":
          return "fill-transparent stroke-blue-500/25 hover:fill-blue-500/10 cursor-pointer transition-all duration-300";
        case "outer":
        case "small":
          return "fill-transparent stroke-blue-500/15 hover:fill-blue-500/10 cursor-pointer transition-all";
      }
    } else if (mapStyle === "silhouette") {
      let fillClass = "fill-slate-100";
      let strokeClass = "stroke-slate-400";
      let hoverClass = "hover:fill-slate-200";

      if (islandName === "sumatra") {
        fillClass = "fill-[#fbc4b2]"; // Soft pastel peach-salmon pink
        strokeClass = "stroke-amber-900/40";
        hoverClass = "hover:fill-[#ffa68f]";
      } else if (islandName === "java") {
        fillClass = "fill-[#fff4cc]"; // Soft pastel pale yellow
        strokeClass = "stroke-orange-950/25";
        hoverClass = "hover:fill-[#fde69d]";
      } else if (islandName === "kalimantan") {
        fillClass = "fill-[#cdfbc5]"; // Soft beautiful pastel light green
        strokeClass = "stroke-emerald-950/25";
        hoverClass = "hover:fill-[#b4eba5]";
      } else if (islandName === "sulawesi") {
        fillClass = "fill-[#f3ffd4]"; // Soft yellow-green
        strokeClass = "stroke-lime-950/25";
        hoverClass = "hover:fill-[#e5fca3]";
      } else if (islandName === "lesser-sunda") {
        fillClass = "fill-[#ffd6ad]"; // Soft peach sand
        strokeClass = "stroke-amber-950/30";
        hoverClass = "hover:fill-[#ffcb95]";
      } else if (islandName === "maluku") {
        fillClass = "fill-[#eedaff]"; // Elegant light lilac/lavender
        strokeClass = "stroke-purple-950/20";
        hoverClass = "hover:fill-[#e1d0fc]";
      } else if (islandName === "papua") {
        fillClass = "fill-[#ecd4ff]"; // Soft lilac
        strokeClass = "stroke-purple-950/25";
        hoverClass = "hover:fill-[#debcf7]";
      } else {
        fillClass = "fill-slate-200";
        strokeClass = "stroke-slate-350";
        hoverClass = "hover:fill-slate-300";
      }

      return `${fillClass} ${strokeClass} ${hoverClass} hover:opacity-95 cursor-pointer transition-all duration-300 pointer-events-auto`;
    } else {
      switch (type) {
        case "main":
          return "fill-slate-800/80 stroke-slate-700/65 hover:fill-slate-700 transition-colors duration-300";
        case "outer":
          return "fill-slate-800/80 stroke-slate-705/50 hover:fill-slate-700 transition-colors";
        case "small":
          return "fill-slate-850/90 stroke-slate-750 hover:fill-slate-700 transition-colors";
      }
    }
  };

  return (
    <div className="relative w-full overflow-hidden glass-panel p-6 rounded-3xl z-10 shadow-sm">
      {/* Map Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-4 gap-4">
        <div>
          <span className="text-xs font-mono text-blue-700 font-bold uppercase tracking-wider flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5" /> PETA INTERAKTIF
          </span>
          <h3 className="text-2xl font-serif text-slate-900 font-bold mt-0.5">
            Peta Curah Hujan Nasional
          </h3>
          <p className="text-xs text-slate-650 mt-1">
            Klik titik koordinat stasiun duga/provinsi untuk analisis agroklimatologi mendalam.
          </p>
        </div>

        {/* Toolbar controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Map Style Selector */}
          <div className="flex items-center bg-white/45 p-1 rounded-xl border border-white/60 text-[11px] shadow-sm">
            <button
              onClick={() => setMapStyle("photo")}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all duration-200 flex items-center gap-1.5 ${
                mapStyle === "photo"
                  ? "bg-blue-600 text-white shadow"
                  : "text-slate-600 hover:text-slate-950"
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5" />
              Peta Foto (Satelit/Arsip)
            </button>
            <button
              onClick={() => setMapStyle("silhouette")}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all duration-200 flex items-center gap-1.5 ${
                mapStyle === "silhouette"
                  ? "bg-blue-600 text-white shadow"
                  : "text-slate-600 hover:text-slate-950"
              }`}
            >
              <Map className="w-3.5 h-3.5" />
              Siluet Flat
            </button>
            <button
              onClick={() => setMapStyle("hologram")}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all duration-200 flex items-center gap-1.5 ${
                mapStyle === "hologram"
                  ? "bg-blue-600 text-white shadow"
                  : "text-slate-600 hover:text-slate-950"
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-blue-300 animate-pulse" />
              Hologram Gelap
            </button>
          </div>

          {/* Zoom Controls */}
          <div className="flex items-center gap-2 bg-white/45 p-1.5 rounded-xl border border-white/60 shadow-sm">
            <button
              onClick={handleZoomIn}
              disabled={zoom >= maxZoom}
              className="p-1.5 hover:bg-white/50 rounded-lg text-slate-700 disabled:opacity-40 transition-colors"
              title="Perbesar"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              onClick={handleZoomOut}
              disabled={zoom <= minZoom}
              className="p-1.5 hover:bg-white/50 rounded-lg text-slate-700 disabled:opacity-40 transition-colors"
              title="Perkecil"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button
              onClick={handleReset}
              className="p-1.5 hover:bg-white/50 rounded-lg text-slate-700 transition-colors"
              title="Reset Posisi"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <span className="text-xs font-mono text-slate-600 px-1 select-none">
              {zoom === 1 ? "100%" : `${Math.round(zoom * 100)}%`}
            </span>
          </div>
        </div>
      </div>

      {/* Main Map Canvas Area */}
      <div
        className={`w-full relative aspect-[1000/450] min-h-[300px] select-none rounded-2xl overflow-hidden border transition-all duration-300 cursor-grab ${
          isDragging ? "cursor-grabbing" : ""
        } ${
          mapStyle === "silhouette"
            ? "bg-gradient-to-tr from-[#97bde3] via-[#a3caee] to-[#afd5fc] border-slate-350 shadow-inner text-slate-800"
            : mapStyle === "photo"
            ? "bg-slate-900 border-slate-750"
            : "bg-gradient-to-b from-slate-950 to-slate-900 border-slate-800/85"
        }`}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUpOrLeave}
        onMouseLeave={handleMouseUpOrLeave}
      >
        {/* Grids according to selected styles */}
        {mapStyle === "hologram" ? (
          <div className="absolute inset-0 bg-[linear-gradient(rgba(30,41,59,0.2)_1px,transparent_1px),linear-gradient(90deg,rgba(30,41,59,0.2)_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none z-10" />
        ) : mapStyle === "photo" ? (
          <div className="absolute inset-0 bg-[linear-gradient(rgba(148,163,184,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.03)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none z-10" />
        ) : (
          <div className="absolute inset-0 bg-[linear-gradient(rgba(148,163,184,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.08)_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none" />
        )}

        {/* Latitude / Longitude lines overlay for BMKG Scientific vibe */}
        {mapStyle !== "hologram" && (
          <div className="absolute inset-0 pointer-events-none z-10">
            {/* Latitude Grid Line (Equator / Khatulistiwa) */}
            <div className={`absolute top-[48%] left-0 right-0 border-t border-dashed flex justify-between px-2 ${mapStyle === "photo" ? "border-slate-500/20" : "border-slate-400/20"}`}>
              <span className={`text-[9px] font-mono -translate-y-3 ${mapStyle === "photo" ? "text-slate-400" : "text-slate-400"}`}>0° (Khatulistiwa)</span>
              <span className={`text-[9px] font-mono -translate-y-3 ${mapStyle === "photo" ? "text-slate-400/30" : "text-slate-400/40"}`}>0° Latitude</span>
            </div>
            {/* Parallel lines */}
            <div className={`absolute top-[18%] left-0 right-0 border-t border-dashed flex justify-end px-2 ${mapStyle === "photo" ? "border-slate-600/10" : "border-slate-300/20"}`}>
              <span className="text-[9px] font-mono text-slate-400/30 -translate-y-3">5° N</span>
            </div>
            <div className={`absolute top-[78%] left-0 right-0 border-t border-dashed flex justify-end px-2 ${mapStyle === "photo" ? "border-slate-600/10" : "border-slate-350/20"}`}>
              <span className="text-[9px] font-mono text-slate-400/30 -translate-y-3">10° S</span>
            </div>
            {/* Meridian longitude lines */}
            <div className={`absolute top-0 bottom-0 left-[12%] border-l border-dashed flex items-end pb-1.5 pl-1.5 ${mapStyle === "photo" ? "border-slate-600/10" : "border-slate-300/15"}`}>
              <span className="text-[9px] font-mono text-slate-400/30">100° E</span>
            </div>
            <div className={`absolute top-0 bottom-0 left-[48%] border-l border-dashed flex items-end pb-1.5 pl-1.5 ${mapStyle === "photo" ? "border-slate-500/15" : "border-slate-350/25"}`}>
              <span className="text-[9px] font-mono text-slate-400/40">115° E</span>
            </div>
            <div className={`absolute top-0 bottom-0 left-[84%] border-l border-dashed flex items-end pb-1.5 pl-1.5 ${mapStyle === "photo" ? "border-slate-600/10" : "border-slate-300/15"}`}>
              <span className="text-[9px] font-mono text-slate-400/30">135° E</span>
            </div>
          </div>
        )}

        {/* Interactive SVG Wrapper */}
        <div
          className="w-full h-full transition-transform duration-100 ease-out origin-center"
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          }}
        >
          {mapStyle === "photo" && (
            <img
              src={mapImage}
              alt="Peta Indonesia BMKG"
              className="absolute inset-0 w-full h-full object-fill pointer-events-none brightness-110 contrast-105 opacity-90 transition-opacity duration-300"
              referrerPolicy="no-referrer"
            />
          )}
          <svg
            viewBox="0 0 1000 450"
            className="w-full h-full pointer-events-none"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient id="glass-liquid-glow" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="rgba(255, 255, 255, 0.85)" />
                <stop offset="25%" stopColor="rgba(186, 230, 253, 0.65)" />
                <stop offset="50%" stopColor="rgba(56, 189, 248, 0.45)" />
                <stop offset="75%" stopColor="rgba(14, 165, 233, 0.55)" />
                <stop offset="100%" stopColor="rgba(2, 132, 199, 0.75)" />
              </linearGradient>
            </defs>
            {/* SUMATRA & SURROUNDING ISLANDS (HIGH FIDELITY SILHOUETTE) */}
            <path
              d="M 54,84 
                 C 58,80 68,85 71,84 
                 C 78,81 83,81 90,83 
                 C 97,85 106,94 112,98 
                 C 119,102 127,109 133,115 
                 C 142,123 151,133 162,144 
                 C 174,156 185,167 197,179 
                 C 209,191 222,203 234,216 
                 C 245,227 257,239 267,252 
                 C 275,262 284,275 289,286 
                 C 292,292 293,299 292,305 
                 C 291,310 286,312 282,311 
                 C 275,308 272,302 267,297 
                 C 260,290 252,286 244,281 
                 C 236,276 226,275 218,271 
                 C 210,267 203,261 195,256 
                 C 186,251 176,249 167,243 
                 C 158,237 151,228 143,221 
                 C 134,213 125,208 117,199 
                 C 110,191 105,180 97,172 
                 C 90,165 80,161 74,153 
                 C 68,145 66,134 60,126 
                 C 55,118 47,113 44,104 
                 C 41,96 46,89 54,84 Z"
              className={getIslandClass("main", "sumatra")}
              strokeWidth="1.2"
            />
            {/* NIAS & MENTAWAI ISLAND CHAIN */}
            <path
              d="M 45,135 C 47,133 50,138 49,142 C 47,146 43,145 42,141 Z 
                 M 72,185 C 75,183 78,190 76,195 C 73,200 69,196 70,190 Z
                 M 92,225 Q 96,220 98,230 T 91,235 Z"
              className={getIslandClass("outer", "sumatra")}
              strokeWidth="1"
            />
            {/* BANGKA & BELITUNG */}
            <path
              d="M 285,225 C 288,220 298,221 302,225 C 310,233 306,244 298,246 C 291,248 281,241 282,233 Z
                 M 322,242 C 325,238 331,240 332,245 C 333,250 327,254 323,251 Z"
              className={getIslandClass("outer", "sumatra")}
              strokeWidth="1.2"
            />

            {/* JAVA & MADURA (HIGH FIDELITY SILHOUETTE) */}
            <path
              d="M 270,324 
                 C 275,321 283,322 289,323 
                 C 298,324 308,326 317,327 
                 C 328,328 339,328 350,329 
                 C 362,330 373,331 385,332 
                 C 398,333 410,335 423,335 
                 C 434,335 446,334 457,335 
                 C 465,336 473,338 481,340 
                 C 485,341 487,344 485,347 
                 C 481,350 475,348 470,348 
                 C 458,348 447,346 435,346 
                 C 421,346 408,345 394,344 
                 C 381,343 368,342 355,341 
                 C 342,340 329,338 316,336 
                 C 304,334 291,332 279,330 
                 C 272,329 266,327 270,324 Z"
              className={getIslandClass("main", "java")}
              strokeWidth="1.2"
            />
            {/* MADURA */}
            <path
              d="M 465,330 C 470,328 482,330 484,334 C 485,338 475,340 470,339 C 463,338 461,332 465,330 Z"
              className={getIslandClass("outer", "java")}
              strokeWidth="1.0"
            />

            {/* KALIMANTAN (HIGH FIDELITY SILHOUETTE MATCHING IMAGE DETAILED BAYS) */}
            <path
              d="M 345,205 
                 C 342,195 344,183 349,174 
                 C 353,166 360,161 364,153 
                 C 367,147 364,138 370,132 
                 C 375,127 385,129 392,126 
                 C 399,123 403,115 410,111 
                 C 418,107 427,105 435,109 
                 C 443,113 448,121 454,127 
                 C 460,133 469,134 474,141 
                 C 478,146 476,154 478,160 
                 C 480,166 486,170 488,177 
                 C 490,184 485,191 484,198 
                 C 483,205 487,213 484,220 
                 C 481,227 473,231 468,237 
                 C 463,243 464,252 458,257 
                 C 453,261 445,260 439,260 
                 C 431,260 424,258 417,255 
                 C 411,252 405,247 398,245 
                 C 390,243 381,245 373,243 
                 C 365,241 359,235 354,229 
                 C 349,223 347,214 345,205 Z"
              className={getIslandClass("main", "kalimantan")}
              strokeWidth="1.2"
            />

            {/* SULAWESI FOUR-PRONGED CLASSIC K-SHAPE (GEOGRAPHIC ACCURACY) */}
            <path
              d="M 522,192 
                 C 525,188 533,189 537,185 
                 C 541,181 538,172 543,168 
                 C 548,164 556,166 561,162 
                 C 568,157 574,151 582,148 
                 C 589,145 597,146 601,151 
                 C 603,154 599,158 595,159 
                 C 587,161 580,165 573,170 
                 C 568,174 566,181 564,187 
                 C 563,192 568,196 573,199 
                 C 579,203 586,206 592,210 
                 C 596,213 599,218 596,222 
                 C 593,225 586,221 581,219 
                 C 574,216 568,212 562,213 
                 C 556,214 553,221 552,227 
                 C 551,234 553,242 555,249 
                 C 556,254 552,258 548,255 
                 C 544,252 543,245 542,239 
                 C 541,232 543,225 540,219 
                 C 538,214 532,212 528,215 
                 C 523,218 522,225 520,231 
                 C 518,237 516,244 513,250 
                 C 511,254 506,252 507,247 
                 C 509,240 512,234 513,227 
                 C 514,220 512,213 514,206 
                 C 516,200 520,196 522,192 Z"
              className={getIslandClass("main", "sulawesi")}
              strokeWidth="1.2"
            />

            {/* BALI & LESSER SUNDA ISLANDS STRETCH (BALI, LOMBOK, SUMBAWA, FLORES, SUMBA, TIMOR) */}
            {/* Bali */}
            <path d="M 496,343 Q 501,341 504,344 T 497,346 Z" className={getIslandClass("small", "lesser-sunda")} />
            {/* Lombok */}
            <path d="M 508,344 Q 513,342 514,345 T 509,347 Z" className={getIslandClass("small", "lesser-sunda")} />
            {/* Sumbawa */}
            <path d="M 520,344 C 525,343 535,344 536,347 C 537,350 528,351 522,349 Z" className={getIslandClass("small", "lesser-sunda")} />
            {/* Sumba */}
            <path d="M 533,358 C 538,356 546,358 545,362 C 544,365 536,364 534,361 Z" className={getIslandClass("small", "lesser-sunda")} />
            {/* Flores */}
            <path d="M 548,346 C 555,345 568,346 572,349 C 574,352 560,353 553,351 Z" className={getIslandClass("small", "lesser-sunda")} />
            {/* Timor & Alor Chain */}
            <path d="M 585,350 C 592,348 604,352 612,356 C 618,360 622,366 618,369 C 612,371 595,364 588,358 Z" className={getIslandClass("main", "lesser-sunda")} strokeWidth="1.2" />

            {/* MALUKU ARCHIPELAGO (HALMAHERA, OBI, BURU, SERAM) */}
            {/* Halmahera */}
            <path
              d="M 648,125 C 651,120 658,125 659,130 C 658,135 650,138 647,134 Q 644,130 648,125 Z"
              className={getIslandClass("outer", "maluku")}
            />
            {/* Seram & Buru */}
            <path
              d="M 655,188 C 665,186 678,188 676,193 C 674,196 662,197 657,194 Z
                 M 632,192 C 638,190 644,193 643,197 C 642,201 634,200 633,196 Z"
              className={getIslandClass("outer", "maluku")}
            />

            {/* PAPUA / NEW GUINEA (DETAILED BIRD HEAD & SHAPE CORRESPONDING TO THE IMAGE DESIGN) */}
            <path
              d="M 710,188 
                 C 714,180 721,173 729,173 
                 C 734,173 736,179 738,184 
                 C 740,189 746,191 751,195 
                 C 758,200 766,204 774,208 
                 C 783,212 793,213 803,216 
                 C 814,219 826,220 837,222 
                 C 849,224 861,225 873,226 
                 C 884,227 896,228 906,231 
                 C 912,233 918,236 915,242 
                 C 912,248 905,251 902,257 
                 C 899,263 903,270 900,277 
                 C 898,282 892,284 887,282 
                 C 880,279 876,272 870,268 
                 C 861,262 851,260 840,257 
                 C 829,254 818,252 807,249 
                 C 796,246 784,244 773,241 
                 C 762,238 751,234 741,230 
                 C 733,227 726,221 719,216 
                 C 714,212 711,206 710,199 
                 C 709,195 708,191 710,188 Z"
              className={getIslandClass("main", "papua")}
              strokeWidth="1.2"
            />
          </svg>

          {/* Interactive Absolute Placed Pins */}
          {[...PROVINCES]
            .sort((a, b) => {
              const aSelected = selectedProvince?.id === a.id;
              const bSelected = selectedProvince?.id === b.id;
              if (aSelected && !bSelected) return 1;
              if (!aSelected && bSelected) return -1;

              const aHovered = hoveredProvince?.id === a.id;
              const bHovered = hoveredProvince?.id === b.id;
              if (aHovered && !bHovered) return 1;
              if (!aHovered && bHovered) return -1;

              return 0;
            })
            .map((prov) => {
              const isSelected = selectedProvince?.id === prov.id;
              const isHovered = hoveredProvince?.id === prov.id;
              
              // Get custom offset and alignment for the label
              const offset = labelOffsets[prov.id] || { x: 0, y: 18, align: "center" as const };

              return (
                <div
                  key={prov.id}
                  className={`absolute transform -translate-x-1/2 -translate-y-1/2 pointer-events-auto group transition-all duration-300 ${
                    isSelected ? "z-[100]" : isHovered ? "z-[80]" : "z-10"
                  }`}
                  style={{
                    left: `${prov.coords.x}%`,
                    top: `${prov.coords.y}%`,
                  }}
                >
                  {/* Visual Glassmorphic Liquid Tubing/Sphere Indicator or Classic Spot pin */}
                  {isSelected ? (
                    <div
                      className="absolute z-30 pointer-events-auto flex flex-col items-center select-none"
                      style={{ transform: "translate(-50%, -85%)" }}
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectProvince(prov);
                      }}
                      onMouseEnter={() => setHoveredProvince(prov)}
                      onMouseLeave={() => setHoveredProvince(null)}
                    >
                      {/* Pulsing ripple halo base */}
                      <span className="absolute bottom-1 w-6 h-6 rounded-full animate-ping pointer-events-none bg-blue-500/30 -translate-y-0.5" />
                      
                      {/* Shadow base of tube */}
                      <div className="absolute -bottom-0.5 w-3 h-1 bg-black/20 rounded-full blur-[0.5px]" />

                      {/* Highly polished miniature Glassmorphic Cylindrical Liquid Flask / Tube */}
                      <div className="relative w-[15px] h-9 rounded-full border border-white/80 bg-white/20 backdrop-blur-[2.5px] shadow-[inset_0_1.5px_3.5px_rgba(255,255,255,0.7),inset_0_-1.5px_2px_rgba(0,0,0,0.05),0_4px_8px_rgba(0,0,0,0.15)] overflow-hidden flex items-end justify-center">
                        {/* Cylinder light refraction glints */}
                        <div className="absolute inset-y-0 left-[1px] w-[1px] bg-gradient-to-r from-white/55 to-transparent pointer-events-none z-20" />
                        <div className="absolute inset-y-0 right-[1px] w-[0.5px] bg-gradient-to-l from-white/25 to-transparent pointer-events-none z-20" />
                        <div className="absolute inset-x-0 top-0 h-2 bg-gradient-to-b from-white/35 to-transparent pointer-events-none rounded-t-full z-20" />

                        {/* Scale liquid gradient dynamically based on provincial rainfall values */}
                        {(() => {
                          // provincial rainfall averages 1500 to 4000. Scale height range from 30% to 85%
                          const levelPercent = Math.min(85, Math.max(30, ((prov.rainfall - 1000) / 3200) * 55 + 30));
                          
                          let liquidGrad = "from-slate-400 to-slate-500";
                          let menuColor = "bg-slate-350";
                          
                          if (prov.climateType.toLowerCase().includes("basah") || prov.rainfall >= 2800) {
                            liquidGrad = "from-blue-400 via-blue-500 to-indigo-600";
                            menuColor = "bg-blue-300";
                          } else if (prov.climateType.toLowerCase().includes("kering") || prov.rainfall <= 1800) {
                            liquidGrad = "from-amber-400 via-amber-500 to-orange-500";
                            menuColor = "bg-amber-300";
                          } else {
                            liquidGrad = "from-teal-450 via-teal-500 to-emerald-600";
                            menuColor = "bg-teal-300";
                          }

                          return (
                            <div
                              className="absolute bottom-0 w-[112%] -left-[6%] rounded-b-full bg-gradient-to-t"
                              style={{ height: `${levelPercent}%` }}
                            >
                              {/* Inner fluid specular highlights */}
                              <div className="absolute inset-y-0 left-0.5 w-[1px] bg-gradient-to-r from-white/35 to-transparent pointer-events-none" />
                              
                              {/* Fluid concave meniscus cap */}
                              <div className={`absolute -top-0.5 inset-x-0 h-1.5 rounded-full ${menuColor} opacity-90 shadow-[inset_0_0.2px_0.8px_rgba(255,255,255,0.75)]`} />
                            </div>
                          );
                        })()}

                        {/* Micro bubbling physics elements inside the selected active coordinates */}
                        <div className="absolute inset-0 pointer-events-none overflow-hidden z-10">
                          <div className="absolute bottom-1 right-0.5 w-[2px] h-[2px] rounded-full bg-white/70 animate-bubble-rise-2" />
                          <div className="absolute bottom-2 left-1 w-[1.5px] h-[1.5px] rounded-full bg-white/50 animate-bubble-rise-4" style={{ animationDelay: "0.6s" }} />
                        </div>
                      </div>

                      {/* Small transparent pointed stem matching the glass to emphasize location placement */}
                      <div className="w-1.5 h-1.5 bg-white border-b border-r border-white/50 rotate-45 -mt-[3px] shadow-sm z-10" />
                    </div>
                  ) : (
                    <div
                      className={`flex items-center justify-center rounded-full shadow transition-all duration-350 cursor-pointer pointer-events-auto border-2 w-5 h-5 ${
                        isHovered
                          ? mapStyle === "silhouette"
                            ? "bg-indigo-600 border-white text-white scale-110 z-20 shadow-md"
                            : "bg-blue-600 border-blue-400 text-white scale-110 z-20"
                          : mapStyle === "silhouette"
                          ? "bg-white border-slate-500 hover:border-indigo-500 hover:scale-105 shadow-sm"
                          : "bg-slate-800 border-slate-500 text-blue-400 hover:border-blue-400 hover:scale-105"
                      }`}
                      style={{ transform: "translate(-50%, -50%)" }}
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectProvince(prov);
                      }}
                      onMouseEnter={() => setHoveredProvince(prov)}
                      onMouseLeave={() => setHoveredProvince(null)}
                    >
                      <span className={`block rounded-full transition-all duration-350 ${
                        mapStyle === "silhouette" 
                          ? "w-2.5 h-2.5 bg-indigo-700" 
                          : "w-2.5 h-2.5 bg-blue-400"
                      }`} />
                    </div>
                  )}

                  {/* Vector Mini Tooltip showing name and rainfall database above the clicked or hovered dot - BEAUTIFUL LIQUID GLASS */}
                  <AnimatePresence>
                    {(isSelected || isHovered) && (
                      <motion.div
                        initial={{ opacity: 0, y: 15, scale: 0.85, x: "-50%" }}
                        animate={{ opacity: 1, y: 0, scale: 1, x: "-50%" }}
                        exit={{ opacity: 0, y: 10, scale: 0.85, x: "-50%" }}
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 24,
                          mass: 0.65
                        }}
                        className="absolute left-0 bottom-7 bg-white/45 backdrop-blur-[12px] border border-white/65 text-slate-900 text-xs px-3 py-2 rounded-2xl whitespace-nowrap shadow-[inset_0_1px_3px_rgba(255,255,255,0.7),0_8px_32px_rgba(31,38,135,0.15)] pointer-events-none flex flex-col items-center z-50 origin-bottom"
                      >
                        <div className="flex items-center gap-1.5 font-sans">
                          <span className="font-extrabold text-slate-900 text-[12px] filter drop-shadow-[0_0.5px_1px_rgba(255,255,255,0.8)]">{prov.name}</span>
                          <span className="text-[9px] bg-sky-200/50 backdrop-blur-sm text-sky-850 px-1.5 py-0.5 rounded-md font-bold border border-sky-305/40">
                            {prov.island}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 mt-1.5 text-blue-900 font-mono text-[11px] bg-blue-100/50 backdrop-blur-sm px-2.5 py-1 rounded-xl border border-white/50 shadow-[inset_0_0.5px_1px_rgba(255,255,255,0.5)]">
                          <span className="font-extrabold text-blue-700 drop-shadow-[0_0.5px_0.5px_rgba(255,255,255,0.9)]">{prov.rainfall.toLocaleString()}</span>
                          <span className="text-[9.5px] font-semibold text-slate-650">mm/tahun</span>
                        </div>
                        <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-l-[5px] border-l-transparent border-r-[5px] border-r-transparent border-t-[5px] border-t-white/60" />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
        </div>
      </div>

      {/* Floating Panel showing selected/hovered details inside Map Component */}
      <div className="mt-4 p-4 rounded-2xl bg-white/40 border border-white/65 grid grid-cols-1 md:grid-cols-3 gap-4 shadow-sm">
        <div className="flex items-start gap-3">
          <div className="p-2 bg-blue-100/60 text-blue-700 border border-blue-200/30 rounded-lg shrink-0 mt-0.5">
            <Info className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-mono text-slate-500">Wilayah Aktif Terpilih</h4>
            <p className="text-sm font-semibold text-slate-900 mt-1 font-serif">
              {selectedProvince ? `${selectedProvince.name}, ${selectedProvince.island}` : "Silakan klik stasiun duga pada peta"}
            </p>
            {selectedProvince && (
              <p className="text-xs text-slate-600 mt-0.5 font-mono">
                Ibukota: {selectedProvince.capital}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-start gap-3">
          <div className="p-2 bg-indigo-100/60 text-indigo-700 border border-indigo-200/30 rounded-lg shrink-0 mt-0.5">
            <CloudRain className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-mono text-slate-500">Curah Hujan & Hari Hujan</h4>
            <p className="text-sm font-semibold text-slate-900 mt-1 font-mono">
              {selectedProvince ? `${selectedProvince.rainfall.toLocaleString()} mm / ${selectedProvince.rainyDays} Hari` : "Menunggu pilihan stasiun duga"}
            </p>
            {selectedProvince && (
              <p className="text-xs text-indigo-700 mt-0.5 font-sans font-semibold">
                Klasifikasi: {selectedProvince.climateType}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-start gap-3">
          <div className="p-2 bg-teal-100/60 text-teal-700 border border-teal-200/30 rounded-lg shrink-0 mt-0.5">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-mono text-slate-500">Puncak Musim Hujan</h4>
            <p className="text-sm font-semibold text-slate-900 mt-1 font-sans">
              {selectedProvince ? selectedProvince.peakRainyMonths.join(", ") : "Menunggu pilihan stasiun duga"}
            </p>
            {selectedProvince && (
              <p className="text-xs text-slate-600 mt-0.5 line-clamp-1 font-sans">
                {selectedProvince.description}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
