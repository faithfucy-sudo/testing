import React, { useState, useMemo } from 'react';
import { District, NRWRiskBand, PlantRecord } from '../types';
import { ALL_PLANTS } from '../data/plantsData';
import { DISTRICT_SUMMARIES } from '../data/districtData';
import { 
  ShieldAlert, 
  Search, 
  Filter, 
  ArrowUpDown, 
  Sliders, 
  Download, 
  CheckCircle2, 
  AlertTriangle,
  Activity,
  Layers,
  ChevronRight,
  TrendingUp,
  FileSpreadsheet,
  X
} from 'lucide-react';

interface RiskExplorerProps {
  selectedDistrict: District;
  onSelectDistrict?: (district: District) => void;
  onOpenSimulation?: (plantName: string) => void;
}

export const RiskExplorer: React.FC<RiskExplorerProps> = ({
  selectedDistrict,
  onSelectDistrict,
  onOpenSimulation,
}) => {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedRiskBand, setSelectedRiskBand] = useState<string>('ALL');
  const [selectedAreaType, setSelectedAreaType] = useState<string>('ALL');
  const [sortField, setSortField] = useState<'predictedNrwPct' | 'actualNrwPct' | 'productionM3' | 'plantName'>('predictedNrwPct');
  const [sortAsc, setSortAsc] = useState<boolean>(false);
  const [activePlantModal, setActivePlantModal] = useState<PlantRecord | null>(null);

  // Filtered & Sorted Plant List
  const filteredPlants = useMemo(() => {
    return ALL_PLANTS.filter((p) => {
      const matchDistrict = selectedDistrict === 'All Districts' || p.district.toLowerCase() === selectedDistrict.toLowerCase();
      const matchRisk = selectedRiskBand === 'ALL' || p.predictedRiskBand.toUpperCase() === selectedRiskBand;
      const matchArea = selectedAreaType === 'ALL' || p.areaType === selectedAreaType;
      const matchSearch = searchTerm === '' || 
        p.plantName.toLowerCase().includes(searchTerm.toLowerCase()) || 
        p.district.toLowerCase().includes(searchTerm.toLowerCase());
      return matchDistrict && matchRisk && matchArea && matchSearch;
    }).sort((a, b) => {
      let valA = a[sortField];
      let valB = b[sortField];
      if (typeof valA === 'string') {
        return sortAsc ? (valA as string).localeCompare(valB as string) : (valB as string).localeCompare(valA as string);
      }
      return sortAsc ? (valA as number) - (valB as number) : (valB as number) - (valA as number);
    });
  }, [selectedDistrict, selectedRiskBand, selectedAreaType, searchTerm, sortField, sortAsc]);

  const handleSort = (field: typeof sortField) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
    }
  };

  const getRiskBadge = (band: NRWRiskBand) => {
    switch (band) {
      case 'Critical':
        return 'bg-red-950/80 text-red-400 border-red-500/50';
      case 'High':
        return 'bg-amber-950/80 text-amber-400 border-amber-500/50';
      case 'Medium':
        return 'bg-sky-950/80 text-sky-400 border-sky-500/40';
      case 'Lower':
      default:
        return 'bg-cyan-950/80 text-cyan-400 border-cyan-500/40';
    }
  };

  const getPriorityText = (band: NRWRiskBand) => {
    switch (band) {
      case 'Critical':
        return 'PRIORITY 1';
      case 'High':
        return 'PRIORITY 2';
      case 'Medium':
        return 'PRIORITY 3';
      case 'Lower':
      default:
        return 'NOMINAL';
    }
  };

  return (
    <div className="space-y-3 font-mono">
      {/* Precision SCADA Control & Filter Toolbar */}
      <div className="bg-[#0c121e] rounded border border-[#1a2638] p-3 flex flex-wrap items-center justify-between gap-3 text-sm">
        {/* Left: Search and Count */}
        <div className="flex items-center gap-2.5 flex-1 min-w-[260px]">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search plant, district..."
              className="w-full pl-9 pr-3 py-1.5 text-[13.5px] rounded bg-[#070b13] border border-[#1a2638] text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500/50 font-mono"
            />
          </div>

          <div className="flex items-center gap-2 px-2.5 py-1.5 rounded bg-[#070b13] border border-[#162030] shrink-0 text-[11.5px]">
            <span className="text-slate-500">NODES:</span>
            <span className="font-bold text-white">{filteredPlants.length}</span>
            <span className="text-slate-600">/</span>
            <span className="text-red-400 font-bold">{filteredPlants.filter(p => p.predictedRiskBand === 'Critical').length} LEAKS</span>
          </div>
        </div>

        {/* Right: Risk and Area Filter Tabs */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Risk Level Filter */}
          <div className="flex items-center bg-[#070b13] p-0.5 rounded border border-[#1a2638] text-[11px]">
            {(['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOWER'] as const).map((band) => (
              <button
                key={band}
                onClick={() => setSelectedRiskBand(band)}
                className={`px-2 py-1 rounded font-bold transition-colors cursor-pointer ${
                  selectedRiskBand === band
                    ? band === 'CRITICAL' 
                      ? 'bg-red-950 text-red-300 border border-red-500/50' 
                      : 'bg-cyan-950 text-cyan-300 border border-cyan-500/40'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {band === 'CRITICAL' ? 'LEAKS' : band}
              </button>
            ))}
          </div>

          {/* Area Type Filter */}
          <div className="flex items-center bg-[#070b13] p-0.5 rounded border border-[#1a2638] text-[11px]">
            {(['ALL', 'Bandar', 'Pinggir Bandar', 'Luar Bandar'] as const).map((type) => (
              <button
                key={type}
                onClick={() => setSelectedAreaType(type)}
                className={`px-2 py-1 rounded font-bold transition-colors cursor-pointer ${
                  selectedAreaType === type
                    ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/40'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {type === 'ALL' ? 'ALL' : type === 'Bandar' ? 'URBAN' : type === 'Pinggir Bandar' ? 'PERI-URBAN' : 'RURAL'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Interactive SCADA Data Grid */}
      <div className="bg-[#0c121e] rounded border border-[#1a2638] overflow-hidden">
        <div className="overflow-x-auto max-h-[calc(100vh-270px)] custom-scrollbar">
          <table className="w-full text-left text-[13px] border-collapse font-mono">
            <thead className="sticky top-0 z-10">
              <tr className="bg-[#070b13] border-b border-[#162030] text-slate-400 text-[11.5px] uppercase tracking-wider">
                <th 
                  onClick={() => handleSort('plantName')}
                  className="py-2.5 px-3.5 font-bold cursor-pointer hover:text-cyan-300 transition-colors"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Plant Identifier</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-600" />
                  </div>
                </th>
                <th className="py-2.5 px-3.5 font-bold">District & Zone</th>
                <th 
                  onClick={() => handleSort('productionM3')}
                  className="py-2.5 px-3.5 font-bold text-right cursor-pointer hover:text-cyan-300 transition-colors"
                >
                  <div className="flex items-center justify-end gap-1.5">
                    <span>Output (m³/mo)</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-600" />
                  </div>
                </th>
                <th 
                  onClick={() => handleSort('actualNrwPct')}
                  className="py-2.5 px-3.5 font-bold text-right cursor-pointer hover:text-cyan-300 transition-colors"
                >
                  <div className="flex items-center justify-end gap-1.5">
                    <span>Actual NRW</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-600" />
                  </div>
                </th>
                <th 
                  onClick={() => handleSort('predictedNrwPct')}
                  className="py-2.5 px-3.5 font-bold text-right cursor-pointer hover:text-cyan-300 transition-colors"
                >
                  <div className="flex items-center justify-end gap-1.5">
                    <span className="text-cyan-400">Predicted NRW</span>
                    <ArrowUpDown className="w-3 h-3 text-cyan-500" />
                  </div>
                </th>
                <th className="py-2.5 px-3.5 font-bold text-center">Status / Risk</th>
                <th className="py-2.5 px-3.5 font-bold text-center">Intervention</th>
                <th className="py-2.5 px-3.5 font-bold text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#141d2c]">
              {filteredPlants.map((plant) => {
                const isCritical = plant.predictedRiskBand === 'Critical';
                const isHigh = plant.predictedRiskBand === 'High';

                return (
                  <tr 
                    key={plant.recordId}
                    className="hover:bg-[#101b2d] transition-colors cursor-pointer group text-[12.5px]"
                    onClick={() => setActivePlantModal(plant)}
                  >
                    <td className="py-2 px-3.5 font-bold text-white flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full shrink-0 ${
                        isCritical ? 'bg-red-500 animate-ping' : isHigh ? 'bg-amber-400' : plant.predictedRiskBand === 'Medium' ? 'bg-sky-400' : 'bg-cyan-400'
                      }`} />
                      <span className="truncate max-w-[220px]">{plant.plantName}</span>
                    </td>
                    <td className="py-2 px-3.5 text-slate-400">
                      <span className="text-slate-200 font-medium">{plant.district}</span>
                      <span className="text-[10.5px] text-slate-500 ml-1.5">({plant.areaType})</span>
                    </td>
                    <td className="py-2 px-3.5 text-right text-slate-300 font-mono">
                      {(plant.productionM3 / 1000).toLocaleString()}k
                    </td>
                    <td className="py-2 px-3.5 text-right font-bold text-slate-200 font-mono">
                      {plant.actualNrwPct.toFixed(1)}%
                    </td>
                    <td className="py-2 px-3.5 text-right font-bold text-cyan-300 font-mono">
                      {plant.predictedNrwPct.toFixed(1)}%
                      <span className="text-[9.5px] text-slate-500 block font-normal leading-none">
                        err: {plant.predictionErrorPp > 0 ? `+${plant.predictionErrorPp.toFixed(1)}` : plant.predictionErrorPp.toFixed(1)}
                      </span>
                    </td>
                    <td className="py-2 px-3.5 text-center">
                      <span className={`text-[9.5px] uppercase font-bold px-2 py-0.5 rounded border ${getRiskBadge(plant.predictedRiskBand)}`}>
                        {isCritical ? '🔴 LEAK' : plant.predictedRiskBand}
                      </span>
                    </td>
                    <td className="py-2 px-3.5 text-center">
                      <span className={`text-[10.5px] font-bold ${isCritical ? 'text-red-400' : isHigh ? 'text-amber-400' : 'text-slate-400'}`}>
                        {getPriorityText(plant.predictedRiskBand)}
                      </span>
                    </td>
                    <td className="py-2 px-3.5 text-center" onClick={(e) => e.stopPropagation()}>
                      {onOpenSimulation && (
                        <button
                          onClick={() => onOpenSimulation(plant.plantName)}
                          className="px-2.5 py-1 rounded bg-[#070b13] hover:bg-cyan-950 text-cyan-300 border border-cyan-500/30 text-[10.5px] font-bold transition-colors cursor-pointer"
                        >
                          Simulate
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Compact District Severity Ranking Strip */}
      <div className="bg-[#0c121e] rounded border border-[#1a2638] p-3 space-y-2">
        <div className="flex items-center justify-between text-[11.5px] text-slate-400 font-bold uppercase tracking-wider border-b border-[#162030] pb-1.5">
          <span>DISTRICT SEVERITY RANKING (HIGH-LOSS COHORTS)</span>
          <span className="text-slate-500">PAIP AUDIT LOG</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {DISTRICT_SUMMARIES.slice(0, 4).map((d) => (
            <div key={d.district} className="bg-[#070b13] p-2.5 rounded border border-red-500/30 space-y-1.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[12.5px] font-bold text-white uppercase">{d.district}</span>
                <span className="text-[9.5px] bg-red-950 text-red-300 border border-red-500/50 px-1.5 py-0.5 rounded font-bold">
                  #{d.rankSeverity} SEVERITY
                </span>
              </div>
              <div className="flex items-baseline justify-between text-[11.5px]">
                <span className="text-slate-400">Actual Loss:</span>
                <span className="font-bold text-red-400">{d.avgNrwPct.toFixed(1)}%</span>
              </div>
              <div className="flex items-baseline justify-between text-[11.5px]">
                <span className="text-slate-400">AI Predicted:</span>
                <span className="font-bold text-cyan-300">{d.predictedAvgNrwPct.toFixed(1)}%</span>
              </div>
              <div className="text-[10px] text-slate-500 pt-1 border-t border-[#162030] truncate">
                {d.criticalPlantsCount} Critical WTPs • {(d.totalNrwM3 / 1000000).toFixed(2)}M m³/mo
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Detail Popover Modal if a row is selected */}
      {activePlantModal && (
        <div 
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
          onClick={() => setActivePlantModal(null)}
        >
          <div 
            className="bg-[#0c121e] border border-cyan-500/40 rounded p-4 max-w-md w-full shadow-2xl text-slate-100 font-mono space-y-3.5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-[#162030] pb-2.5">
              <div>
                <span className="text-[10.5px] text-cyan-400 font-bold uppercase">WTP AUDIT TELEMETRY</span>
                <h3 className="text-base font-bold text-white">{activePlantModal.plantName}</h3>
                <p className="text-[11.5px] text-slate-400">{activePlantModal.district} • {activePlantModal.areaType}</p>
              </div>
              <button 
                onClick={() => setActivePlantModal(null)}
                className="text-slate-400 hover:text-white p-1 rounded cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="bg-[#070b13] p-2.5 rounded border border-[#162030]">
                <span className="text-[9.5px] text-slate-500 block">ACTUAL NRW</span>
                <span className="text-lg font-black text-slate-100">{activePlantModal.actualNrwPct.toFixed(1)}%</span>
              </div>
              <div className="bg-[#070b13] p-2.5 rounded border border-cyan-500/30">
                <span className="text-[9.5px] text-cyan-400 block">AI PREDICTED</span>
                <span className="text-lg font-black text-cyan-300">{activePlantModal.predictedNrwPct.toFixed(1)}%</span>
              </div>
            </div>

            <div className="space-y-1.5 bg-[#070b13] p-2.5 rounded border border-[#162030] text-[11.5px]">
              <div className="flex justify-between text-slate-400">
                <span>Monthly Production:</span>
                <span className="text-slate-200 font-bold">{(activePlantModal.productionM3 / 1000).toLocaleString()}k m³</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Physical Loss (Pipes):</span>
                <span className="text-red-400 font-bold">{(activePlantModal.physicalLossM3 / 1000).toLocaleString()}k m³</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Commercial Loss (Meters):</span>
                <span className="text-amber-400 font-bold">{(activePlantModal.commercialLossM3 / 1000).toLocaleString()}k m³</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Pipe Network Length:</span>
                <span className="text-slate-200">{activePlantModal.pipeLengthKm} km</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Avg Customer Meter Age:</span>
                <span className="text-slate-200">{activePlantModal.avgMeterAgeYears} years</span>
              </div>
            </div>

            {onOpenSimulation && (
              <button
                onClick={() => {
                  onOpenSimulation(activePlantModal.plantName);
                  setActivePlantModal(null);
                }}
                className="w-full py-2 rounded bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-200 font-bold text-[13px] flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Sliders className="w-4 h-4" />
                <span>Simulate Loss Reduction Scenario</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
