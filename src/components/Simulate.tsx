import React, { useState, useMemo, useEffect } from 'react';
import { District, SimulationPlantRow, SimulationScenario } from '../types';
import { 
  TOP_PLANT_SIMULATIONS, 
  DISTRICT_SIMULATION_DATA, 
  STATE_SIMULATION_SCENARIOS 
} from '../data/simulationData';
import { ALL_PLANTS } from '../data/plantsData';
import { DISTRICT_SUMMARIES } from '../data/districtData';
import { 
  Sliders, 
  Droplets, 
  Sparkles, 
  TrendingDown, 
  ShieldCheck, 
  ArrowRight, 
  Building2,
  Activity,
  CheckCircle2,
  BarChart3,
  RefreshCw,
  Info,
  Layers,
  Wrench,
  Gauge
} from 'lucide-react';

interface SimulateProps {
  selectedDistrict: District;
  initialPlantName?: string;
  initialScenarioId?: string;
}

export const Simulate: React.FC<SimulateProps> = ({
  selectedDistrict,
  initialPlantName,
  initialScenarioId,
}) => {
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>(
    initialScenarioId || 'scenario-targeted-critical'
  );
  const [activeTab, setActiveTab] = useState<'statewide' | 'plant' | 'district'>(() => {
    if (initialPlantName) return 'plant';
    if (selectedDistrict !== 'All Districts') return 'district';
    return 'statewide';
  });
  const [selectedPlantName, setSelectedPlantName] = useState<string>(
    initialPlantName || TOP_PLANT_SIMULATIONS[0]?.plantName || 'SEMAMBU'
  );

  // Sync changes from props
  useEffect(() => {
    if (initialPlantName) {
      setSelectedPlantName(initialPlantName);
      setActiveTab('plant');
    }
  }, [initialPlantName]);

  useEffect(() => {
    if (initialScenarioId) {
      setSelectedScenarioId(initialScenarioId);
    }
  }, [initialScenarioId]);

  // Active State-Wide Scenario
  const activeScenario = useMemo(() => {
    return STATE_SIMULATION_SCENARIOS.find(s => s.id === selectedScenarioId) || STATE_SIMULATION_SCENARIOS[1];
  }, [selectedScenarioId]);

  // Active Selected Plant Simulation Row
  const activePlantSim = useMemo(() => {
    const fromTop = TOP_PLANT_SIMULATIONS.find(p => p.plantName === selectedPlantName);
    if (fromTop) return fromTop;
    const fromAll = ALL_PLANTS.find(p => p.plantName === selectedPlantName);
    if (fromAll) {
      const simReduction = 5;
      const simNrwPct = Math.max(5, fromAll.actualNrwPct - simReduction);
      const savedM3 = Math.round(fromAll.productionM3 * (simReduction / 100));
      return {
        plantName: fromAll.plantName,
        district: fromAll.district,
        productionM3: fromAll.productionM3,
        currentNrwPct: fromAll.actualNrwPct,
        simulatedNrwPct: simNrwPct,
        waterSavedM3Month: savedM3,
        waterSavedM3Year: savedM3 * 12,
        recommendedAction: 'Acoustic leak sweep & PRV pressure modulation',
      };
    }
    return TOP_PLANT_SIMULATIONS[0];
  }, [selectedPlantName]);

  // Interactive custom slider for plant-level reduction test
  const [customPlantReductionPct, setCustomPlantReductionPct] = useState<number>(5.0);

  // Dynamic calculations for selected plant
  const dynamicPlantSim = useMemo(() => {
    if (!activePlantSim) return null;
    const simNrwPct = Math.max(5, activePlantSim.currentNrwPct - customPlantReductionPct);
    const baselineNrwM3 = Math.round(activePlantSim.productionM3 * (activePlantSim.currentNrwPct / 100));
    const newNrwM3 = Math.round(activePlantSim.productionM3 * (simNrwPct / 100));
    const savedM3 = Math.max(0, baselineNrwM3 - newNrwM3);
    return {
      plantName: activePlantSim.plantName,
      district: activePlantSim.district,
      productionM3: activePlantSim.productionM3,
      baselineNrwPct: activePlantSim.currentNrwPct,
      baselineNrwM3: baselineNrwM3,
      simulatedNrwPct: simNrwPct,
      simulatedNrwM3: newNrwM3,
      waterSavedM3Month: savedM3,
      waterSavedM3Year: savedM3 * 12,
    };
  }, [activePlantSim, customPlantReductionPct]);

  return (
    <div className="space-y-5">
      {/* 1. HEADER & MODE SWITCHER */}
      <div className="water-card p-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-xl bg-[#087F8C]/20 text-[#38D9D0] border border-[#20B8B0]/30 shadow-xs">
              <Sliders className="w-4 h-4" />
            </span>
            <span className="text-xs font-bold text-[#38D9D0] uppercase tracking-wider">
              Operational Decision Support & Scenario Modeling
            </span>
          </div>
          <h2 className="text-lg font-bold text-[#E6F4F6] tracking-tight mt-1">
            NRW Reduction & Water Recovery Simulator
          </h2>
          <p className="text-xs text-[#82A3AF] mt-0.5">
            Evaluate water volume recapture, baseline shifts, and strategic return on operational expenditure across Pahang.
          </p>
        </div>

        {/* View Mode Tabs */}
        <div className="flex items-center bg-[#0A1920] p-1 rounded-xl border border-slate-800 text-xs">
          <button
            onClick={() => setActiveTab('statewide')}
            className={`px-3.5 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
              activeTab === 'statewide'
                ? 'bg-[#087F8C]/30 text-[#38D9D0] border border-[#20B8B0]/40 shadow-xs'
                : 'text-[#82A3AF] hover:text-[#E6F4F6]'
            }`}
          >
            Statewide Scenarios
          </button>
          <button
            onClick={() => setActiveTab('plant')}
            className={`px-3.5 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
              activeTab === 'plant'
                ? 'bg-[#087F8C]/30 text-[#38D9D0] border border-[#20B8B0]/40 shadow-xs'
                : 'text-[#82A3AF] hover:text-[#E6F4F6]'
            }`}
          >
            Plant Simulator
          </button>
          <button
            onClick={() => setActiveTab('district')}
            className={`px-3.5 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
              activeTab === 'district'
                ? 'bg-[#087F8C]/30 text-[#38D9D0] border border-[#20B8B0]/40 shadow-xs'
                : 'text-[#82A3AF] hover:text-[#E6F4F6]'
            }`}
          >
            District Benchmarks
          </button>
        </div>
      </div>

      {/* VIEW 1: STATEWIDE SCENARIOS */}
      {activeTab === 'statewide' && (
        <div className="space-y-5">
          {/* 3-STEP DECISION PROCESS BAR */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Step 1: Current State */}
            <div className="water-card p-4 space-y-1.5">
              <div className="flex items-center justify-between text-[10px] font-bold text-[#82A3AF] uppercase tracking-wider">
                <span>STEP 1 • CURRENT SITUATION</span>
                <span className="px-2 py-0.5 rounded-full bg-slate-800 text-[#82A3AF] border border-slate-700">DATA</span>
              </div>
              <div className="text-xl font-bold text-[#E6F4F6] font-sans">33.4% Baseline NRW</div>
              <div className="text-xs text-[#82A3AF]">
                19.13M m³/mo total unbilled loss across 74 plants
              </div>
            </div>

            {/* Step 2: Selected Intervention */}
            <div className="water-card p-4 space-y-1.5 border-l-4 border-l-[#20B8B0]">
              <div className="flex items-center justify-between text-[10px] font-bold text-[#38D9D0] uppercase tracking-wider">
                <span>STEP 2 • CHOSEN INTERVENTION</span>
                <span className="px-2 py-0.5 rounded-full bg-[#087F8C]/25 text-[#38D9D0] border border-[#20B8B0]/30">SCENARIO</span>
              </div>
              <div className="text-xl font-bold text-[#38D9D0] truncate font-sans">
                {activeScenario.name}
              </div>
              <div className="text-xs text-[#82A3AF] truncate">
                Target: {activeScenario.targetReductionNrwPct > 0 ? `-${activeScenario.targetReductionNrwPct}% NRW` : 'No intervention'}
              </div>
            </div>

            {/* Step 3: Projected Impact */}
            <div className="water-card p-4 space-y-1.5 border-l-4 border-l-emerald-500">
              <div className="flex items-center justify-between text-[10px] font-bold text-emerald-400 uppercase tracking-wider">
                <span>STEP 3 • PROJECTED IMPACT</span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-950/70 text-emerald-300 border border-emerald-800/60">OUTCOME</span>
              </div>
              <div className="text-xl font-bold text-emerald-400 font-mono">
                {activeScenario.waterSavedM3Month > 0 
                  ? `+${(activeScenario.waterSavedM3Month / 1000000).toFixed(2)}M m³/month`
                  : '0 m³ saved'}
              </div>
              <div className="text-xs text-[#82A3AF]">
                New State NRW: <span className="text-[#E6F4F6] font-bold font-mono">{activeScenario.simulatedStateNrwPct}%</span>
              </div>
            </div>
          </div>

          {/* SCENARIO SELECTION CARDS */}
          <div className="space-y-3">
            <div className="text-xs font-bold text-[#E6F4F6] uppercase tracking-wider">
              Select an Operational Strategy:
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
              {STATE_SIMULATION_SCENARIOS.map((scenario) => {
                const isSelected = selectedScenarioId === scenario.id;
                return (
                  <div
                    key={scenario.id}
                    onClick={() => setSelectedScenarioId(scenario.id)}
                    className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between text-xs ${
                      isSelected
                        ? 'bg-[#087F8C]/20 border-[#20B8B0] shadow-md ring-2 ring-[#20B8B0]/30'
                        : 'bg-[#0A1920] border-slate-800 hover:border-[#20B8B0]/40 hover:bg-[#0E232C]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[10px] font-bold text-[#38D9D0] uppercase truncate">
                          {scenario.name}
                        </span>
                        {isSelected && <span className="w-2 h-2 rounded-full bg-[#20B8B0]" />}
                      </div>
                      <div className="text-xl font-extrabold text-[#E6F4F6] mb-1 font-mono">
                        {scenario.targetReductionNrwPct > 0 ? `-${scenario.targetReductionNrwPct}% NRW` : 'Baseline'}
                      </div>
                      <p className="text-[11px] text-[#82A3AF] leading-snug">
                        {scenario.description}
                      </p>
                    </div>

                    <div className="pt-2.5 mt-3 border-t border-slate-800 text-[11px] flex justify-between items-baseline">
                      <span className="text-[#82A3AF]">Recovery:</span>
                      <span className="font-bold text-emerald-400 font-mono">
                        {scenario.waterSavedM3Month > 0 
                          ? `+${(scenario.waterSavedM3Month / 1000000).toFixed(2)}M m³`
                          : '0 m³'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* PROJECTED IMPACT DASHBOARD */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Impact Metric Cards (8 cols) */}
            <div className="lg:col-span-8 water-card p-5 space-y-4">
              <div className="flex items-center justify-between pb-2.5 border-b border-slate-800">
                <h3 className="text-xs font-bold text-[#E6F4F6] uppercase tracking-wider">
                  Scenario Outcomes • {activeScenario.name}
                </h3>
                <span className="text-xs text-emerald-300 font-bold font-mono bg-emerald-950/70 px-2.5 py-0.5 rounded-full border border-emerald-800/60">
                  {(activeScenario.waterSavedM3Year / 1000000).toFixed(2)}M m³/year recovered
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                {/* Metric 1 */}
                <div className="bg-[#08151B] p-3.5 rounded-xl border border-slate-800">
                  <span className="text-[10px] text-[#82A3AF] block uppercase font-medium">Projected State NRW</span>
                  <span className="text-2xl font-bold text-[#E6F4F6] font-mono mt-1 block">
                    {activeScenario.simulatedStateNrwPct}%
                  </span>
                  <span className="text-[10px] text-emerald-400 font-semibold">
                    {activeScenario.targetReductionNrwPct > 0 ? `-${activeScenario.targetReductionNrwPct}% from 33.4%` : 'Current State'}
                  </span>
                </div>

                {/* Metric 2 */}
                <div className="bg-[#087F8C]/15 p-3.5 rounded-xl border border-[#20B8B0]/30">
                  <span className="text-[10px] text-[#38D9D0] block uppercase font-medium">Monthly Recovered</span>
                  <span className="text-2xl font-bold text-[#38D9D0] font-mono mt-1 block">
                    {(activeScenario.waterSavedM3Month / 1000000).toFixed(2)}M
                  </span>
                  <span className="text-[10px] text-[#82A3AF]">m³/month</span>
                </div>

                {/* Metric 3 */}
                <div className="bg-emerald-950/40 p-3.5 rounded-xl border border-emerald-900/60">
                  <span className="text-[10px] text-emerald-400 block uppercase font-medium">Annual Recovered</span>
                  <span className="text-2xl font-bold text-emerald-400 font-mono mt-1 block">
                    {(activeScenario.waterSavedM3Year / 1000000).toFixed(2)}M
                  </span>
                  <span className="text-[10px] text-[#82A3AF]">m³/year</span>
                </div>

                {/* Metric 4 */}
                <div className="bg-[#08151B] p-3.5 rounded-xl border border-slate-800">
                  <span className="text-[10px] text-[#82A3AF] block uppercase font-medium">Remaining Loss</span>
                  <span className="text-2xl font-bold text-[#E6F4F6] font-mono mt-1 block">
                    {((19130000 - activeScenario.waterSavedM3Month) / 1000000).toFixed(2)}M
                  </span>
                  <span className="text-[10px] text-[#82A3AF]">m³/month</span>
                </div>
              </div>

              {/* Progress Bar Visualization */}
              <div className="space-y-2 pt-2">
                <div className="flex justify-between text-xs text-[#82A3AF]">
                  <span>State NRW Reduction Progress</span>
                  <span className="text-[#E6F4F6] font-bold font-mono">{activeScenario.simulatedStateNrwPct}% (National Benchmark: &lt;25%)</span>
                </div>
                <div className="w-full bg-slate-900 h-3.5 rounded-full overflow-hidden flex p-0.5 border border-slate-800">
                  <div 
                    className="bg-emerald-500 h-full rounded-full transition-all duration-500" 
                    style={{ width: `${Math.min(100, Math.round((activeScenario.waterSavedM3Month / 19130000) * 100))}%` }}
                    title="Recovered Water"
                  />
                </div>
                <div className="flex justify-between text-[10px] text-[#82A3AF]">
                  <span>0% loss recovered</span>
                  <span>100% loss recovered</span>
                </div>
              </div>
            </div>

            {/* Strategic Rationale & Operational Guidance (4 cols) */}
            <div className="lg:col-span-4 water-card p-5 flex flex-col justify-between space-y-3">
              <div className="space-y-2.5">
                <div className="flex items-center gap-2 text-[#38D9D0] text-xs font-bold uppercase">
                  <Sparkles className="w-4 h-4" />
                  <span>Strategic Implementation Rationale</span>
                </div>
                <p className="text-xs text-[#82A3AF] leading-relaxed">
                  {selectedScenarioId === 'scenario-targeted-critical'
                    ? 'Targeting the 17 AI-identified critical plants yields the fastest return on operational expenditure, capturing 2.43M m³/mo by focusing field teams on the highest-loss nodes first.'
                    : selectedScenarioId === 'scenario-3pct'
                    ? 'A statewide 3% reduction program distributes leak repair and meter calibration across all 11 districts evenly.'
                    : selectedScenarioId === 'scenario-5pct'
                    ? 'A moderate 5% reduction achieves 34.39M m³ in annual savings through systematic DMA balancing and PRV deployment.'
                    : selectedScenarioId === 'scenario-10pct'
                    ? 'A long-term infrastructure overhaul targeting pipe replacement and smart metering brings state NRW down to 23.4%.'
                    : 'The baseline scenario represents existing operational conditions without additional targeted capital expenditure.'}
                </p>
              </div>

              <div className="bg-[#08151B] p-3.5 rounded-xl border border-slate-800 text-xs space-y-1">
                <span className="text-[10px] text-[#82A3AF] uppercase font-bold block">PAIP Operational Method:</span>
                <span className="text-[#E6F4F6] font-medium">
                  {selectedScenarioId === 'scenario-targeted-critical' 
                    ? '17 Priority acoustic logger sweeps & DMA pressure balancing' 
                    : 'Statewide meter replacement & physical pipe repairs'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 2: PLANT-LEVEL INTERACTIVE SIMULATOR */}
      {activeTab === 'plant' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left: Plant Selector & Interactive Slider (5 cols) */}
            <div className="lg:col-span-5 water-card p-5 space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#E6F4F6] uppercase tracking-wider block">
                  Select Treatment Plant to Simulate
                </label>
                <select
                  value={selectedPlantName}
                  onChange={(e) => setSelectedPlantName(e.target.value)}
                  className="w-full bg-[#08151B] border border-slate-700/70 rounded-xl px-3.5 py-2.5 text-xs font-bold text-[#E6F4F6] focus:outline-none focus:border-[#20B8B0] cursor-pointer"
                >
                  {ALL_PLANTS.map((p) => (
                    <option key={p.plantName} value={p.plantName}>
                      {p.plantName} ({p.district} • {p.actualNrwPct.toFixed(1)}% NRW)
                    </option>
                  ))}
                </select>
              </div>

              {/* Slider */}
              <div className="space-y-2.5 bg-[#08151B] p-4 rounded-xl border border-slate-800">
                <div className="flex justify-between text-xs">
                  <span className="text-[#82A3AF] font-medium">Target NRW Reduction:</span>
                  <span className="text-[#38D9D0] font-bold font-mono text-sm">-{customPlantReductionPct.toFixed(1)}%</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="25"
                  step="0.5"
                  value={customPlantReductionPct}
                  onChange={(e) => setCustomPlantReductionPct(parseFloat(e.target.value))}
                  className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-[#20B8B0]"
                />
                <div className="flex justify-between text-[10px] text-[#82A3AF]">
                  <span>-1.0%</span>
                  <span>-10.0%</span>
                  <span>-25.0%</span>
                </div>
              </div>

              {/* Quick Summary */}
              {dynamicPlantSim && (
                <div className="space-y-2 text-xs bg-[#08151B] p-4 rounded-xl border border-slate-800">
                  <div className="flex justify-between text-[#82A3AF]">
                    <span>Monthly Output:</span>
                    <span className="font-bold text-[#E6F4F6] font-mono">
                      {(dynamicPlantSim.productionM3 / 1000).toLocaleString()}k m³
                    </span>
                  </div>
                  <div className="flex justify-between text-[#82A3AF]">
                    <span>Baseline Loss ({dynamicPlantSim.baselineNrwPct.toFixed(1)}%):</span>
                    <span className="font-bold text-rose-400 font-mono">
                      {(dynamicPlantSim.baselineNrwM3 / 1000).toLocaleString()}k m³
                    </span>
                  </div>
                  <div className="flex justify-between text-[#82A3AF]">
                    <span>Simulated Loss ({dynamicPlantSim.simulatedNrwPct.toFixed(1)}%):</span>
                    <span className="font-bold text-[#38D9D0] font-mono">
                      {(dynamicPlantSim.simulatedNrwM3 / 1000).toLocaleString()}k m³
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Right: Plant Projected Impact Card (7 cols) */}
            {dynamicPlantSim && (
              <div className="lg:col-span-7 water-card p-5 space-y-4 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between pb-2.5 border-b border-slate-800">
                    <div>
                      <span className="text-[10px] text-[#38D9D0] font-bold uppercase">PLANT LEVEL IMPACT</span>
                      <h3 className="text-base font-bold text-[#E6F4F6]">{dynamicPlantSim.plantName}</h3>
                    </div>
                    <span className="text-xs font-bold text-emerald-300 bg-emerald-950/70 px-3 py-1 rounded-full border border-emerald-800/60">
                      {(dynamicPlantSim.waterSavedM3Month / 1000).toFixed(0)}k m³/mo Saved
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3.5 mt-4">
                    <div className="bg-[#087F8C]/15 p-4 rounded-xl border border-[#20B8B0]/30">
                      <span className="text-[10px] text-[#38D9D0] block uppercase font-medium">Monthly Water Saved</span>
                      <span className="text-2xl font-bold text-[#38D9D0] font-mono mt-1 block">
                        {(dynamicPlantSim.waterSavedM3Month / 1000).toLocaleString()}k m³
                      </span>
                    </div>
                    <div className="bg-emerald-950/40 p-4 rounded-xl border border-emerald-900/60">
                      <span className="text-[10px] text-emerald-400 block uppercase font-medium">Annualized Savings</span>
                      <span className="text-2xl font-bold text-emerald-400 font-mono mt-1 block">
                        {(dynamicPlantSim.waterSavedM3Year / 1000).toLocaleString()}k m³
                      </span>
                    </div>
                  </div>
                </div>

                <div className="bg-[#08151B] p-4 rounded-xl border border-slate-800 text-xs">
                  <div className="font-bold text-[#38D9D0] mb-1">Recommended Field Action:</div>
                  <div className="text-[#82A3AF]">
                    Conduct comprehensive acoustic leak detection along the primary transmission mains and replace customer meters exceeding 6 years of operational service.
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* VIEW 3: DISTRICT BENCHMARKS TABLE */}
      {activeTab === 'district' && (
        <div className="water-card overflow-hidden">
          <div className="overflow-x-auto max-h-[calc(100vh-280px)] custom-scrollbar">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="sticky top-0 z-10 bg-[#08151B] border-b border-slate-800 text-[#82A3AF] text-[11px] uppercase tracking-wider font-bold">
                <tr>
                  <th className="py-3.5 px-4">District</th>
                  <th className="py-3.5 px-4 text-center">Plants</th>
                  <th className="py-3.5 px-4 text-right">Production (m³/mo)</th>
                  <th className="py-3.5 px-4 text-right">Baseline NRW</th>
                  <th className="py-3.5 px-4 text-right">Simulated NRW</th>
                  <th className="py-3.5 px-4 text-right">Monthly Saved</th>
                  <th className="py-3.5 px-4 text-right">Annual Saved</th>
                  <th className="py-3.5 px-4 text-center">Simulated Strategy</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 bg-[#0A1920]/70">
                {DISTRICT_SIMULATION_DATA.map((d) => {
                  const summary = DISTRICT_SUMMARIES.find(s => s.district === d.district);
                  const prod = summary ? summary.totalProductionM3 : 2500000;
                  const baselineNrw = summary ? summary.avgNrwPct : d.postActionAvgNrwPct + d.reductionScenarioPp;
                  const annualSaved = d.estimatedWaterSavedM3Month * 12;

                  return (
                    <tr key={d.district} className="hover:bg-[#0E232C] transition-colors text-xs">
                      <td className="py-3 px-4 font-bold text-[#E6F4F6]">{d.district}</td>
                      <td className="py-3 px-4 text-center text-[#82A3AF]">{d.plantsCount} WTPs</td>
                      <td className="py-3 px-4 text-right text-[#E6F4F6] font-mono">
                        {(prod / 1000000).toFixed(2)}M
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-rose-400 font-mono">
                        {baselineNrw.toFixed(1)}%
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-[#38D9D0] font-mono">
                        {d.postActionAvgNrwPct.toFixed(1)}%
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-emerald-400 font-mono">
                        +{(d.estimatedWaterSavedM3Month / 1000).toFixed(0)}k m³
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-emerald-400 font-mono">
                        +{(annualSaved / 1000000).toFixed(2)}M m³
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-[#087F8C]/25 text-[#38D9D0] border border-[#20B8B0]/30 font-bold uppercase">
                          -{d.reductionScenarioPp}% Reduction Program
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
