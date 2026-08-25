import React, { useMemo } from 'react';
import { District, PlantRecord } from '../types';
import { ALL_PLANTS, HIGH_RISK_PLANTS } from '../data/plantsData';
import { STATE_KPIS } from '../data/districtData';
import { DISTRICT_SIMULATION_DATA } from '../data/simulationData';
import { PahangNetworkSchematic } from './PahangNetworkSchematic';
import { 
  Droplets, 
  ShieldAlert, 
  Sparkles, 
  Sliders, 
  ArrowRight, 
  Activity, 
  CheckCircle2, 
  AlertTriangle, 
  MapPin, 
  Compass,
  FileText,
  Search,
  Layers,
  TrendingDown,
  Info,
  Wrench,
  Gauge,
  Waves,
  ArrowUpRight,
  Target
} from 'lucide-react';

interface OverviewProps {
  selectedDistrict: District;
  onSelectDistrict: (district: District) => void;
  selectedPlant: PlantRecord | null;
  onSelectPlant: (plant: PlantRecord) => void;
  onNavigateToRisks: (plantName?: string) => void;
  onNavigateToSimulation: (plantNameOrScenario?: string) => void;
}

export const Overview: React.FC<OverviewProps> = ({
  selectedDistrict,
  onSelectDistrict,
  selectedPlant,
  onSelectPlant,
  onNavigateToRisks,
  onNavigateToSimulation,
}) => {
  // Filtered statistics based on district selection
  const filteredPlants = useMemo(() => {
    return selectedDistrict === 'All Districts'
      ? ALL_PLANTS
      : ALL_PLANTS.filter(p => p.district.toLowerCase() === selectedDistrict.toLowerCase());
  }, [selectedDistrict]);

  const currentProductionM3 = useMemo(() => filteredPlants.reduce((sum, p) => sum + p.productionM3, 0), [filteredPlants]);
  const currentBilledM3 = useMemo(() => filteredPlants.reduce((sum, p) => sum + p.billedTotalM3, 0), [filteredPlants]);
  const currentNrwM3 = useMemo(() => filteredPlants.reduce((sum, p) => sum + p.nrwM3, 0), [filteredPlants]);
  const currentNrwPct = currentProductionM3 > 0 ? ((currentNrwM3 / currentProductionM3) * 100) : 0;
  
  const criticalPlants = useMemo(() => filteredPlants.filter(p => p.predictedRiskBand === 'Critical'), [filteredPlants]);
  const highRiskPlants = useMemo(() => filteredPlants.filter(p => p.predictedRiskBand === 'High'), [filteredPlants]);
  const criticalCount = criticalPlants.length;
  const highRiskCount = highRiskPlants.length;

  // Ranked hotspots for current scope (Statewide or District-specific)
  const rankedHotspots = useMemo(() => {
    if (selectedDistrict === 'All Districts') {
      return HIGH_RISK_PLANTS;
    }
    return [...filteredPlants].sort((a, b) => b.predictedNrwPct - a.predictedNrwPct);
  }, [selectedDistrict, filteredPlants]);

  // District-specific engineering aggregates
  const districtPipeLengthKm = useMemo(() => filteredPlants.reduce((sum, p) => sum + p.pipeLengthKm, 0), [filteredPlants]);
  const avgMeterAge = useMemo(() => {
    if (filteredPlants.length === 0) return 5.8;
    return filteredPlants.reduce((sum, p) => sum + p.avgMeterAgeYears, 0) / filteredPlants.length;
  }, [filteredPlants]);

  // Contextual projected water recovery
  const projectedRecovery = useMemo(() => {
    if (selectedDistrict === 'All Districts') {
      return {
        monthlyM3: 2432000,
        formattedText: '+2.43M m³/month',
        annualM3: 29184000,
        formattedAnnualText: '29.18M m³/year',
      };
    }
    
    // District-specific simulation recovery
    const distSim = DISTRICT_SIMULATION_DATA.find(d => d.district.toLowerCase() === selectedDistrict.toLowerCase());
    if (distSim && distSim.estimatedWaterSavedM3Month > 0) {
      const val = distSim.estimatedWaterSavedM3Month;
      return {
        monthlyM3: val,
        formattedText: val >= 1000000 ? `+${(val / 1000000).toFixed(2)}M m³/month` : `+${(val / 1000).toFixed(0)}k m³/month`,
        annualM3: val * 12,
        formattedAnnualText: `${((val * 12) / 1000000).toFixed(2)}M m³/year`,
      };
    }

    // Dynamic 5% calculation fallback
    const targetSavings = Math.round(currentProductionM3 * 0.05);
    return {
      monthlyM3: targetSavings,
      formattedText: targetSavings >= 1000000 ? `+${(targetSavings / 1000000).toFixed(2)}M m³/month` : `+${(targetSavings / 1000).toFixed(0)}k m³/month`,
      annualM3: targetSavings * 12,
      formattedAnnualText: `${((targetSavings * 12) / 1000000).toFixed(2)}M m³/year`,
    };
  }, [selectedDistrict, currentProductionM3]);

  // Selected Plant Context
  const activeSelectedPlant = selectedPlant || (filteredPlants.length > 0 ? filteredPlants[0] : ALL_PLANTS[0]);

  return (
    <div className="h-full flex flex-col gap-2 min-h-0 overflow-hidden">
      {/* 01 — TELEMETRY COMMAND STRIP (Streamlined, High-Density Horizontal Status Bar) */}
      <section className="relative overflow-hidden rounded-xl bg-gradient-to-r from-[#08151B] via-[#0A1A22] to-[#0D232D] border border-slate-800/90 shadow-sm px-3.5 py-2 shrink-0">
        {/* Subtle Ambient Glow */}
        <div className="absolute top-0 right-0 -mr-10 -mt-10 w-48 h-48 rounded-full bg-[#087F8C]/15 blur-2xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 w-40 h-20 rounded-full bg-[#20B8B0]/10 blur-xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
          {/* Left: Scope Indicator, Title & Scope Pill */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-1.5 rounded-lg bg-[#087F8C]/20 text-[#38D9D0] border border-[#20B8B0]/30 shrink-0 shadow-xs">
              <Droplets className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-[15px] sm:text-[17px] font-extrabold text-[#E6F4F6] tracking-tight truncate">
                  {selectedDistrict === 'All Districts' 
                    ? 'Pahang Statewide Water Loss & Network Telemetry' 
                    : `${selectedDistrict} District Water Intelligence`}
                </h2>
                <div className="hidden sm:flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-[#0A1920] border border-slate-700/70 text-[11px] font-semibold text-[#38D9D0]">
                  <MapPin className="w-3 h-3 text-[#20B8B0]" />
                  <span>{selectedDistrict === 'All Districts' ? 'Statewide (11 Districts)' : selectedDistrict}</span>
                </div>
              </div>
              <p className="text-[11.5px] text-[#82A3AF] truncate leading-tight mt-0.5">
                {selectedDistrict === 'All Districts'
                  ? 'Real-time telemetry and predictive ML diagnostics across 74 water treatment facilities in Pahang'
                  : `Targeted operational performance, acoustic leak detection priorities, and commercial metering for ${selectedDistrict}`}
              </p>
            </div>
            {selectedDistrict !== 'All Districts' && (
              <button
                onClick={() => onSelectDistrict('All Districts')}
                className="px-2.5 py-0.5 rounded-md bg-[#087F8C]/25 hover:bg-[#087F8C]/40 text-[#38D9D0] border border-[#087F8C]/40 font-bold text-[11.5px] transition-colors cursor-pointer shrink-0"
              >
                Reset Scope
              </button>
            )}
          </div>

          {/* Right: Key Telemetry Quad Strip (High-Density Responsive Metric Strip) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 lg:gap-3 shrink-0">
            {/* Metric 1: Water Loss Ratio */}
            <div className="bg-[#0A1920]/80 border border-slate-800/80 rounded-lg px-2.5 py-1.5 flex flex-col justify-center shadow-xs">
              <div className="flex items-center justify-between text-[10px] font-bold text-[#82A3AF] uppercase">
                <span>01 • NRW LOSS</span>
                <span className="text-[#38D9D0] font-mono text-[9.5px]">R² 93.7%</span>
              </div>
              <div className="flex items-baseline gap-1.5 mt-0.5">
                <span className="text-[17px] sm:text-[19px] font-black text-[#E6F4F6] font-mono leading-none">
                  {currentNrwPct.toFixed(1)}%
                </span>
                <span className="text-[10px] font-bold text-rose-300 bg-rose-950/60 px-1 py-0.2 rounded border border-rose-800/60 leading-tight">
                  +4.2%
                </span>
              </div>
              <span className="text-[10px] text-[#82A3AF] truncate mt-0.5">
                Billed: <strong className="text-[#38D9D0] font-mono">{(100 - currentNrwPct).toFixed(1)}%</strong>
              </span>
            </div>

            {/* Metric 2: Monthly Unbilled Loss */}
            <div className="bg-[#0A1920]/80 border border-slate-800/80 rounded-lg px-2.5 py-1.5 flex flex-col justify-center shadow-xs">
              <span className="text-[10px] font-bold text-[#82A3AF] uppercase truncate">
                Monthly Loss Vol
              </span>
              <div className="flex items-baseline gap-1 mt-0.5">
                <span className="text-[17px] sm:text-[19px] font-extrabold text-rose-400 font-mono leading-none">
                  {currentNrwM3 >= 1000000 
                    ? `${(currentNrwM3 / 1000000).toFixed(2)}M`
                    : `${(currentNrwM3 / 1000).toFixed(0)}k`}
                </span>
                <span className="text-[10px] text-[#82A3AF]">m³/mo</span>
              </div>
              <span className="text-[10px] text-[#82A3AF] truncate mt-0.5">
                Annual: <strong className="text-rose-400 font-mono">{((currentNrwM3 * 12) / 1000000).toFixed(1)}M m³</strong>
              </span>
            </div>

            {/* Metric 3: Critical Audit Nodes */}
            <div className="bg-[#0A1920]/80 border border-slate-800/80 rounded-lg px-2.5 py-1.5 flex flex-col justify-center shadow-xs">
              <span className="text-[10px] font-bold text-[#82A3AF] uppercase truncate">
                Critical Nodes
              </span>
              <div className="flex items-baseline gap-1 mt-0.5">
                <span className="text-[17px] sm:text-[19px] font-extrabold text-[#E6F4F6] font-mono leading-none">
                  {criticalCount + highRiskCount}
                </span>
                <span className="text-[10px] text-[#82A3AF]">/ {filteredPlants.length} WTPs</span>
              </div>
              <span className="text-[10px] text-rose-400 font-bold truncate mt-0.5 font-mono">
                {criticalCount} Crit • {highRiskCount} High
              </span>
            </div>

            {/* Metric 4: Projected Water Recovery */}
            <div className="bg-[#0A1920]/80 border border-[#087F8C]/40 rounded-lg px-2.5 py-1.5 flex flex-col justify-center shadow-xs">
              <span className="text-[10px] font-bold text-[#38D9D0] uppercase truncate">
                Target Recovery
              </span>
              <div className="flex items-baseline gap-1 mt-0.5">
                <span className="text-[17px] sm:text-[19px] font-extrabold text-[#38D9D0] font-mono leading-none truncate">
                  {projectedRecovery.formattedText}
                </span>
              </div>
              <span className="text-[10px] text-[#82A3AF] truncate mt-0.5">
                Annual: <strong className="text-[#38D9D0] font-mono">{projectedRecovery.formattedAnnualText}</strong>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 02, 03, 04 — MAIN COMMAND WORKSPACE: EXPANDED MAP + RIGHT INFORMATION PANELS */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-2.5 items-stretch">
        {/* 02 — GIS INTERACTIVE NETWORK MAP (Dominant Visual Footprint, Full Height) */}
        <section className="lg:col-span-7 xl:col-span-8 h-full flex flex-col min-h-0">
          <PahangNetworkSchematic
            plants={ALL_PLANTS}
            selectedPlant={activeSelectedPlant}
            onSelectPlant={onSelectPlant}
            selectedDistrict={selectedDistrict}
            onSelectDistrict={onSelectDistrict}
          />
        </section>

        {/* 03 & 04 — RIGHT-SIDE OPERATIONAL PANELS (Compact, Scannable, High-Density) */}
        <section className="lg:col-span-5 xl:col-span-4 flex flex-col gap-2 min-h-0 overflow-y-auto custom-scrollbar">
          {/* Panel A: Operational Decision Roadmap (PAIP Actions) */}
          <div className="water-card p-3 space-y-2 border-l-3 border-l-[#20B8B0] shrink-0">
            <div className="flex items-center justify-between pb-1.5 border-b border-slate-800">
              <div className="flex items-center gap-1.5">
                <div className="p-1 rounded-md bg-[#087F8C]/20 text-[#38D9D0]">
                  <Sparkles className="w-3.5 h-3.5" />
                </div>
                <h3 className="text-[13.5px] font-bold text-[#E6F4F6] uppercase tracking-wide">
                  {selectedDistrict === 'All Districts' 
                    ? 'Operational Decision Roadmap' 
                    : `Priority Actions (${selectedDistrict})`}
                </h3>
              </div>
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-[#087F8C]/20 text-[#38D9D0] font-mono">
                PAIP ACTIONS
              </span>
            </div>

            <ol className="space-y-1.5 text-[12.5px] text-[#82A3AF] list-decimal list-inside leading-snug">
              <li>
                <strong className="text-[#E6F4F6]">Audit Queue:</strong>{' '}
                {selectedDistrict === 'All Districts' ? (
                  <>Dispatch field units to <span className="text-rose-400 font-bold font-mono">17 critical plants</span> statewide.</>
                ) : criticalCount > 0 ? (
                  <>Dispatch field units to <span className="text-rose-400 font-bold font-mono">{criticalCount} critical WTPs</span> in {selectedDistrict}.</>
                ) : (
                  <>Survey preventative lines across <span className="text-[#E6F4F6] font-semibold font-mono">{filteredPlants.length} WTP nodes</span>.</>
                )}
              </li>
              <li>
                <strong className="text-[#E6F4F6]">Acoustic Sweep:</strong>{' '}
                {selectedDistrict === 'All Districts' ? (
                  <>Pinpoint hidden trunk ruptures along primary distribution lines.</>
                ) : (
                  <>Inspect {selectedDistrict}'s <span className="text-[#E6F4F6] font-mono font-bold">{districtPipeLengthKm.toFixed(0)} km</span> distribution grid.</>
                )}
              </li>
              <li>
                <strong className="text-[#E6F4F6]">DMA Balancing:</strong> Modulate nocturnal excess pressure via PRVs.
              </li>
              <li>
                <strong className="text-[#E6F4F6]">Meter Renewal:</strong>{' '}
                {selectedDistrict === 'All Districts' ? (
                  <>Replace aged mechanical meters (&gt;6 yrs) in commercial zones.</>
                ) : (
                  <>Replace customer meters (<span className="text-[#E6F4F6] font-mono font-bold">{avgMeterAge.toFixed(1)} yr</span> avg).</>
                )}
              </li>
            </ol>

            {/* Quick Water Recovery Callout & Simulator CTA */}
            <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-2">
              <div>
                <span className="text-[10px] text-[#82A3AF] block uppercase font-semibold">
                  Projected Recapture
                </span>
                <span className="text-[13.5px] font-black text-[#38D9D0] font-mono">
                  {projectedRecovery.formattedText}
                </span>
              </div>
              <button
                onClick={() => onNavigateToSimulation(selectedDistrict === 'All Districts' ? 'scenario-targeted-critical' : activeSelectedPlant.plantName)}
                className="px-2.5 py-1 rounded-lg bg-[#087F8C] hover:bg-[#20B8B0] text-white font-bold text-[13px] flex items-center gap-1 transition-all cursor-pointer shadow-xs active:scale-95"
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>Simulate</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Panel B: Priority Hotspots Queue */}
          <div className="water-card p-3 space-y-2 shrink-0">
            <div className="flex items-center justify-between pb-1.5 border-b border-slate-800">
              <div className="flex items-center gap-1.5">
                <div className="p-1 rounded-md bg-rose-950/60 text-rose-300">
                  <ShieldAlert className="w-3.5 h-3.5" />
                </div>
                <div>
                  <h3 className="text-[13.5px] font-bold text-[#E6F4F6] uppercase tracking-wide">
                    Priority Hotspots Queue
                  </h3>
                </div>
              </div>
              <button
                onClick={() => onNavigateToRisks(activeSelectedPlant?.plantName)}
                className="text-[12.5px] font-bold text-[#38D9D0] hover:text-[#20B8B0] flex items-center gap-1 cursor-pointer transition-colors"
              >
                <span>View All ({rankedHotspots.length})</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-1.5 max-h-[145px] overflow-y-auto custom-scrollbar pr-0.5">
              {rankedHotspots.slice(0, 4).map((item, idx) => {
                const isSelected = activeSelectedPlant?.plantName === item.plantName;
                const isCritical = item.predictedRiskBand === 'Critical';
                const isHigh = item.predictedRiskBand === 'High';

                return (
                  <div
                    key={item.plantName}
                    onClick={() => {
                      const found = ALL_PLANTS.find(p => p.plantName === item.plantName);
                      if (found) {
                        onSelectDistrict(found.district as District);
                        onSelectPlant(found);
                      }
                    }}
                    className={`p-2 rounded-lg border transition-all cursor-pointer flex items-center justify-between gap-2 ${
                      isSelected
                        ? 'bg-[#087F8C]/30 border-[#20B8B0] shadow-xs'
                        : 'bg-[#0A1920]/70 border-slate-800 hover:border-[#20B8B0]/50 hover:bg-[#0E232C]'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-[11px] font-bold text-[#82A3AF] font-mono w-4 shrink-0">
                        #{idx + 1}
                      </span>
                      <div className="min-w-0">
                        <div className="text-[13px] font-bold text-[#E6F4F6] truncate">
                          {item.plantName}
                        </div>
                        <div className="text-[11px] text-[#82A3AF] truncate">
                          {item.district} • {item.areaType}
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-[13px] font-bold text-rose-400 font-mono">
                        {item.predictedNrwPct.toFixed(1)}% NRW
                      </div>
                      <span className={`text-[9px] px-1.5 py-0.2 rounded-full border font-bold uppercase ${
                        isCritical 
                          ? 'bg-rose-950/60 text-rose-300 border-rose-800/60' 
                          : isHigh 
                          ? 'bg-amber-950/60 text-amber-300 border-amber-800/60' 
                          : 'bg-[#087F8C]/20 text-[#38D9D0] border-[#087F8C]/40'
                      }`}>
                        {item.predictedRiskBand}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Panel C: Selected Plant Telemetry Diagnostic */}
          {activeSelectedPlant && (
            <div className="water-card p-3 space-y-2 flex-1 flex flex-col justify-between min-h-0">
              <div className="flex items-start justify-between gap-2 pb-1.5 border-b border-slate-800">
                <div className="min-w-0">
                  <div className="flex items-center gap-1 text-[10.5px] text-[#38D9D0] font-bold uppercase">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#20B8B0] animate-pulse" />
                    <span>Selected Plant Diagnostic</span>
                  </div>
                  <h4 className="text-[13.5px] font-bold text-[#E6F4F6] uppercase truncate mt-0.5">
                    {activeSelectedPlant.plantName}
                  </h4>
                  <p className="text-[11.5px] text-[#82A3AF] truncate">
                    {activeSelectedPlant.district} District • {activeSelectedPlant.areaType}
                  </p>
                </div>

                <span className={`text-[9.5px] font-bold px-2 py-0.5 rounded-full border uppercase shrink-0 ${
                  activeSelectedPlant.predictedRiskBand === 'Critical'
                    ? 'bg-rose-950/60 text-rose-300 border-rose-800/60'
                    : activeSelectedPlant.predictedRiskBand === 'High'
                    ? 'bg-amber-950/60 text-amber-300 border-amber-800/60'
                    : 'bg-[#087F8C]/20 text-[#38D9D0] border-[#087F8C]/40'
                }`}>
                  {activeSelectedPlant.predictedRiskBand} Risk
                </span>
              </div>

              {/* Metrics Row */}
              <div className="grid grid-cols-2 gap-1.5 text-xs">
                <div className="bg-[#0A1920] p-2 rounded-lg border border-slate-800">
                  <span className="text-[10px] text-[#82A3AF] block">Recorded NRW</span>
                  <span className="text-[15.5px] font-bold text-[#E6F4F6] font-mono block mt-0.5">
                    {activeSelectedPlant.actualNrwPct.toFixed(1)}%
                  </span>
                </div>
                <div className="bg-[#087F8C]/15 p-2 rounded-lg border border-[#087F8C]/30">
                  <span className="text-[10px] text-[#38D9D0] block">AI Predicted NRW</span>
                  <span className="text-[15.5px] font-bold text-[#38D9D0] font-mono block mt-0.5">
                    {activeSelectedPlant.predictedNrwPct.toFixed(1)}%
                  </span>
                </div>
              </div>

              {/* Water Loss Breakdown */}
              <div className="bg-[#0A1920] p-2 rounded-lg border border-slate-800 space-y-1 text-[11.5px]">
                <div className="flex justify-between text-[#82A3AF]">
                  <span>Monthly Output:</span>
                  <span className="font-bold text-[#E6F4F6] font-mono">
                    {(activeSelectedPlant.productionM3 / 1000).toLocaleString()}k m³
                  </span>
                </div>
                <div className="flex justify-between text-[#82A3AF]">
                  <span>Physical Loss (Leaks):</span>
                  <span className="font-bold text-rose-400 font-mono">
                    {(activeSelectedPlant.physicalLossM3 / 1000).toLocaleString()}k m³
                  </span>
                </div>
                <div className="flex justify-between text-[#82A3AF]">
                  <span>Commercial Slippage:</span>
                  <span className="font-bold text-amber-400 font-mono">
                    {(activeSelectedPlant.commercialLossM3 / 1000).toLocaleString()}k m³
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-1.5 pt-0.5">
                <button
                  onClick={() => onNavigateToRisks(activeSelectedPlant.plantName)}
                  className="py-1.5 px-2 rounded-lg bg-[#0E232C] hover:bg-[#13303D] text-[#E6F4F6] border border-slate-700/70 font-bold text-[12px] transition-colors cursor-pointer text-center"
                >
                  View in Risks
                </button>
                <button
                  onClick={() => onNavigateToSimulation(activeSelectedPlant.plantName)}
                  className="py-1.5 px-2 rounded-lg bg-[#087F8C] hover:bg-[#20B8B0] text-white font-bold text-[12px] transition-colors cursor-pointer text-center"
                >
                  Simulate Plant
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
