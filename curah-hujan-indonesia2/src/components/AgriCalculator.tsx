import React, { useState } from "react";
import { PROVINCES, CROPS, MONTHLY_RAINFALL } from "../data";
import { ProvinceData, CropConfig } from "../types";
import { Sprout, CheckCircle2, AlertTriangle, XCircle, Info, Droplets, Search, ChevronDown, Check } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface AgriCalculatorProps {
  selectedProvinceId?: string;
  onSelectProvinceId?: (id: string) => void;
}

export default function AgriCalculator({ selectedProvinceId, onSelectProvinceId }: AgriCalculatorProps) {
  const [localProvinceId, setLocalProvinceId] = useState<string>(PROVINCES[1].id); // Default to Jabar
  const [selectedCropId, setSelectedCropId] = useState<string>(CROPS[0].id); // Default to Padi
  const [targetMonthIndex, setTargetMonthIndex] = useState<number>(10); // Default to November
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");

  const filteredProvinces = PROVINCES.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) || 
    p.island.toLowerCase().includes(search.toLowerCase())
  );

  const activeProvinceId = selectedProvinceId !== undefined ? selectedProvinceId : localProvinceId;
  const setActiveProvinceId = onSelectProvinceId !== undefined ? onSelectProvinceId : setLocalProvinceId;

  // Fetch current objects
  const province = PROVINCES.find((p) => p.id === activeProvinceId) || PROVINCES[0];
  const crop = CROPS.find((c) => c.id === selectedCropId) || CROPS[0];
  const monthData = MONTHLY_RAINFALL[targetMonthIndex] || MONTHLY_RAINFALL[0];

  // Logic: Calculate a dynamic monthly rainfall factor for this specific province
  // Province has a yearly total rainfall. The national monthly rainfall has a specific distribution.
  // We can weight national distribution by the province's relative factor compared to national average.
  // National Average is 2,702 mm. Our weighted calculation:
  const provinceWeight = province.rainfall / 2702;
  const estimatedLocalMonthRainfall = Math.round(monthData.rainfall * provinceWeight);

  // Determine suitability
  let suitability: "OPTIMAL" | "CONDITIONAL" | "UNSUITABLE" = "OPTIMAL";
  let suitabilityMessage = "";
  let suitabilityColor = "text-emerald-400 bg-emerald-500/10 border-emerald-500/30";
  let SuitabilityIcon = CheckCircle2;

  if (estimatedLocalMonthRainfall < crop.minRainfallMm) {
    // Too dry for this crop
    suitability = "CONDITIONAL";
    suitabilityMessage = `Curah hujan lokal estimasi (${estimatedLocalMonthRainfall} mm) berada DI BAWAH kisaran kebutuhan optimal ${crop.name} (${crop.minRainfallMm}-${crop.maxRainfallMm} mm). Perlu tambahan irigasi buatan intensif.`;
    suitabilityColor = "text-amber-800 bg-amber-50/70 border-amber-200";
    SuitabilityIcon = AlertTriangle;
  } else if (estimatedLocalMonthRainfall > crop.maxRainfallMm) {
    // Too wet for this crop
    if (crop.waterDemand === "Sangat Tinggi") {
      suitability = "OPTIMAL";
      suitabilityMessage = `Curah hujan estimasi (${estimatedLocalMonthRainfall} mm) sangat tinggi, namun tipe tanaman ${crop.name} toleran dan optimal terhadap genangan atau air berlimpah.`;
      suitabilityColor = "text-emerald-800 bg-emerald-50/70 border-emerald-200";
    } else {
      suitability = "UNSUITABLE";
      suitabilityMessage = `Curah hujan lokal estimasi (${estimatedLocalMonthRainfall} mm) MELEBIHI batas toleransi maksimum ${crop.name} (${crop.maxRainfallMm} mm). Risiko tinggi genangan air, pembusukan akar, rontok buah, atau serangan jamur patogen flora.`;
      suitabilityColor = "text-rose-800 bg-rose-50/70 border-rose-200";
      SuitabilityIcon = XCircle;
    }
  } else {
    // Perfect match
    suitability = "OPTIMAL";
    suitabilityMessage = `Estimasi curah hujan lokal (${estimatedLocalMonthRainfall} mm) sangat mendukung siklus tumbuh optimal tanaman ${crop.name} (${crop.minRainfallMm}-${crop.maxRainfallMm} mm) pada bulan ini tanpa irigasi sumur berat.`;
    suitabilityColor = "text-emerald-800 bg-emerald-50/70 border-emerald-200";
  }

  return (
    <div className="relative w-full rounded-3xl glass-panel p-6 shadow-sm z-10">
      <div className="mb-6">
        <span className="text-xs font-mono text-emerald-700 font-bold uppercase tracking-wider">
          SIMULATOR TANI
        </span>
        <h3 className="text-2xl font-serif text-slate-900 font-bold mt-0.5">
          Kalkulator Kesesuaian Agroklimat
        </h3>
        <p className="text-xs text-slate-650 mt-1">
          Simulasikan komoditas pertanian berdasarkan waktu tanam dan prakiraan curah hujan wilayah.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Input Form Column (5/12 width) */}
        <div className="lg:col-span-5 space-y-4">
          
          {/* Province Selector */}
          <div>
            <label className="block text-xs font-mono text-slate-705 font-bold uppercase tracking-wider mb-2">
              Pilih Wilayah / Provinsi
            </label>
            <div className="relative z-45">
              <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex items-center justify-between bg-white/45 backdrop-blur-[12.5px] border border-white/70 text-slate-800 text-[13px] px-4 py-3 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 font-bold shadow-[inset_0_1px_3px_rgba(255,255,255,0.75),0_8px_20px_rgba(31,38,135,0.06)] hover:bg-white/60 transition-all duration-300 group cursor-pointer"
              >
                <div className="flex items-center gap-2 text-left">
                  <div className="w-2.5 h-2.5 rounded-full bg-gradient-to-tr from-sky-450 to-blue-550 animate-pulse shadow-[0_0_8px_rgba(56,189,248,0.7)] shrink-0" />
                  <span className="text-slate-900 drop-shadow-[0_0.5px_0.5px_rgba(255,255,255,0.8)] line-clamp-1 font-sans font-extrabold">
                    {province.name} <span className="text-slate-550 font-semibold text-[11px] font-mono ml-1">({province.island})</span>
                  </span>
                </div>
                <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform duration-300 ${isOpen ? "rotate-180 text-blue-500" : ""}`} />
              </button>

              <AnimatePresence>
                {isOpen && (
                  <>
                    {/* Background absolute click overlay target */}
                    <div className="fixed inset-0 z-40 cursor-default" onClick={() => setIsOpen(false)} />
                    
                    {/* Liquid Glass Dropdown content */}
                    <motion.div
                      initial={{ opacity: 0, y: 12, scale: 0.95 }}
                      animate={{ opacity: 1, y: 4, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.95 }}
                      transition={{ type: "spring", stiffness: 380, damping: 24, mass: 0.65 }}
                      className="absolute left-0 right-0 top-full mt-1.5 bg-white/75 backdrop-blur-[18px] border border-white/85 rounded-2xl shadow-[0_20px_50px_rgba(31,38,135,0.18),inset_0_1.5px_3px_rgba(255,255,255,0.85)] overflow-hidden z-50 flex flex-col max-h-[350px] origin-top"
                    >
                      {/* Search Bar inside dropdown */}
                      <div className="p-2.5 border-b border-white/40 bg-white/30 flex items-center gap-2">
                        <Search className="w-4 h-4 text-slate-500 shrink-0 ml-1.5" />
                        <input
                          type="text"
                          value={search}
                          onChange={(e) => setSearch(e.target.value)}
                          placeholder="Cari provinsi atau pulau..."
                          className="w-full bg-white/50 border border-white/60 focus:border-blue-500/50 text-slate-900 text-xs px-2.5 py-2 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500/10 font-bold"
                          onClick={(e) => e.stopPropagation()}
                        />
                      </div>

                      {/* Province Lists scroll */}
                      <div className="overflow-y-auto max-h-[280px] p-1.5 scrollbar-thin">
                        {filteredProvinces.length > 0 ? (
                          filteredProvinces.map((prov) => {
                            const isItemSelected = prov.id === activeProvinceId;
                            return (
                              <button
                                type="button"
                                key={prov.id}
                                onClick={() => {
                                  setActiveProvinceId(prov.id);
                                  setIsOpen(false);
                                  setSearch(""); // Reset search after select
                                }}
                                className={`w-full text-left flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs sm:text-sm transition-all duration-200 cursor-pointer ${
                                  isItemSelected
                                    ? "bg-gradient-to-r from-blue-500/15 to-sky-500/10 border-l-[3.5px] border-blue-500 text-blue-900 font-extrabold shadow-[inset_0_1px_2px_rgba(255,255,255,0.5)] bg-sky-50/50"
                                    : "text-slate-700 hover:bg-white/50 hover:text-slate-950 font-bold border-l-[3.5px] border-transparent"
                                }`}
                              >
                                <div className="flex flex-col text-left">
                                  <span className="font-extrabold text-slate-900">{prov.name}</span>
                                  <span className="text-[10px] text-slate-500 font-mono mt-0.5">{prov.island}</span>
                                </div>
                                {isItemSelected && <Check className="w-4 h-4 text-blue-600 shrink-0" />}
                              </button>
                            );
                          })
                        ) : (
                          <div className="py-8 text-center text-xs text-slate-500 font-bold">
                            Tidak ditemukan hasil cocok
                          </div>
                        )}
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Month Selector */}
          <div>
            <label className="block text-xs font-mono text-slate-700 font-bold uppercase tracking-wider mb-2">
              Bulan target Penanaman
            </label>
            <div className="grid grid-cols-4 gap-1.5 bg-white/45 p-2 rounded-xl border border-white/60 shadow-sm">
              {MONTHLY_RAINFALL.map((m, index) => (
                <button
                  type="button"
                  key={m.month}
                  onClick={() => setTargetMonthIndex(index)}
                  className={`py-1.5 rounded-lg text-xs font-mono cursor-pointer transition-all ${
                    targetMonthIndex === index
                      ? "bg-emerald-600 text-white shadow font-bold"
                      : "text-slate-600 hover:text-slate-950 hover:bg-white/50 font-semibold"
                  }`}
                >
                  {m.month}
                </button>
              ))}
            </div>
          </div>

          {/* Crop Selector */}
          <div>
            <label className="block text-xs font-mono text-slate-700 font-bold uppercase tracking-wider mb-2">
              Komoditas Pertanian
            </label>
            <div className="grid grid-cols-1 gap-2">
              {CROPS.map((c) => {
                const isActive = selectedCropId === c.id;
                return (
                  <button
                    type="button"
                    key={c.id}
                    onClick={() => setSelectedCropId(c.id)}
                    className={`flex items-center justify-between text-left p-3.5 rounded-xl border cursor-pointer transition-all ${
                      isActive
                        ? "bg-emerald-50/70 border-emerald-500 text-emerald-950 ring-1 ring-emerald-500/30 font-semibold shadow-sm"
                        : "bg-white/45 border-slate-200 hover:bg-white/80 hover:border-slate-300 text-slate-600"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`p-1.5 rounded-lg shrink-0 ${
                          isActive ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        <Sprout className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900">{c.name}</p>
                        <p className={`text-[10px] mt-0.5 line-clamp-1 ${
                          isActive ? "text-emerald-800/80" : "text-slate-500"
                        }`}>
                          {c.description}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded-full ${
                        c.waterDemand === "Sangat Tinggi"
                          ? "bg-blue-50 text-blue-700 border border-blue-100"
                          : c.waterDemand === "Tinggi"
                          ? "bg-cyan-50 text-cyan-700 border border-cyan-100"
                          : "bg-amber-50 text-amber-700 border border-amber-100"
                      }`}
                    >
                      Air: {c.waterDemand}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

        </div>

        {/* Computations / Output Analysis Column (7/12 width) */}
        <div className="lg:col-span-7 flex flex-col justify-between space-y-6 bg-white/30 border border-white/65 p-6 rounded-2xl shadow-sm">
          
          {/* Header Assessment Summary */}
          <div>
            <h4 className="text-xs font-mono text-slate-700 font-bold uppercase tracking-widest">
              HASIL ANALISIS AGROKLIMAT
            </h4>

            {/* Micro-Gauge estimated result */}
            <div className="flex items-center justify-between border-b border-slate-200 pb-4 mt-3">
              <div>
                <span className="text-[10px] text-slate-500 font-mono font-medium">Curah Hujan Lokal Estimasi</span>
                <p className="text-3xl font-mono font-bold text-slate-900 flex items-baseline gap-1.5 mt-0.5">
                  {estimatedLocalMonthRainfall}
                  <span className="text-sm font-sans font-normal text-slate-600">mm / bulan</span>
                </p>
              </div>
              <div className="flex items-center gap-2">
                <div className="bg-blue-50 p-2 rounded-xl text-blue-600 border border-blue-100 animate-pulse" title="Kebutuhan Tanaman">
                  <Droplets className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[9px] text-slate-500 font-mono block leading-none">Syarat Optimal</span>
                  <span className="text-xs font-mono font-bold text-slate-900 mt-0.5 block">
                    {crop.minRainfallMm} - {crop.maxRainfallMm} mm
                  </span>
                </div>
              </div>
            </div>

            {/* Suitability Chip Indicator */}
            <div className={`mt-5 border rounded-2xl p-4 flex gap-3 items-start ${suitabilityColor}`}>
              <SuitabilityIcon className="w-5 h-5 shrink-0 mt-0.5" />
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest font-bold">
                  Kecocokan: {suitability === "OPTIMAL" ? "SANGAT OPTIMAL" : suitability === "CONDITIONAL" ? "COCOK BERSYARAT" : "RISIKO TINGGI / KURANG COCOK"}
                </span>
                <p className="text-xs font-sans text-slate-700 leading-relaxed font-semibold mt-1">
                  {suitabilityMessage}
                </p>
              </div>
            </div>
          </div>

          {/* Crop Profile Summary Card */}
          <div className="p-4 rounded-xl bg-emerald-50/50 border border-emerald-100 shadow-xs">
            <span className="text-[10px] font-mono text-emerald-700 block tracking-widest font-bold">
              KOMODITAS: {crop.name}
            </span>
            <p className="text-xs text-slate-700 leading-relaxed mt-1.5 font-medium">
              {crop.recommendation}
            </p>
          </div>

          {/* Actionable Agro-tips checklist */}
          <div>
            <span className="text-[10px] font-mono text-slate-755 font-bold block uppercase tracking-widest">
              Langkah Mitigasi & Praktik Tani Terbaik ({monthData.month})
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
              <div className="flex items-start gap-2.5">
                <span className="h-5 w-5 rounded-full bg-emerald-100 border border-emerald-250 text-emerald-700 flex items-center justify-center text-xs shrink-0 font-bold font-mono">1</span>
                <div>
                  <h5 className="text-xs font-bold text-slate-900">Drainase Lahan</h5>
                  <p className="text-[10px] text-slate-600 mt-0.5 leading-snug">
                    {estimatedLocalMonthRainfall > 250 
                      ? "Buka parit pembuangan air secara berkala untuk cegah pembusukan akar." 
                      : "Bersihkan gulma and lakukan mulsa pelindung kelembaban."}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <span className="h-5 w-5 rounded-full bg-emerald-100 border border-emerald-250 text-emerald-700 flex items-center justify-center text-xs shrink-0 font-bold font-mono">2</span>
                <div>
                  <h5 className="text-xs font-bold text-slate-900">
                    {estimatedLocalMonthRainfall > 250 ? "Pengendalian Jamur" : "Penyiraman Sumur"}
                  </h5>
                  <p className="text-[10px] text-slate-600 mt-0.5 leading-snug">
                    {estimatedLocalMonthRainfall > 250
                      ? "Lakukan aplikasi fungisida organik preventif tiap kali selesai hujan lebat berkelanjutan."
                      : "Jadwalkan siram air di pagi hari saat evaporasi permukaan masih rendah."}
                  </p>
                </div>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
