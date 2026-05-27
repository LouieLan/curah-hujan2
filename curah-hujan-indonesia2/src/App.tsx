import React, { useState, useEffect } from "react";
import { PROVINCES } from "./data";
import { ProvinceData } from "./types";
import MapIndonesia from "./components/MapIndonesia";
import SeasonalChart from "./components/SeasonalChart";
import AgriCalculator from "./components/AgriCalculator";

import {
  CloudRain,
  Search,
  Filter,
  ArrowUpDown,
  Sun,
  CloudLightning,
  Globe,
  Info,
  ExternalLink,
  ChevronRight,
  TrendingUp,
  MapPin,
  Calendar,
  AlertTriangle,
  ChevronDown,
  Check
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  const [selectedProvince, setSelectedProvince] = useState<ProvinceData | null>(PROVINCES[1]); // Default Jabar
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIslandFilter, setSelectedIslandFilter] = useState("all");
  const [sortBy, setSortBy] = useState<"rainfall-desc" | "rainfall-asc" | "name-asc" | "days-desc">("rainfall-desc");
  const [isSortOpen, setIsSortOpen] = useState(false);
  
  // Quick stats computed locally
  const avgNationalRainfall = 2702;
  const countHighRainfall = PROVINCES.filter(p => p.rainfall > 3000).length;

  // Filter & Sort list
  const filteredProvinces = PROVINCES.filter((prov) => {
    const matchesSearch = prov.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          prov.capital.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesIsland = selectedIslandFilter === "all" || prov.island === selectedIslandFilter;
    return matchesSearch && matchesIsland;
  }).sort((a, b) => {
    if (sortBy === "rainfall-desc") return b.rainfall - a.rainfall;
    if (sortBy === "rainfall-asc") return a.rainfall - b.rainfall;
    if (sortBy === "name-asc") return a.name.localeCompare(b.name);
    if (sortBy === "days-desc") return b.rainyDays - a.rainyDays;
    return 0;
  });

  const handleIslandTabChange = (island: string) => {
    setSelectedIslandFilter(island);
  };

  return (
    <div className="min-h-screen bg-gradient-to-tr from-[#b8c2cc] via-[#dce2e9] to-[#edf1f5] text-slate-800 font-sans selection:bg-blue-600/20 selection:text-blue-800 relative overflow-hidden">
      
      {/* High-Fidelity 3D Glass Ambient Scene matching the reference photo exactly */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden select-none z-0">
        {/* Colorful lighting & lens flare shines refracting onto glass sheets */}
        <div className="absolute top-[-10%] left-[-10%] w-[120%] h-[120%] rainbow-light-leak opacity-90" />
        <div className="absolute top-[8%] left-[20%] w-[75%] h-[550px] light-shine-beam -rotate-12 opacity-80" />
        <div className="absolute top-[30%] right-[3%] w-[60%] h-[350px] light-shine-beam -rotate-45 opacity-50" />
        
        {/* Floating Gloss Spheres and Glass Panels from the reference picture */}
        {/* Central glowing glass sphere with nested blue-indigo core */}
        <div className="absolute top-[16%] right-[8%] w-[260px] h-[260px] md:w-[360px] md:h-[360px] rounded-full glass-sphere-glowing z-0 animate-pulse" style={{ animationDuration: "14s" }} />
        
        {/* Secondary floating glass disks/circles overlapping the scene */}
        <div className="absolute top-[10%] right-[34%] w-[190px] h-[190px] md:w-[250px] md:h-[250px] rounded-full bg-white/10 border border-white/65 backdrop-blur-sm shadow-[inset_4px_4px_12px_rgba(255,255,255,0.7),_0_12px_28px_rgba(0,0,0,0.04)] transform -rotate-[20deg]" />
        <div className="absolute top-[42%] right-[25%] w-[130px] h-[130px] md:w-[170px] md:h-[170px] rounded-full bg-white/15 border border-white/60 backdrop-blur-md shadow-[inset_3px_3px_8px_rgba(255,255,255,0.8),_0_8px_20px_rgba(0,0,0,0.03)]" />
        
        {/* Glass rings & bubbles as seen on left and bottom */}
        <div className="absolute top-[32%] left-[24%] w-[70px] h-[70px] rounded-full glass-ring" />
        <div className="absolute bottom-[30%] left-[6%] w-[110px] h-[110px] rounded-full bg-white/10 border border-white/45 backdrop-blur-[4px] shadow-[inset_2px_2px_6px_rgba(255,255,255,0.5)]" />
        <div className="absolute bottom-[8%] right-[14%] w-[160px] h-[160px] md:w-[230px] md:h-[230px] rounded-full glass-sphere-glowing opacity-90" />
        <div className="absolute top-[4%] left-[42%] w-[90px] h-[90px] rounded-full bg-gradient-to-tr from-slate-200/40 to-white/70 border border-white/80 shadow-md backdrop-blur-sm" />
        <div className="absolute top-[40%] left-[3%] w-[200px] h-[200px] rounded-full bg-white/5 border border-white/35 shadow-sm backdrop-blur-[2px]" />
      </div>
      
      {/* Floating Header Navigation Bar */}
      <nav className="sticky top-0 z-50 glass-panel bg-white/35 backdrop-blur-xl px-6 py-4 border-b border-white/50">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          
          {/* Logo Brand Title */}
          <div className="flex items-center gap-3">
            <div className="p-2 w-10 h-10 bg-gradient-to-tr from-blue-600 to-indigo-650 rounded-xl flex items-center justify-center text-white shadow-md shadow-blue-500/20">
              <CloudRain className="w-5.5 h-5.5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-serif font-extrabold text-lg tracking-wide text-slate-900">
                  Data Curah Hujan
                </span>
                <span className="text-[10px] font-mono font-bold bg-blue-600/10 border border-blue-600/20 text-blue-700 px-1.5 py-0.5 rounded-full uppercase">
                  BMKG & WB
                </span>
              </div>
              <span className="text-[10px] text-slate-500 font-mono tracking-wider block">
                INDONESIAN RAINFALL MONITOR
              </span>
            </div>
          </div>

          {/* Quick Nav Links */}
          <div className="hidden md:flex items-center gap-6 text-sm font-semibold">
            <a href="#overview" className="text-slate-650 hover:text-blue-700 transition-colors">
              Ikhtisar
            </a>
            <a href="#seasonal" className="text-slate-650 hover:text-blue-700 transition-colors">
              Pola Bulanan
            </a>
            <a href="#map" className="text-slate-650 hover:text-blue-700 transition-colors">
              Peta Interaktif
            </a>
            <a href="#wilayah" className="text-slate-650 hover:text-blue-700 transition-colors">
              Per Wilayah
            </a>
            <a href="#kalkulator-tani" className="text-slate-650 hover:text-emerald-700 transition-colors flex items-center gap-1.5 bg-emerald-600/10 border border-emerald-500/20 text-emerald-700 px-3 py-1 rounded-full">
              Simulator Tani
            </a>
          </div>

          {/* User Email Sign in Status Indicator */}
          <div className="flex items-center gap-3">
            <span className="hidden lg:inline text-xs font-mono text-slate-500 border-r border-slate-300 pr-3">
              2026-05-27
            </span>
            <div className="text-xs bg-white/40 border border-white/80 px-3 py-1.5 rounded-xl font-mono text-slate-700 shadow-sm">
              dylantresna31@gmail.com
            </div>
          </div>

        </div>
      </nav>

      {/* Hero Section Container */}
      <header className="relative max-w-7xl mx-auto px-6 pt-12 pb-16 flex flex-col items-center">
        
        {/* ENJOY RAIN stylization overlap overlay */}
        <div className="absolute top-24 left-1/2 -translate-x-1/2 text-[100px] sm:text-[140px] md:text-[180px] font-extrabold font-serif italic text-white/40 pointer-events-none select-none tracking-widest leading-none text-center">
          Enjoy Rain
        </div>

        {/* Central Floating Card Frame - Curah Hujan Indonesia */}
        <div className="relative mt-8 max-w-xl text-center glass-panel p-8 rounded-3xl z-10 hover:scale-[1.01]">
          <span className="text-[10px] font-mono text-blue-600 uppercase tracking-widest font-extrabold">
            Curah Hujan Indonesia
          </span>
          <p className="text-slate-700 text-xs sm:text-sm mt-3 leading-relaxed">
            Data curah hujan tahunan nasional berdasarkan pengamatan <strong className="text-slate-900">BMKG (Badan Meteorologi Klimatologi dan Geofisika)</strong> dan <strong className="text-slate-900">World Bank Open Data</strong>. Indonesia termasuk negara tropis dengan intensitas curah hujan paling melimpah di dunia.
          </p>
          <div className="flex items-center justify-center gap-1.5 mt-4 text-[10px] font-mono text-slate-500 bg-white/60 w-fit mx-auto px-2.5 py-1 rounded-full border border-white">
            <span>Sumber:</span>
            <span className="text-slate-700">World Bank Open Data & BMKG</span>
            <ExternalLink className="w-2.5 h-2.5 text-slate-500" />
          </div>
        </div>
      </header>

      {/* Main Container Core Sections Wrapper */}
      <main className="max-w-7xl mx-auto px-6 pb-24 space-y-12 relative z-10">
        
        {/* SECTION 1: OVERVIEW CARD GRID */}
        <section id="overview" className="scroll-mt-24 space-y-6">
          <div className="border-l-4 border-blue-600 pl-4">
            <span className="text-xs font-mono text-slate-500 font-bold tracking-widest block uppercase">
              OVERVIEW
            </span>
            <h2 className="text-4xl font-serif text-slate-900 font-bold mt-1">
              Data Curah Hujan
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            {/* Card 01 */}
            <div className="group relative glass-panel p-6 rounded-2xl shadow-sm hover:translate-y-[-2px]">
              <span className="absolute top-4 right-5 text-xs font-mono font-bold text-slate-400 group-hover:text-blue-600 transition-colors">
                01
              </span>
              <div className="h-10 w-10 rounded-xl bg-blue-100/50 text-blue-600 flex items-center justify-center mb-4 border border-blue-200/40">
                <Globe className="w-5 h-5" />
              </div>
              <h3 className="text-2xl font-mono font-bold text-slate-900 tracking-tight">
                2.702 mm
              </h3>
              <p className="text-[11px] font-mono text-slate-500 uppercase tracking-widest mt-1">
                Rata-Rata Curah Hujan
              </p>
              <p className="text-xs text-slate-650 mt-2.5 leading-relaxed">
                Indonesia menerima rata-rata curah hujan kumulatif tahunan 2.702 mm, menjadikannya salah satu yang paling basah global.
              </p>
            </div>

            {/* Card 02 */}
            <div className="group relative glass-panel p-6 rounded-2xl shadow-sm hover:translate-y-[-2px]">
              <span className="absolute top-4 right-5 text-xs font-mono font-bold text-slate-400 group-hover:text-emerald-600 transition-colors">
                02
              </span>
              <div className="h-10 w-10 rounded-xl bg-emerald-100/50 text-emerald-600 flex items-center justify-center mb-4 border border-emerald-200/40">
                <CloudRain className="w-5 h-5" />
              </div>
              <h3 className="text-2xl font-mono font-bold text-slate-900 tracking-tight">
                170+ Hari
              </h3>
              <p className="text-[11px] font-mono text-slate-500 uppercase tracking-widest mt-1">
                Hari Hujan Per Tahun
              </p>
              <p className="text-xs text-slate-650 mt-2.5 leading-relaxed">
                Rata-rata frekuensi terjadinya hujan di atas permukaan tanah mencapai lebih dari 170 hari dalam siklus pertahun.
              </p>
            </div>

            {/* Card 03 */}
            <div className="group relative glass-panel p-6 rounded-2xl shadow-sm hover:translate-y-[-2px]">
              <span className="absolute top-4 right-5 text-xs font-mono font-bold text-slate-400 group-hover:text-indigo-600 transition-colors">
                03
              </span>
              <div className="h-10 w-10 rounded-xl bg-indigo-100/50 text-indigo-600 flex items-center justify-center mb-4 border border-indigo-200/40">
                <TrendingUp className="w-5 h-5" />
              </div>
              <h3 className="text-2xl font-mono font-bold text-slate-900 tracking-tight">
                17.000+ Pulau
              </h3>
              <p className="text-[11px] font-mono text-slate-500 uppercase tracking-widest mt-1">
                Garis Pulau Tercakup
              </p>
              <p className="text-xs text-slate-650 mt-2.5 leading-relaxed">
                Database prakiraan agroklimatologi ekuator ini mengawasi pola variabilitas cuaca melintasi kepulauan Indonesia.
              </p>
            </div>

            {/* Card 04 */}
            <div className="group relative glass-panel p-6 rounded-2xl shadow-sm hover:translate-y-[-2px]">
              <span className="absolute top-4 right-5 text-xs font-mono font-bold text-slate-400 group-hover:text-amber-600 transition-colors">
                04
              </span>
              <div className="h-10 w-10 rounded-xl bg-amber-100/50 text-amber-600 flex items-center justify-center mb-4 border border-amber-200/40">
                <Sun className="w-5 h-5" />
              </div>
              <h3 className="text-2xl font-mono font-bold text-slate-900 tracking-tight">
                3 Pola Musim
              </h3>
              <p className="text-[11px] font-mono text-slate-500 uppercase tracking-widest mt-1">
                Kategori Musiman Utama
              </p>
              <p className="text-xs text-slate-650 mt-2.5 leading-relaxed">
                Mengalami pembagian siklus musiman tropis: Musim Hujan lebat, Transisi (Pancaroba), dan Musim Kemarau.
              </p>
            </div>

          </div>
        </section>

        {/* SECTION 2: INTERACTIVE SEASONAL MONTHLY BAR CHART */}
        <section id="seasonal" className="scroll-mt-24 pt-4">
          <SeasonalChart />
        </section>

        {/* SECTION 3: INTERACTIVE VECTOR MAP */}
        <section id="map" className="scroll-mt-24 pt-4">
          <MapIndonesia
            selectedProvince={selectedProvince}
            onSelectProvince={setSelectedProvince}
          />
        </section>

        {/* ECO-AGRI SIMULATOR */}
        <div id="kalkulator-tani" className="scroll-mt-24 pt-4">
          <AgriCalculator
            selectedProvinceId={selectedProvince?.id}
            onSelectProvinceId={(id) => {
              const found = PROVINCES.find((p) => p.id === id);
              if (found) setSelectedProvince(found);
            }}
          />
        </div>

        {/* SECTION 4: DETAILED LIST OF RAINFALL BY PROVINCES */}
        <section id="wilayah" className="scroll-mt-24 pt-4 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-l-4 border-blue-600 pl-4">
            <div>
              <span className="text-xs font-mono text-slate-500 font-bold tracking-widest block uppercase">
                PER WILAYAH
              </span>
              <h2 className="text-4xl font-serif text-slate-900 font-bold mt-1">
                Curah Hujan Per Provinsi
              </h2>
              <p className="text-xs text-slate-650 mt-1">
                Detail records tahunan rata-rata dan pola meteorologi 38 provinsi di Indonesia.
              </p>
            </div>
            
            {/* Quick Stat Note */}
            <div className="bg-white/40 border border-white/75 p-3 rounded-xl flex items-center gap-2.5 max-w-xs self-start shadow-sm">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-500 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-600"></span>
              </span>
              <p className="text-[10px] text-slate-700 leading-normal">
                Ada <strong className="text-blue-700">{countHighRainfall} Provinsi</strong> dengan hujan di atas ekuivalen 3.000 mm / tahun.
              </p>
            </div>
          </div>

          {/* Search, Island Filters and Sorting bar */}
          <div className="glass-panel p-5 rounded-3xl space-y-4 shadow-sm relative z-30">
            
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
              
              {/* Search input field */}
              <div className="md:col-span-4 relative">
                <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari provinsi atau ibukota..."
                  className="w-full bg-white/40 border border-slate-200/60 focus:border-blue-500 text-slate-850 text-xs sm:text-sm pl-10 pr-4 py-3 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500/20"
                />
              </div>

              {/* Sorting option select dropdown */}
              <div className="md:col-span-3 relative">
                <button
                  type="button"
                  onClick={() => setIsSortOpen(!isSortOpen)}
                  className="w-full flex items-center justify-between bg-white/45 backdrop-blur-[12.5px] border border-white/70 text-slate-800 text-xs sm:text-sm px-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 font-bold shadow-[inset_0_1px_3px_rgba(255,255,255,0.75),0_8px_20px_rgba(31,38,135,0.06)] hover:bg-white/60 transition-all duration-300 group cursor-pointer"
                >
                  <div className="flex items-center gap-2 text-left text-slate-850">
                    <ArrowUpDown className="w-4 h-4 text-slate-500 shrink-0" />
                    <span className="font-extrabold text-slate-900 drop-shadow-[0_0.5px_0.5px_rgba(255,255,255,0.8)]">
                      {
                        {
                          "rainfall-desc": "Curah Hujan (Tertinggi)",
                          "rainfall-asc": "Curah Hujan (Terendah)",
                          "name-asc": "Nama Provinsi (A-Z)",
                          "days-desc": "Hari Hujan Terbanyak"
                        }[sortBy]
                      }
                    </span>
                  </div>
                  <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform duration-300 ${isSortOpen ? "rotate-180 text-blue-500" : ""}`} />
                </button>

                <AnimatePresence>
                  {isSortOpen && (
                    <>
                      {/* Background absolute click overlay target */}
                      <div className="fixed inset-0 z-40 cursor-default" onClick={() => setIsSortOpen(false)} />
                      
                      {/* Liquid Glass Dropdown content */}
                      <motion.div
                        initial={{ opacity: 0, y: 12, scale: 0.95 }}
                        animate={{ opacity: 1, y: 4, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.95 }}
                        transition={{ type: "spring", stiffness: 380, damping: 24, mass: 0.65 }}
                        className="absolute left-0 right-0 top-full mt-1.5 bg-white/75 backdrop-blur-[18px] border border-white/85 rounded-2xl shadow-[0_20px_50px_rgba(31,38,135,0.18),inset_0_1.5px_3px_rgba(255,255,255,0.85)] overflow-hidden z-50 flex flex-col p-1.5 origin-top"
                      >
                        {(
                          [
                            { value: "rainfall-desc", label: "Curah Hujan (Tertinggi)" },
                            { value: "rainfall-asc", label: "Curah Hujan (Terendah)" },
                            { value: "name-asc", label: "Nama Provinsi (A-Z)" },
                            { value: "days-desc", label: "Hari Hujan Terbanyak" },
                          ] as const
                        ).map((opt) => {
                          const isSelected = opt.value === sortBy;
                          return (
                            <button
                              type="button"
                              key={opt.value}
                              onClick={() => {
                                setSortBy(opt.value);
                                setIsSortOpen(false);
                              }}
                              className={`w-full text-left flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs sm:text-sm transition-all duration-200 cursor-pointer ${
                                isSelected
                                  ? "bg-gradient-to-r from-blue-500/15 to-sky-500/10 border-l-[3.5px] border-blue-500 text-blue-900 font-extrabold shadow-[inset_0_1px_2px_rgba(255,255,255,0.5)] bg-sky-50/50"
                                  : "text-slate-700 hover:bg-white/50 hover:text-slate-950 font-bold border-l-[3.5px] border-transparent"
                              }`}
                            >
                              <span className="font-extrabold text-slate-800">{opt.label}</span>
                              {isSelected && <Check className="w-4 h-4 text-blue-600 shrink-0" />}
                            </button>
                          );
                        })}
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>

              {/* Reset to defaults button */}
              {(searchQuery !== "" || selectedIslandFilter !== "all") && (
                <button
                  onClick={() => {
                     setSearchQuery("");
                     setSelectedIslandFilter("all");
                  }}
                  className="md:col-span-2 text-xs font-mono font-bold text-red-650 hover:text-red-800 bg-red-100 hover:bg-red-200/50 border border-red-200 px-4 py-2.5 rounded-xl transition-all self-center cursor-pointer"
                >
                  Hapus Filter
                </button>
              )}

            </div>

            {/* Island Tabs Filter lists */}
            <div className="border-t border-white/40 pt-4 flex items-center gap-2 overflow-x-auto whitespace-nowrap pb-1 scrollbar select-none">
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest mr-2.5 flex items-center gap-1.5 shrink-0">
                <Filter className="w-3.5 h-3.5" />
                Saring Pulau:
              </span>

              {[
                { key: "all", label: "Semua Wilayah" },
                { key: "Sumatera", label: "Sumatera" },
                { key: "Jawa", label: "Jawa" },
                { key: "Kalimantan", label: "Kalimantan" },
                { key: "Sulawesi", label: "Sulawesi" },
                { key: "Kepulauan Nusa Tenggara", label: "Nusa Tenggara & Bali" },
                { key: "Kepulauan Maluku & Papua", label: "Maluku & Papua" }
              ].map((tab) => {
                const isActive = selectedIslandFilter === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => handleIslandTabChange(tab.key)}
                    className={`px-4 py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition-all ${
                      isActive
                        ? "bg-blue-600 text-white shadow font-bold scale-[1.01]"
                        : "bg-white/30 border border-slate-200/50 text-slate-650 hover:bg-white/60 hover:text-slate-900"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

          </div>

          {/* Provinces Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredProvinces.length === 0 ? (
              <div className="col-span-full py-16 text-center glass-panel rounded-3xl p-8">
                <Info className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                <h4 className="text-slate-800 font-bold text-lg">Pencarian Tidak Ditemukan</h4>
                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                  Tidak ada provinsi atau ibukota yang cocok dengan kata kunci &quot;{searchQuery}&quot; pada saringan wilayah tersebut.
                </p>
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedIslandFilter("all");
                  }}
                  className="mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white rounded-xl transition-all shadow"
                >
                  Lihat Semua Wilayah
                </button>
              </div>
            ) : (
              filteredProvinces.map((prov) => {
                const isSelectedOnMap = selectedProvince?.id === prov.id;
                
                // Compare with national average for custom relative label
                const relativeDiff = prov.rainfall - avgNationalRainfall;
                const isHigherThanAvg = relativeDiff >= 0;

                return (
                  <div
                    key={prov.id}
                    onClick={() => {
                      setSelectedProvince(prov);
                      // Scroll to target components if wished
                      const mapSection = document.getElementById("map");
                      mapSection?.scrollIntoView({ behavior: "smooth" });
                    }}
                    className={`cursor-pointer group text-left relative p-5 rounded-2xl border transition-all duration-300 flex flex-col justify-between ${
                      isSelectedOnMap
                        ? "bg-white/80 border-blue-500 ring-2 ring-blue-500/15 shadow-md scale-[1.01]"
                        : "glass-panel hover:bg-white/65"
                    }`}
                  >
                    
                    {/* Upper region information */}
                    <div>
                      <div className="flex items-center justify-between gap-2.5">
                        <span className="text-[10px] bg-white/60 text-slate-600 border border-slate-200 px-2 py-0.5 rounded-full font-mono">
                          {prov.island}
                        </span>
                        
                        {/* Higher/lower than national baseline badge */}
                        <span
                          className={`text-[9px] font-mono font-bold leading-none px-1.5 py-0.5 rounded ${
                            isHigherThanAvg
                              ? "text-emerald-700 bg-emerald-100"
                              : "text-amber-700 bg-amber-100"
                          }`}
                        >
                          {isHigherThanAvg ? "DI ATAS NASIONAL" : "DI BAWAH NASIONAL"}
                        </span>
                      </div>

                      <h3 className="text-xl font-bold font-serif text-slate-900 group-hover:text-blue-600 transition-colors mt-3">
                        {prov.name}
                      </h3>
                      <p className="text-xs text-slate-600 mt-1 tracking-wide line-clamp-2">
                        {prov.description}
                      </p>
                    </div>

                    {/* Meteorological statistical numbers section */}
                    <div className="border-t border-slate-200/60 pt-4 mt-4 space-y-3">
                      
                      {/* Metric 01: Rainfall level */}
                      <div className="flex items-baseline justify-between select-none">
                        <span className="text-xs text-slate-500">Curah Hujan Rata-Rata:</span>
                        <div className="text-right">
                          <span className="text-base font-mono font-bold text-slate-800">
                            {prov.rainfall.toLocaleString()}
                          </span>
                          <span className="text-[10px] text-slate-500 font-mono ml-0.5">
                            mm/tahun
                          </span>
                        </div>
                      </div>

                      {/* Progress/Metric percentage bar */}
                      <div className="relative w-full h-1 bg-slate-200 rounded-full overflow-hidden">
                        <div
                          className={`absolute top-0 left-0 h-full rounded-full transition-all duration-500 ${
                            isHigherThanAvg ? "bg-blue-600" : "bg-amber-500"
                          }`}
                          style={{
                            width: `${Math.min(
                              (prov.rainfall / 4500) * 100, // scale relative to peak max
                              100
                            )}%`,
                          }}
                        />
                      </div>

                      {/* Metric 02: Rainy days per year */}
                      <div className="flex items-center justify-between select-none">
                        <span className="text-xs text-slate-500">Intensitas Frekuensi:</span>
                        <div className="text-right">
                          <span className="text-sm font-mono text-slate-700 font-semibold">
                            {prov.rainyDays}
                          </span>
                          <span className="text-[10px] text-slate-500 font-mono ml-0.5">
                            Hari Hujan / Tahun
                          </span>
                        </div>
                      </div>

                    </div>

                    {/* Small map indicator CTA at footer bottom */}
                    <div className="mt-4 pt-3 border-t border-slate-200/50 text-[10px] text-slate-500 font-mono flex items-center justify-between">
                      <span>Klasifikasi: {prov.climateType}</span>
                      <span className="font-bold text-blue-600 group-hover:underline inline-flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                        Fokus Peta <ChevronRight className="w-3 h-3" />
                      </span>
                    </div>

                  </div>
                );
              })
            )}
          </div>
        </section>

      </main>

      {/* Modern designed footer bar */}
      <footer className="border-t border-white/50 glass-panel mt-16 py-12 select-none text-center relative overflow-hidden">
        
        {/* Atmosphere decoration dots */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[800px] h-[150px] bg-blue-400/10 rounded-full blur-[90px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6 relative z-10 text-slate-700">
          <div className="text-left">
            <div className="flex items-center justify-center md:justify-start gap-2">
              <span className="font-serif font-extrabold text-slate-800">Curah Hujan Indonesia</span>
              <span className="text-[9px] font-mono bg-white/60 border border-slate-200 text-slate-600 px-1.5 rounded">v2.5</span>
            </div>
            <p className="text-xs text-slate-600 mt-1.5 leading-normal max-w-sm mx-auto md:mx-0">
              Sistem visualisasi data metrik iklim, agroklimatologi, dan pendampingan pertanian berbasis kecerdasan buatan.
            </p>
          </div>

          <div className="text-xs text-slate-500 font-mono">
            &copy; 2026 Curah Hujan Indonesia. Pengamatan Agroklimat Ekuator BMKG.
          </div>
        </div>
      </footer>

    </div>
  );
}
