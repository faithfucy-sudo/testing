import React, { useState, useMemo, useEffect } from 'react';
import { District, NRWRiskBand, PlantRecord } from '../types';
import { ALL_PLANTS } from '../data/plantsData';
import { DISTRICT_SUMMARIES } from '../data/districtData';
import { 
  ShieldAlert, 
  Search, 
  ArrowUpDown, 
  Sliders, 
  ArrowRight, 
  CheckCircle2, 
  AlertTriangle,
  Activity,
  Layers,
  MapPin,
  X,
  Sparkles,
  Info,
  TrendingDown,
  Wrench,
  Gauge,
  Clock
} from 'lucide-react';

interface RisksProps {
  selectedDistrict: District;
  onSelectDistrict?: (district: District) => void;
  onOpenSimulation?: (plantName: string) => void;
  initialSelectedPlantName?: string;
}

export const Risks: React.FC<RisksProps> = ({
  selectedDistrict,
  onSelectDistrict,
  onOpenSimulation,
  initialSelectedPlantName,
}) => {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedRiskBand, setSelectedRiskBand] = useState<string>('ALL');
  const [selectedAreaType, setSelectedAreaType] = useState<string>('ALL');
  const [sortField, setSortField] = useState<'predictedNrwPct' | 'actualNrwPct' | 'productionM3' | 'plantName'>('predictedNrwPct');
  const [sortAsc, setSortAsc] = useState<boolean>(false);
  const [activePlantModal, setActivePlantModal] = useState<PlantRecord | null>(() => {
    if (initialSelectedPlantName) {
      return ALL_PLANTS.find(p => p.plantName === initialSelectedPlantName) || null;
    }
    return null;
  });

  useEffect(() => {
    if (initialSelectedPlantName) {
      const found = ALL_PLANTS.find(p => p.plantName === initialSelectedPlantName);
      if (found) setActivePlantModal(found);
    }
  }, [initialSelectedPlantName]);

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
        return 'bg-rose-950/60 text-rose-300 border-rose-800/60';
      case 'High':
        return 'bg-amber-950/60 text-amber-300 border-amber-800/60';
      case 'Medium':
        return 'bg-sky-950/60 text-sky-300 border-sky-800/60';
      case 'Lower':
      default:
        return 'bg-[#087F8C]/20 text-[#38D9D0] border-[#087F8C]/40';
    }
  };

  const getPriorityText = (band: NRWRiskBand) => {
    switch (band) {
      case 'Critical':
        return 'Priority 1: Immediate Field Audit';
      case 'High':
        return 'Priority 2: Meter & Pressure Balance';
      case 'Medium':
        return 'Priority 3: Routine Surveillance';
      case 'Lower':
      default:
        return 'Nominal Surveillance';
    }
  };

  return (
    <div className="space-y-5">
      {/* 1. FILTER & SEARCH WORK QUEUE TOOLBAR */}
      <div className="water-card p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
        {/* Left: Search Input & Queue Count */}
        <div className="flex items-center gap-3 flex-1 min-w-[280px]">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#82A3AF] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search treatment plant or district..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-[#0A1920] border border-slate-700/70 text-[#E6F4F6] placeholder-[#82A3AF] focus:outline-none focus:border-[#20B8B0]"
            />
          </div>

          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#0A1920] border border-slate-700/70 shrink-0 text-xs">
            <span className="text-[#82A3AF] font-medium">Audit Queue:</span>
            <span className="font-bold text-[#E6F4F6] font-mono">{filteredPlants.length} Plants</span>
            <span className="text-slate-700">•</span>
            <span className="text-rose-400 font-bold font-mono">
              {filteredPlants.filter(p => p.predictedRiskBand === 'Critical').length} Critical
            </span>
          </div>
        </div>

        {/* Right: Risk Band & Area Filters */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Risk Level Filter */}
          <div className="flex items-center bg-[#0A1920] p-1 rounded-xl border border-slate-700/70 text-xs">
            {(['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOWER'] as const).map((band) => (
              <button
                key={band}
                onClick={() => setSelectedRiskBand(band)}
                className={`px-3 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                  selectedRiskBand === band
                    ? band === 'CRITICAL' 
                      ? 'bg-rose-950 text-rose-300 border border-rose-800 font-bold shadow-xs' 
                      : 'bg-[#087F8C]/30 text-[#38D9D0] border border-[#20B8B0]/40 font-bold shadow-xs'
                    : 'text-[#82A3AF] hover:text-[#E6F4F6]'
                }`}
              >
                {band === 'CRITICAL' ? 'Critical (17)' : band === 'ALL' ? 'All Risks' : band}
              </button>
            ))}
          </div>

          {/* Area Type Filter */}
          <div className="flex items-center bg-[#0A1920] p-1 rounded-xl border border-slate-700/70 text-xs">
            {(['ALL', 'Bandar', 'Pinggir Bandar', 'Luar Bandar'] as const).map((type) => (
              <button
                key={type}
                onClick={() => setSelectedAreaType(type)}
                className={`px-3 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                  selectedAreaType === type
                    ? 'bg-[#087F8C]/30 text-[#38D9D0] border border-[#20B8B0]/40 font-bold shadow-xs'
                    : 'text-[#82A3AF] hover:text-[#E6F4F6]'
                }`}
              >
                {type === 'ALL' ? 'All Sectors' : type === 'Bandar' ? 'Urban' : type === 'Pinggir Bandar' ? 'Peri-Urban' : 'Rural'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 2. OPERATIONAL WORK QUEUE TABLE (Dark Theme) */}
      <div className="water-card overflow-hidden">
        <div className="overflow-x-auto max-h-[calc(100vh-320px)] custom-scrollbar">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="sticky top-0 z-10 bg-[#08151B] border-b border-slate-800 text-[#82A3AF] text-[11px] uppercase tracking-wider font-bold">
              <tr>
                <th 
                  onClick={() => handleSort('plantName')}
                  className="py-3.5 px-4 cursor-pointer hover:text-[#38D9D0] transition-colors"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Water Treatment Plant (WTP)</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-600" />
                  </div>
                </th>
                <th className="py-3.5 px-4">District & Sector</th>
                <th 
                  onClick={() => handleSort('productionM3')}
                  className="py-3.5 px-4 text-right cursor-pointer hover:text-[#38D9D0] transition-colors"
                >
                  <div className="flex items-center justify-end gap-1.5">
                    <span>Output (m³/mo)</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-600" />
                  </div>
                </th>
                <th 
                  onClick={() => handleSort('actualNrwPct')}
                  className="py-3.5 px-4 text-right cursor-pointer hover:text-[#38D9D0] transition-colors"
                >
                  <div className="flex items-center justify-end gap-1.5">
                    <span>Recorded NRW [DATA]</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-600" />
                  </div>
                </th>
                <th 
                  onClick={() => handleSort('predictedNrwPct')}
                  className="py-3.5 px-4 text-right cursor-pointer hover:text-[#38D9D0] transition-colors"
                >
                  <div className="flex items-center justify-end gap-1.5">
                    <span className="text-[#38D9D0]">AI Predicted NRW</span>
                    <ArrowUpDown className="w-3 h-3 text-[#38D9D0]" />
                  </div>
                </th>
                <th className="py-3.5 px-4 text-center">Risk Level</th>
                <th className="py-3.5 px-4 text-center">Operational Priority</th>
                <th className="py-3.5 px-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 bg-[#0A1920]/70">
              {filteredPlants.map((plant) => {
                const isCritical = plant.predictedRiskBand === 'Critical';
                const isHigh = plant.predictedRiskBand === 'High';

                return (
                  <tr 
                    key={plant.recordId}
                    onClick={() => setActivePlantModal(plant)}
                    className="hover:bg-[#0E232C] transition-colors cursor-pointer group text-xs"
                  >
                    {/* Plant Name */}
                    <td className="py-3 px-4 font-bold text-[#E6F4F6] flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full shrink-0 ${
                        isCritical ? 'bg-rose-500 animate-pulse' : isHigh ? 'bg-amber-500' : 'bg-[#20B8B0]'
                      }`} />
                      <span className="truncate max-w-[220px]">{plant.plantName}</span>
                    </td>

                    {/* District & Area */}
                    <td className="py-3 px-4 text-[#82A3AF]">
                      <span className="font-medium text-[#E6F4F6]">{plant.district}</span>
                      <span className="text-[11px] text-[#82A3AF] ml-1.5">({plant.areaType})</span>
                    </td>

                    {/* Monthly Production */}
                    <td className="py-3 px-4 text-right text-[#E6F4F6] font-mono">
                      {(plant.productionM3 / 1000).toLocaleString()}k
                    </td>

                    {/* Actual NRW [DATA] */}
                    <td className="py-3 px-4 text-right font-bold text-[#E6F4F6] font-mono">
                      {plant.actualNrwPct.toFixed(1)}%
                    </td>

                    {/* Predicted NRW [AI MODEL] */}
                    <td className="py-3 px-4 text-right font-bold text-[#38D9D0] font-mono">
                      {plant.predictedNrwPct.toFixed(1)}%
                      <span className="text-[10px] text-[#82A3AF] block font-normal leading-none mt-0.5">
                        {plant.predictionErrorPp > 0 ? `+${plant.predictionErrorPp.toFixed(1)}` : plant.predictionErrorPp.toFixed(1)} pp
                      </span>
                    </td>

                    {/* Risk Badge */}
                    <td className="py-3 px-4 text-center">
                      <span className={`text-[10px] uppercase font-bold px-2.5 py-0.5 rounded-full border ${getRiskBadge(plant.predictedRiskBand)}`}>
                        {plant.predictedRiskBand}
                      </span>
                    </td>

                    {/* Operational Priority */}
                    <td className="py-3 px-4 text-center">
                      <span className={`text-xs font-semibold ${isCritical ? 'text-rose-400' : isHigh ? 'text-amber-400' : 'text-[#82A3AF]'}`}>
                        {getPriorityText(plant.predictedRiskBand)}
                      </span>
                    </td>

                    {/* Action Button */}
                    <td className="py-3 px-4 text-center" onClick={(e) => e.stopPropagation()}>
                      {onOpenSimulation && (
                        <button
                          onClick={() => onOpenSimulation(plant.plantName)}
                          className="px-3 py-1 rounded-lg bg-[#087F8C]/25 hover:bg-[#20B8B0] hover:text-[#061116] text-[#38D9D0] border border-[#087F8C]/40 font-bold text-xs transition-all cursor-pointer shadow-xs active:scale-95"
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

      {/* 3. DISTRICT SEVERITY RANKING SUMMARY STRIP */}
      <div className="water-card p-4 space-y-3">
        <div className="flex items-center justify-between text-xs text-[#82A3AF] font-bold uppercase tracking-wider border-b border-slate-800 pb-2">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#20B8B0]" />
            <span className="text-[#E6F4F6]">District Severity Ranking (High-Loss Cohorts)</span>
          </div>
          <span className="text-[#82A3AF]">PAIP Audit Baseline</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {DISTRICT_SUMMARIES.slice(0, 4).map((d) => (
            <div key={d.district} className="bg-[#0A1920] p-3.5 rounded-xl border border-slate-800 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#E6F4F6] uppercase text-sm">{d.district}</span>
                <span className="text-[10px] bg-rose-950/60 text-rose-300 border border-rose-800/60 px-2 py-0.5 rounded-full font-bold">
                  Rank #{d.rankSeverity}
                </span>
              </div>
              <div className="flex items-baseline justify-between text-xs">
                <span className="text-[#82A3AF]">Recorded NRW:</span>
                <span className="font-bold text-rose-400 font-mono">{d.avgNrwPct.toFixed(1)}%</span>
              </div>
              <div className="flex items-baseline justify-between text-xs">
                <span className="text-[#82A3AF]">AI Predicted:</span>
                <span className="font-bold text-[#38D9D0] font-mono">{d.predictedAvgNrwPct.toFixed(1)}%</span>
              </div>
              <div className="text-[11px] text-[#82A3AF] pt-1.5 border-t border-slate-800 flex justify-between">
                <span>{d.criticalPlantsCount} Critical WTPs</span>
                <span className="font-mono font-bold text-[#E6F4F6]">{(d.totalNrwM3 / 1000000).toFixed(2)}M m³/mo</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. OPERATIONAL DETAIL MODAL */}
      {activePlantModal && (
        <div 
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setActivePlantModal(null)}
        >
          <div 
            className="bg-[#0A1920] border border-slate-800 rounded-2xl p-6 max-w-lg w-full shadow-2xl text-[#E6F4F6] space-y-4 animate-in fade-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-slate-800 pb-3">
              <div>
                <span className="text-[10px] text-[#38D9D0] font-bold uppercase tracking-wider">
                  Plant Operational Audit Card
                </span>
                <h3 className="text-lg font-bold text-[#E6F4F6]">{activePlantModal.plantName}</h3>
                <p className="text-xs text-[#82A3AF]">{activePlantModal.district} District • {activePlantModal.areaType}</p>
              </div>
              <button 
                onClick={() => setActivePlantModal(null)}
                className="text-[#82A3AF] hover:text-[#E6F4F6] p-1.5 rounded-lg hover:bg-[#0E232C] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Actual Data vs Predicted Model Grid */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="bg-[#08151B] p-3.5 rounded-xl border border-slate-800">
                <div className="flex justify-between items-center text-[10px] text-[#82A3AF]">
                  <span className="uppercase font-semibold">Recorded NRW</span>
                  <span className="text-[8px] px-1.5 py-0.2 rounded bg-slate-800 text-[#E6F4F6] font-bold">DATA</span>
                </div>
                <span className="text-2xl font-bold text-[#E6F4F6] font-mono mt-1 block">
                  {activePlantModal.actualNrwPct.toFixed(1)}%
                </span>
                <span className="text-[10px] text-[#82A3AF]">PAIP Billing & Metering Logs</span>
              </div>
              <div className="bg-[#087F8C]/15 p-3.5 rounded-xl border border-[#087F8C]/30">
                <div className="flex justify-between items-center text-[10px] text-[#38D9D0]">
                  <span className="uppercase font-semibold">AI Predicted</span>
                  <span className="text-[8px] px-1.5 py-0.2 rounded bg-[#087F8C]/30 text-[#38D9D0] font-bold">MODEL</span>
                </div>
                <span className="text-2xl font-bold text-[#38D9D0] font-mono mt-1 block">
                  {activePlantModal.predictedNrwPct.toFixed(1)}%
                </span>
                <span className="text-[10px] text-[#38D9D0] font-medium">
                  Variance: {activePlantModal.predictionErrorPp > 0 ? `+${activePlantModal.predictionErrorPp.toFixed(2)}` : activePlantModal.predictionErrorPp.toFixed(2)} pp
                </span>
              </div>
            </div>

            {/* Loss Breakdown */}
            <div className="space-y-2.5 bg-[#08151B] p-4 rounded-xl border border-slate-800 text-xs">
              <div className="flex justify-between font-bold text-[#E6F4F6]">
                <span>Water Loss Allocation</span>
                <span className="text-rose-400 font-mono">
                  {((activePlantModal.nrwM3 / activePlantModal.productionM3) * 100).toFixed(1)}% Total Loss
                </span>
              </div>

              {/* Physical Loss */}
              <div className="space-y-1">
                <div className="flex justify-between text-[11px] text-[#82A3AF]">
                  <span>Physical Loss (Pipes & Leaks)</span>
                  <span className="text-rose-400 font-bold font-mono">
                    {(activePlantModal.physicalLossM3 / 1000).toLocaleString()}k m³ ({((activePlantModal.physicalLossM3 / activePlantModal.nrwM3) * 100).toFixed(0)}%)
                  </span>
                </div>
                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div 
                    className="bg-rose-500 h-full rounded-full" 
                    style={{ width: `${Math.min(100, Math.round((activePlantModal.physicalLossM3 / activePlantModal.nrwM3) * 100))}%` }}
                  />
                </div>
              </div>

              {/* Commercial Loss */}
              <div className="space-y-1">
                <div className="flex justify-between text-[11px] text-[#82A3AF]">
                  <span>Commercial Loss (Meters)</span>
                  <span className="text-amber-400 font-bold font-mono">
                    {(activePlantModal.commercialLossM3 / 1000).toLocaleString()}k m³ ({((activePlantModal.commercialLossM3 / activePlantModal.nrwM3) * 100).toFixed(0)}%)
                  </span>
                </div>
                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div 
                    className="bg-amber-500 h-full rounded-full" 
                    style={{ width: `${Math.min(100, Math.round((activePlantModal.commercialLossM3 / activePlantModal.nrwM3) * 100))}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Field Parameters */}
            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="bg-[#08151B] p-2.5 rounded-xl border border-slate-800">
                <span className="text-[10px] text-[#82A3AF] block uppercase font-medium">Output</span>
                <span className="font-bold text-[#E6F4F6] font-mono">
                  {(activePlantModal.productionM3 / 1000).toLocaleString()}k m³
                </span>
              </div>
              <div className="bg-[#08151B] p-2.5 rounded-xl border border-slate-800">
                <span className="text-[10px] text-[#82A3AF] block uppercase font-medium">Pipe Net</span>
                <span className="font-bold text-[#E6F4F6] font-mono">{activePlantModal.pipeLengthKm} km</span>
              </div>
              <div className="bg-[#08151B] p-2.5 rounded-xl border border-slate-800">
                <span className="text-[10px] text-[#82A3AF] block uppercase font-medium">Meter Age</span>
                <span className="font-bold text-[#E6F4F6] font-mono">{activePlantModal.avgMeterAgeYears} yrs</span>
              </div>
            </div>

            {/* Operational Recommendation CTA */}
            {onOpenSimulation && (
              <button
                onClick={() => {
                  onOpenSimulation(activePlantModal.plantName);
                  setActivePlantModal(null);
                }}
                className="w-full py-3 rounded-xl bg-[#087F8C] hover:bg-[#20B8B0] text-white font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs active:scale-95"
              >
                <Sliders className="w-4 h-4" />
                <span>Simulate Water Recovery for {activePlantModal.plantName}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
