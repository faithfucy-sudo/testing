import React, { useState, useMemo } from 'react';
import { District, SimulationPlantRow, SimulationScenario } from '../types';
import { 
  TOP_PLANT_SIMULATIONS, 
  DISTRICT_SIMULATION_DATA, 
  STATE_SIMULATION_SCENARIOS 
} from '../data/simulationData';
import { 
  Sliders, 
  Droplets, 
  Sparkles, 
  TrendingDown, 
  ShieldCheck, 
  Layers, 
  ArrowRight, 
  Building2,
  Activity,
  BarChart3,
  RefreshCw,
  Gauge
} from 'lucide-react';

interface WhatIfSimulatorProps {
  selectedDistrict: District;
  initialPlantName?: string;
}

export const WhatIfSimulator: React.FC<WhatIfSimulatorProps> = ({
  selectedDistrict,
  initialPlantName,
}) => {
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>('scenario-targeted-critical');
  const [activeTab, setActiveTab] = useState<'statewide' | 'plant' | 'district'>('statewide');
  const [selectedPlantName, setSelectedPlantName] = useState<string>(
    initialPlantName || TOP_PLANT_SIMULATIONS[0]?.plantName || 'SEMAMBU'
  );

  // Active State-Wide Scenario
  const activeScenario = useMemo(() => {
    return STATE_SIMULATION_SCENARIOS.find(s => s.id === selectedScenarioId) || STATE_SIMULATION_SCENARIOS[1];
  }, [selectedScenarioId]);

  // Active Selected Plant Simulation Row
  const activePlantSim = useMemo(() => {
    return TOP_PLANT_SIMULATIONS.find(p => p.plantName === selectedPlantName) || TOP_PLANT_SIMULATIONS[0];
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
    <div className="space-y-3 font-mono">
      {/* Precision Header & Tab Toolbar */}
      <div className="bg-[#0c121e] rounded border border-[#1a2638] p-3 flex flex-wrap items-center justify-between gap-3 text-sm">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
            <span className="text-[11.5px] text-cyan-400 font-bold uppercase tracking-wider">
              OPERATIONAL WHAT-IF ENGINE
            </span>
          </div>
          <h2 className="text-[15.5px] font-bold text-white uppercase tracking-tight">
            PAHANG NRW RECOVERY SIMULATOR
          </h2>
          <p className="text-[11.5px] text-slate-400 pt-0.5">
            Simulate unbilled loss recovery scenarios across state cohorts, districts, and high-loss plants.
          </p>
        </div>

        {/* Tab Navigator */}
        <div className="flex items-center bg-[#070b13] p-1 rounded border border-[#1a2638] text-[11.5px]">
          <button
            onClick={() => setActiveTab('statewide')}
            className={`px-3 py-1.5 rounded font-bold transition-colors cursor-pointer ${
              activeTab === 'statewide'
                ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            STATE-WIDE COHORTS
          </button>
          <button
            onClick={() => setActiveTab('plant')}
            className={`px-3 py-1.5 rounded font-bold transition-colors cursor-pointer ${
              activeTab === 'plant'
                ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            PLANT SIMULATION
          </button>
          <button
            onClick={() => setActiveTab('district')}
            className={`px-3 py-1.5 rounded font-bold transition-colors cursor-pointer ${
              activeTab === 'district'
                ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            DISTRICT BENCHMARKS
          </button>
        </div>
      </div>

      {/* VIEW 1: STATEWIDE SCENARIOS */}
      {activeTab === 'statewide' && (
        <div className="space-y-3">
          {/* Scenario Selector Cards Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
            {STATE_SIMULATION_SCENARIOS.map((scenario) => {
              const isSelected = selectedScenarioId === scenario.id;
              return (
                <div
                  key={scenario.id}
                  onClick={() => setSelectedScenarioId(scenario.id)}
                  className={`p-2.5 rounded border transition-colors cursor-pointer flex flex-col justify-between text-xs ${
                    isSelected
                      ? 'bg-[#101e33] border-cyan-400 shadow-sm'
                      : 'bg-[#0c121e] border-[#1a2638] hover:border-[#22334c] hover:bg-[#0f1726]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[10.5px] text-cyan-400 font-bold uppercase truncate">{scenario.name}</span>
                      {isSelected && <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse shrink-0" />}
                    </div>
                    <div className="text-lg font-black text-white mb-1 font-mono">
                      {scenario.targetReductionNrwPct > 0 ? `-${scenario.targetReductionNrwPct}% NRW` : 'Baseline'}
                    </div>
                    <p className="text-[10.5px] text-slate-400 line-clamp-2 leading-tight">
                      {scenario.description}
                    </p>
                  </div>

                  <div className="pt-2 mt-2.5 border-t border-[#162030] text-[10.5px] flex justify-between items-baseline">
                    <span className="text-slate-500">Recovery:</span>
                    <span className="font-bold text-emerald-400 font-mono text-[11.5px]">
                      {scenario.waterSavedM3Month > 0 
                        ? `+${(scenario.waterSavedM3Month / 1000000).toFixed(2)}M m³/m`
                        : '0 m³'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Active Scenario Detailed Dashboard */}
          <div className="bg-[#0c121e] rounded border border-[#1a2638] p-3.5 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2.5 pb-2.5 border-b border-[#162030] text-xs">
              <div>
                <span className="text-[10.5px] text-cyan-400 font-bold uppercase tracking-wider">SELECTED SCENARIO OUTCOME</span>
                <h3 className="text-[15px] font-bold text-white uppercase">{activeScenario.name}</h3>
                <p className="text-[11.5px] text-slate-400">{activeScenario.description}</p>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-500 block">TARGET SCOPE</span>
                <span className="text-[11.5px] font-bold text-cyan-300 uppercase">{activeScenario.scope}</span>
              </div>
            </div>

            {/* Impact Metric Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              <div className="bg-[#070b13] p-3 rounded border border-[#162030]">
                <span className="text-[10.5px] text-slate-500 uppercase block mb-1">MONTHLY WATER RECOVERED</span>
                <div className="text-2xl font-black text-emerald-400 font-mono">
                  +{(activeScenario.waterSavedM3Month / 1000000).toFixed(2)}M m³
                </div>
                <span className="text-[10px] text-slate-400">Monthly unbilled loss prevented</span>
              </div>

              <div className="bg-[#070b13] p-3 rounded border border-[#162030]">
                <span className="text-[10.5px] text-slate-500 uppercase block mb-1">ANNUAL WATER RECOVERED</span>
                <div className="text-2xl font-black text-emerald-300 font-mono">
                  +{(activeScenario.waterSavedM3Year / 1000000).toFixed(2)}M m³
                </div>
                <span className="text-[10px] text-slate-400">Annual cumulative conservation</span>
              </div>

              <div className="bg-[#070b13] p-3 rounded border border-[#162030]">
                <span className="text-[10.5px] text-slate-500 uppercase block mb-1">PROJECTED STATE NRW RATE</span>
                <div className="text-2xl font-black text-cyan-300 font-mono">
                  {activeScenario.simulatedStateNrwPct.toFixed(1)}%
                </div>
                <span className="text-[10px] text-slate-400">
                  Baseline: 33.4% ({activeScenario.targetReductionNrwPct.toFixed(1)} pp drop)
                </span>
              </div>

              <div className="bg-[#070b13] p-3 rounded border border-[#162030]">
                <span className="text-[10.5px] text-slate-500 uppercase block mb-1">REMAINING MONTHLY LOSS</span>
                <div className="text-2xl font-black text-amber-300 font-mono">
                  {(activeScenario.newTotalNrwM3 / 1000000).toFixed(2)}M m³
                </div>
                <span className="text-[10px] text-slate-400">Reduced from 19.13M m³ monthly</span>
              </div>
            </div>

            {/* Strategic Engineering Recommendation */}
            <div className="bg-[#080d16] p-3 rounded border border-cyan-900/30 text-[11.5px] space-y-1">
              <span className="text-cyan-400 font-bold uppercase tracking-wider block text-[10.5px]">
                PAIP OPERATIONAL RECOMMENDATION
              </span>
              <p className="text-slate-300 leading-relaxed">
                By prioritizing pressure management and acoustic meter audits on the <span className="text-amber-300 font-bold">17 high-risk plant sectors</span> (e.g., Sg Bera, Lubuk Kawah, Ulu Sungai, Kuala Medang), PAIP achieves <span className="text-emerald-400 font-bold">2.43M m³ in monthly water savings</span> without requiring immediate capital replacement across all 74 plants statewide.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 2: PLANT-LEVEL SIMULATION */}
      {activeTab === 'plant' && (
        <div className="space-y-3">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
            {/* Left: Plant Selection List */}
            <div className="lg:col-span-5 bg-[#0c121e] rounded border border-[#1a2638] p-3 space-y-2.5">
              <div className="flex items-center justify-between text-[11.5px] text-slate-400 font-bold uppercase tracking-wider border-b border-[#162030] pb-1.5">
                <span>SELECT PRIORITY WTP TARGET</span>
                <span className="text-cyan-400">17 CRITICAL</span>
              </div>
              <div className="space-y-1.5 max-h-[calc(100vh-320px)] overflow-y-auto pr-1 custom-scrollbar">
                {TOP_PLANT_SIMULATIONS.map((p) => {
                  const isSelected = selectedPlantName === p.plantName;
                  return (
                    <div
                      key={p.plantName}
                      onClick={() => setSelectedPlantName(p.plantName)}
                      className={`p-2.5 rounded border transition-colors cursor-pointer text-xs ${
                        isSelected
                          ? 'bg-[#101e33] border-cyan-400'
                          : 'bg-[#070b13] border-[#162030] hover:border-[#22334c]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[12.5px] text-white">{p.plantName}</span>
                        <span className="text-[10.5px] text-red-400 font-bold font-mono">🔴 {p.currentNrwPct.toFixed(1)}% NRW</span>
                      </div>
                      <div className="text-[10.5px] text-slate-400 mt-1 flex justify-between font-mono">
                        <span>{p.district}</span>
                        <span>{(p.productionM3 / 1000).toLocaleString()}k m³/mo</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right: Interactive Plant Reduction Engine */}
            {dynamicPlantSim && (
              <div className="lg:col-span-7 bg-[#0c121e] rounded border border-[#1a2638] p-3.5 space-y-3.5">
                <div className="flex items-center justify-between border-b border-[#162030] pb-2.5">
                  <div>
                    <span className="text-[10.5px] text-cyan-400 font-bold uppercase">PLANT RECOVERY SIMULATION</span>
                    <h3 className="text-base font-bold text-white uppercase">{dynamicPlantSim.plantName}</h3>
                  </div>
                  <span className="text-[11.5px] text-slate-400 font-mono">{dynamicPlantSim.district} District</span>
                </div>

                {/* Slider Control */}
                <div className="bg-[#070b13] p-3.5 rounded border border-[#162030] space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-300 font-bold flex items-center gap-1.5 text-[11.5px]">
                      <Sliders className="w-4 h-4 text-cyan-400" />
                      SIMULATE TARGET NRW REDUCTION (PERCENTAGE POINTS)
                    </span>
                    <span className="font-bold text-cyan-300 text-base font-mono">-{customPlantReductionPct.toFixed(1)} pp</span>
                  </div>
                  <input
                    type="range"
                    min="1.0"
                    max="15.0"
                    step="0.5"
                    value={customPlantReductionPct}
                    onChange={(e) => setCustomPlantReductionPct(parseFloat(e.target.value))}
                    className="w-full h-2 bg-[#162030] rounded appearance-none cursor-pointer accent-cyan-400"
                  />
                  <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                    <span>1.0% (Valve Balancing)</span>
                    <span>5.0% (Meter Retrofit)</span>
                    <span>15.0% (Mains Replacement)</span>
                  </div>
                </div>

                {/* Simulated Outcome Metrics */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="bg-[#070b13] p-3 rounded border border-[#162030]">
                    <span className="text-[10px] text-slate-500 block mb-1">NEW SIMULATED NRW %</span>
                    <div className="text-2xl font-black text-cyan-300 font-mono">
                      {dynamicPlantSim.simulatedNrwPct.toFixed(1)}%
                    </div>
                    <span className="text-[10px] text-slate-400">
                      Reduced from {dynamicPlantSim.baselineNrwPct.toFixed(1)}%
                    </span>
                  </div>

                  <div className="bg-[#070b13] p-3 rounded border border-emerald-500/30">
                    <span className="text-[10px] text-emerald-400 block mb-1">WATER SAVED PER MONTH</span>
                    <div className="text-2xl font-black text-emerald-400 font-mono">
                      +{(dynamicPlantSim.waterSavedM3Month / 1000).toFixed(1)}k m³
                    </div>
                    <span className="text-[10px] text-slate-400">
                      +{(dynamicPlantSim.waterSavedM3Year / 1000).toFixed(1)}k m³ annually
                    </span>
                  </div>
                </div>

                {/* Summary Box */}
                <div className="bg-[#080d16] p-2.5 rounded border border-[#162030] text-[11.5px] text-slate-300">
                  <span className="font-bold text-white block mb-0.5">Simulation Calculation:</span>
                  Plant monthly production = <span className="font-mono text-cyan-300">{dynamicPlantSim.productionM3.toLocaleString()} m³</span>. 
                  A {customPlantReductionPct.toFixed(1)} pp decrease in loss yields <span className="font-mono text-emerald-300 font-bold">{dynamicPlantSim.waterSavedM3Month.toLocaleString()} m³</span> of conserved water every month.
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* VIEW 3: DISTRICT BENCHMARKS */}
      {activeTab === 'district' && (
        <div className="space-y-3">
          <div className="bg-[#0c121e] rounded border border-[#1a2638] overflow-hidden">
            <div className="p-3 border-b border-[#162030] text-sm font-bold text-slate-300 flex justify-between items-center">
              <span>DISTRICT-LEVEL NRW REDUCTION BENCHMARKS (JACOB SIMULATION)</span>
              <span className="text-[11.5px] text-cyan-400 font-mono">11 PAIP Operational Districts</span>
            </div>
            <div className="overflow-x-auto max-h-[calc(100vh-280px)] custom-scrollbar">
              <table className="w-full text-left text-[13px] border-collapse font-mono">
                <thead className="sticky top-0 z-10 bg-[#070b13]">
                  <tr className="border-b border-[#162030] text-slate-400 text-[11.5px] uppercase tracking-wider">
                    <th className="py-2.5 px-3.5">District</th>
                    <th className="py-2.5 px-3.5 text-center">Plants</th>
                    <th className="py-2.5 px-3.5 text-center">Scenario</th>
                    <th className="py-2.5 px-3.5 text-right text-cyan-400">Post-Action NRW %</th>
                    <th className="py-2.5 px-3.5 text-right text-emerald-400">Monthly Saved (m³)</th>
                    <th className="py-2.5 px-3.5 text-right text-emerald-300">Annual Saved (m³)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#141d2c]">
                  {DISTRICT_SIMULATION_DATA.map((row) => (
                    <tr key={row.district} className="hover:bg-[#101b2d] text-[12.5px]">
                      <td className="py-2 px-3.5 font-bold text-white">{row.district}</td>
                      <td className="py-2 px-3.5 text-center text-slate-400">{row.plantsCount}</td>
                      <td className="py-2 px-3.5 text-center text-amber-300 font-bold">-{row.reductionScenarioPp}% pp</td>
                      <td className="py-2 px-3.5 text-right font-bold text-cyan-300">{row.postActionAvgNrwPct.toFixed(2)}%</td>
                      <td className="py-2 px-3.5 text-right font-bold text-emerald-400">
                        +{(row.estimatedWaterSavedM3Month / 1000).toLocaleString()}k
                      </td>
                      <td className="py-2 px-3.5 text-right font-bold text-emerald-300">
                        +{((row.estimatedWaterSavedM3Month * 12) / 1000000).toFixed(2)}M
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
