import React, { useState } from 'react';
import { District, PlantRecord } from '../types';
import { ALL_PLANTS } from '../data/plantsData';
import { STATE_KPIS } from '../data/districtData';
import { PahangNetworkSchematic } from './PahangNetworkSchematic';
import { PlantIntelligenceDrawer } from './PlantIntelligenceDrawer';
import { AiAlertPanel } from './AiAlertPanel';
import { 
  Droplets, 
  Activity, 
  Layers, 
  ShieldAlert, 
  Cpu, 
  CheckCircle2, 
  Sliders, 
  Sparkles,
  BarChart3,
  MapPin,
  TrendingDown
} from 'lucide-react';

interface CommandCenterProps {
  selectedDistrict: District;
  onSelectDistrict: (district: District) => void;
  onNavigateToSimulation?: (plantName?: string) => void;
}

export const CommandCenter: React.FC<CommandCenterProps> = ({
  selectedDistrict,
  onSelectDistrict,
  onNavigateToSimulation,
}) => {
  const [selectedPlant, setSelectedPlant] = useState<PlantRecord | null>(ALL_PLANTS[0]);

  const handleSelectPlantByName = (name: string) => {
    const found = ALL_PLANTS.find(p => p.plantName === name);
    if (found) {
      setSelectedPlant(found);
    }
  };

  // Filtered statistics if district is chosen
  const filteredPlants = selectedDistrict === 'All Districts'
    ? ALL_PLANTS
    : ALL_PLANTS.filter(p => p.district.toLowerCase() === selectedDistrict.toLowerCase());

  const currentProductionM3 = filteredPlants.reduce((sum, p) => sum + p.productionM3, 0);
  const currentBilledM3 = filteredPlants.reduce((sum, p) => sum + p.billedTotalM3, 0);
  const currentNrwM3 = filteredPlants.reduce((sum, p) => sum + p.nrwM3, 0);
  const currentNrwPct = currentProductionM3 > 0 ? ((currentNrwM3 / currentProductionM3) * 100) : 0;
  const criticalCount = filteredPlants.filter(p => p.predictedRiskBand === 'Critical').length;
  const highRiskCount = filteredPlants.filter(p => p.predictedRiskBand === 'High').length;

  return (
    <div className="space-y-3 font-mono">
      {/* Compact Precision SCADA KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
        {/* Metric 1: Total Plants */}
        <div className="bg-[#0c121e] p-2.5 rounded border border-[#1a2638] flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[8.5px] text-cyan-400 font-bold uppercase tracking-wider">TOTAL PLANTS</span>
            <span className="text-[8px] text-slate-500">WTP</span>
          </div>
          <div className="text-xl font-bold text-white mt-1 leading-none">{filteredPlants.length}</div>
          <span className="text-[8.5px] text-slate-400 mt-1 truncate">
            {selectedDistrict === 'All Districts' ? 'Statewide Net' : `${selectedDistrict}`}
          </span>
        </div>

        {/* Metric 2: Total Districts */}
        <div className="bg-[#0c121e] p-2.5 rounded border border-[#1a2638] flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[8.5px] text-cyan-400 font-bold uppercase tracking-wider">DISTRICTS</span>
            <span className="text-[8px] text-slate-500">SECTORS</span>
          </div>
          <div className="text-xl font-bold text-white mt-1 leading-none">{selectedDistrict === 'All Districts' ? 11 : 1}</div>
          <span className="text-[8.5px] text-slate-400 mt-1 truncate">Pahang Ter.</span>
        </div>

        {/* Metric 3: Water Produced */}
        <div className="bg-[#0c121e] p-2.5 rounded border border-[#1a2638] flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[8.5px] text-cyan-400 font-bold uppercase tracking-wider">PRODUCED</span>
            <span className="text-[8px] text-slate-500">INFLOW</span>
          </div>
          <div className="text-xl font-bold text-white mt-1 leading-none">{(currentProductionM3 / 1000000).toFixed(2)}M</div>
          <span className="text-[8.5px] text-slate-400 mt-1 truncate">m³/month</span>
        </div>

        {/* Metric 4: Water Billed */}
        <div className="bg-[#0c121e] p-2.5 rounded border border-[#1a2638] flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[8.5px] text-emerald-400 font-bold uppercase tracking-wider">BILLED</span>
            <span className="text-[8px] text-emerald-500/80">REVENUE</span>
          </div>
          <div className="text-xl font-bold text-emerald-300 mt-1 leading-none">{(currentBilledM3 / 1000000).toFixed(2)}M</div>
          <span className="text-[8.5px] text-slate-400 mt-1 truncate">m³ metered</span>
        </div>

        {/* Metric 5: NRW Loss Volume */}
        <div className="bg-[#0c121e] p-2.5 rounded border border-red-500/30 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[8.5px] text-red-400 font-bold uppercase tracking-wider">NRW LOSS</span>
            <span className="text-[8px] text-red-500/80">PHYS+COMM</span>
          </div>
          <div className="text-xl font-bold text-red-400 mt-1 leading-none">{(currentNrwM3 / 1000000).toFixed(2)}M</div>
          <span className="text-[8.5px] text-slate-400 mt-1 truncate">m³ unbilled</span>
        </div>

        {/* Metric 6: NRW Loss % */}
        <div className="bg-[#0c121e] p-2.5 rounded border border-amber-500/30 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[8.5px] text-amber-400 font-bold uppercase tracking-wider">NRW RATE</span>
            <span className="text-[8px] text-amber-500/80">{criticalCount + highRiskCount} ALERTS</span>
          </div>
          <div className="text-xl font-bold text-amber-300 mt-1 leading-none">{currentNrwPct.toFixed(1)}%</div>
          <span className="text-[8.5px] text-slate-400 mt-1 truncate">PAIP State Rate</span>
        </div>
      </div>

      {/* Main Control Room Layout: Central Network Canvas (Left 8 cols) + Right Intelligence & Alerts (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
        {/* Central Pahang Network Map (Main Focus) */}
        <div className="lg:col-span-8">
          <PahangNetworkSchematic
            plants={ALL_PLANTS}
            selectedPlant={selectedPlant}
            onSelectPlant={setSelectedPlant}
            selectedDistrict={selectedDistrict}
            onSelectDistrict={onSelectDistrict}
          />
        </div>

        {/* Right Side Intelligence & Alert Column */}
        <div className="lg:col-span-4 space-y-3">
          {/* Selected Plant Intelligence Drawer */}
          <PlantIntelligenceDrawer
            plant={selectedPlant}
            onClose={() => setSelectedPlant(null)}
            onOpenSimulation={(p) => {
              if (onNavigateToSimulation) {
                onNavigateToSimulation(p.plantName);
              }
            }}
          />

          {/* AI Priority Alerts List (High Risk Plants) */}
          <AiAlertPanel
            onSelectPlantByName={handleSelectPlantByName}
            selectedPlantName={selectedPlant?.plantName}
          />
        </div>
      </div>

      {/* Compact Bottom Status Bar */}
      <div className="bg-[#080d16] border border-[#162030] rounded px-3 py-2 text-slate-400 font-mono text-[10px] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-slate-400 font-bold">STATE SCADA ENGINE:</span>
            <span className="text-emerald-300 font-bold">ONLINE & SYNCED</span>
          </div>
          <div className="h-3 w-px bg-[#1e293b] hidden sm:block" />
          <div>
            <span className="text-slate-500">Monitored Plants: </span>
            <span className="text-slate-200 font-bold">{STATE_KPIS.totalPlants}</span>
          </div>
          <div className="h-3 w-px bg-[#1e293b] hidden sm:block" />
          <div>
            <span className="text-slate-500">Districts: </span>
            <span className="text-slate-200 font-bold">{STATE_KPIS.totalDistricts}</span>
          </div>
          <div className="h-3 w-px bg-[#1e293b] hidden sm:block" />
          <div>
            <span className="text-slate-500">High-Risk Targets: </span>
            <span className="text-red-400 font-bold">{STATE_KPIS.highRiskPlantsCount} WTPs</span>
          </div>
          <div className="h-3 w-px bg-[#1e293b] hidden sm:block" />
          <div>
            <span className="text-slate-500">Statewide NRW: </span>
            <span className="text-amber-300 font-bold">{STATE_KPIS.overallNrwPct}%</span>
          </div>
        </div>

        <div className="text-[9px] text-cyan-400/80 font-bold">
          PAIP Baseline: {STATE_KPIS.datasetPeriod}
        </div>
      </div>
    </div>
  );
};

