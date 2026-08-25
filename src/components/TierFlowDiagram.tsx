import React, { useState, useMemo } from 'react';
import { PlantRecord, District } from '../types';
import { 
  Droplets, 
  Activity, 
  ArrowRight, 
  ChevronRight, 
  Zap, 
  MapPin, 
  ShieldAlert, 
  CheckCircle2, 
  Layers, 
  Sliders, 
  Search,
  ArrowDown
} from 'lucide-react';
import { 
  PAHANG_DISTRICT_GEOMETRIES, 
  TOP_LOSS_AREAS, 
  DistrictGeom 
} from '../data/pahangGeomData';

interface TierFlowDiagramProps {
  plants: PlantRecord[];
  selectedPlant: PlantRecord | null;
  onSelectPlant: (plant: PlantRecord) => void;
  selectedDistrict: District;
  onSelectDistrict: (district: District) => void;
  riskFilter: 'ALL' | 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOWER';
}

// Transmission Trunk Main definition for Tier 2
interface TransmissionNode {
  id: string;
  code: string;
  name: string;
  district: District;
  pipeKm: number;
  pressureBar: number;
  pressureMode: string;
  boosterStations: number;
  lossSeverity: 'Severe' | 'Elevated' | 'Controlled';
  nrwPct: number;
}

// Municipal Delivery DMA definition for Tier 3
interface MunicipalDmaNode {
  id: string;
  code: string;
  dmaName: string;
  district: District;
  billedEfficiencyPct: number;
  meterCount: number;
  avgMeterAge: number;
  commercialSlippagePct: number;
  rank: number;
  lossSeverity: 'Severe' | 'Elevated' | 'Controlled';
}

export const TierFlowDiagram: React.FC<TierFlowDiagramProps> = ({
  plants,
  selectedPlant,
  onSelectPlant,
  selectedDistrict,
  onSelectDistrict,
  riskFilter,
}) => {
  const [searchTerm, setSearchTerm] = useState<string>('');

  // 1. TIER 1 DATA: Water Treatment & Production Plants
  const filteredPlants = useMemo(() => {
    return plants.filter((plant) => {
      // District filter
      if (selectedDistrict !== 'All Districts' && plant.district.toLowerCase() !== selectedDistrict.toLowerCase()) {
        return false;
      }
      // Risk band filter
      if (riskFilter === 'CRITICAL' && plant.predictedRiskBand !== 'Critical') return false;
      if (riskFilter === 'HIGH' && plant.predictedRiskBand !== 'High') return false;
      if (riskFilter === 'MEDIUM' && plant.predictedRiskBand !== 'Medium') return false;
      if (riskFilter === 'LOWER' && plant.predictedRiskBand !== 'Lower') return false;
      // Search term filter
      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        return plant.plantName.toLowerCase().includes(term) || plant.district.toLowerCase().includes(term);
      }
      return true;
    }).sort((a, b) => b.productionM3 - a.productionM3);
  }, [plants, selectedDistrict, riskFilter, searchTerm]);

  // Aggregate stats for Tier 1
  const totalProductionM3 = useMemo(() => {
    return filteredPlants.reduce((acc, p) => acc + p.productionM3, 0);
  }, [filteredPlants]);

  // 2. TIER 2 DATA: Transmission Mains & Pumping Infrastructure
  const transmissionNodes: TransmissionNode[] = useMemo(() => {
    const districtsList = Object.entries(PAHANG_DISTRICT_GEOMETRIES);
    return districtsList
      .filter(([dName]) => selectedDistrict === 'All Districts' || selectedDistrict.toLowerCase() === dName.toLowerCase())
      .map(([dName, geom], idx) => {
        const districtPlants = plants.filter(p => p.district.toLowerCase() === dName.toLowerCase());
        const totalPipeKm = districtPlants.reduce((sum, p) => sum + p.pipeLengthKm, 0) || 520;
        
        return {
          id: `trunk-${dName.toLowerCase()}`,
          code: `TM-${geom.code}`,
          name: `${dName.toUpperCase()} TRUNK MAIN`,
          district: dName as District,
          pipeKm: Math.round(totalPipeKm),
          pressureBar: Number((3.8 + (idx % 3) * 0.4).toFixed(1)),
          pressureMode: idx % 2 === 0 ? 'PRV Night Modulated' : 'Dual Booster Loop',
          boosterStations: 2 + (idx % 4),
          lossSeverity: geom.lossSeverity,
          nrwPct: geom.nrwPct,
        };
      })
      .sort((a, b) => b.nrwPct - a.nrwPct);
  }, [plants, selectedDistrict]);

  // 3. TIER 3 DATA: Municipal Delivery & District Metered Areas (DMAs)
  const municipalDmaNodes: MunicipalDmaNode[] = useMemo(() => {
    const districtsList = Object.entries(PAHANG_DISTRICT_GEOMETRIES);
    return districtsList
      .filter(([dName]) => selectedDistrict === 'All Districts' || selectedDistrict.toLowerCase() === dName.toLowerCase())
      .map(([dName, geom], idx) => {
        const districtPlants = plants.filter(p => p.district.toLowerCase() === dName.toLowerCase());
        const avgMeterAge = districtPlants.length > 0
          ? districtPlants.reduce((sum, p) => sum + p.meterAgeYears, 0) / districtPlants.length
          : 5.4;
        
        return {
          id: `dma-${dName.toLowerCase()}`,
          code: `DMA-${geom.code}`,
          dmaName: `${dName.toUpperCase()} MUNICIPAL DMA`,
          district: dName as District,
          billedEfficiencyPct: Number((100 - geom.nrwPct).toFixed(1)),
          meterCount: Math.round(18400 + idx * 3200),
          avgMeterAge: Number(avgMeterAge.toFixed(1)),
          commercialSlippagePct: Number((geom.nrwPct * 0.35).toFixed(1)),
          rank: geom.rank,
          lossSeverity: geom.lossSeverity,
        };
      })
      .sort((a, b) => b.rank - a.rank);
  }, [plants, selectedDistrict]);

  return (
    <div className="w-full h-full flex flex-col min-h-0 bg-[#070b13] overflow-hidden">
      {/* ── FLOW PROGRESSION HEADER BAR ────────────────────────────────────── */}
      <div className="px-3.5 py-2 border-b border-slate-800/90 bg-[#09101d] flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-md bg-[#087F8C]/20 border border-[#20B8B0]/30 text-[#38D9D0]">
            <Zap className="w-4 h-4 text-[#20B8B0]" />
          </div>
          <div>
            <div className="text-[13.5px] font-black text-[#E6F4F6] tracking-wide uppercase flex items-center gap-1.5">
              <span>HYDRAULIC NETWORK TOPOLOGY</span>
              <span className="text-slate-600">•</span>
              <span className="text-[#38D9D0] text-[12.5px] font-mono">PROCESS INFORMATION LAYER</span>
            </div>
            <p className="text-[11.5px] text-slate-400">
              End-to-end water flow tracing from raw extraction facilities through regional transmission to end municipal delivery
            </p>
          </div>
        </div>

        {/* Directional Visual Breadcrumb */}
        <div className="hidden md:flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#060c17] border border-slate-800 text-[12.5px] font-bold">
          <span className="text-[#38D9D0] flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[#20B8B0]" />
            TIER 1 PRODUCTION
          </span>
          <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
          <span className="text-[#38BDF8] flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[#0284C7]" />
            TIER 2 TRANSMISSION
          </span>
          <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
          <span className="text-[#34D399] flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[#10B981]" />
            TIER 3 MUNICIPAL
          </span>
        </div>
      </div>

      {/* ── 3-COLUMN HORIZONTAL FLOW GRID ──────────────────────────────────── */}
      <div className="flex-1 min-h-0 p-2.5 sm:p-3 grid grid-cols-1 lg:grid-cols-3 gap-3 items-stretch overflow-hidden">
        {/* ══════════════════════════════════════════════════════════════════════
            COLUMN 1: TIER 1 — WATER PRODUCTION (RAW WATER & WTP TREATMENT)
            ══════════════════════════════════════════════════════════════════════ */}
        <div className="flex flex-col min-h-0 rounded-xl border border-[#087F8C]/40 bg-[#08131d]/90 overflow-hidden shadow-lg">
          {/* Tier 1 Header */}
          <div className="p-3 border-b border-[#087F8C]/30 bg-gradient-to-r from-[#081824] to-[#0A2230] shrink-0">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-[#087F8C]/25 border border-[#20B8B0]/40 flex items-center justify-center text-[#38D9D0] font-mono font-black text-[13px]">
                  T1
                </div>
                <div>
                  <h3 className="text-[14.5px] font-extrabold text-[#38D9D0] uppercase tracking-wide flex items-center gap-1.5">
                    <span>WATER PRODUCTION</span>
                    <span className="w-1.5 h-1.5 rounded-full bg-[#20B8B0] animate-pulse" />
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Raw extraction & WTP treatment nodes
                  </p>
                </div>
              </div>

              <div className="text-right">
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#087F8C]/20 border border-[#20B8B0]/30 text-[#38D9D0] font-mono font-bold">
                  {filteredPlants.length} Plants
                </span>
                <span className="text-[10.5px] text-slate-400 block mt-0.5 font-mono">
                  {(totalProductionM3 / 1000).toLocaleString()}k m³/mo
                </span>
              </div>
            </div>

            {/* Quick Search inside Tier 1 */}
            <div className="mt-2.5 relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search plant or district..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-[#050b14] border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-[13px] text-slate-200 placeholder-slate-500 focus:outline-none focus:border-[#20B8B0]"
              />
            </div>
          </div>

          {/* Tier 1 Node Cards List */}
          <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar p-2 space-y-2">
            {filteredPlants.length === 0 ? (
              <div className="p-6 text-center text-slate-500 text-[13px] font-mono">
                No water treatment plants match active filter
              </div>
            ) : (
              filteredPlants.map((plant) => {
                const isSelected = selectedPlant?.recordId === plant.recordId;
                const isCritical = plant.predictedRiskBand === 'Critical';
                const isHigh = plant.predictedRiskBand === 'High';

                return (
                  <div
                    key={`t1-${plant.recordId}`}
                    onClick={() => onSelectPlant(plant)}
                    className={`p-2.5 rounded-lg border transition-all cursor-pointer relative group ${
                      isSelected
                        ? 'bg-[#087F8C]/25 border-[#20B8B0] shadow-md shadow-[#087F8C]/15 ring-1 ring-[#20B8B0]/50'
                        : 'bg-[#091520] border-slate-800/90 hover:border-[#20B8B0]/40 hover:bg-[#0c1c2b]'
                    }`}
                  >
                    {/* Node Header Row */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`w-2 h-2 rounded-full shrink-0 ${
                              isCritical
                                ? 'bg-rose-500 animate-ping'
                                : isHigh
                                ? 'bg-amber-400'
                                : 'bg-[#20B8B0]'
                            }`}
                          />
                          <h4 className="text-[13px] font-bold text-[#E6F4F6] uppercase truncate tracking-tight font-sans">
                            {plant.plantName}
                          </h4>
                        </div>
                        <p className="text-[11.5px] text-slate-400 truncate mt-0.5">
                          {plant.district} District • {plant.areaType}
                        </p>
                      </div>

                      <span
                        className={`text-[9.5px] px-1.5 py-0.2 rounded font-bold uppercase font-mono border shrink-0 ${
                          isCritical
                            ? 'bg-rose-950/80 text-rose-300 border-rose-800/60'
                            : isHigh
                            ? 'bg-amber-950/80 text-amber-300 border-amber-800/60'
                            : 'bg-[#087F8C]/20 text-[#38D9D0] border-[#087F8C]/40'
                        }`}
                      >
                        {isCritical ? 'LEAK RISK' : `${plant.predictedRiskBand}`}
                      </span>
                    </div>

                    {/* Telemetry Metrics Strip */}
                    <div className="mt-2 pt-1.5 border-t border-slate-800/80 grid grid-cols-3 gap-1 text-[11.5px] font-mono">
                      <div className="bg-[#060e17] px-1.5 py-1 rounded border border-slate-800/60">
                        <span className="text-[9.5px] text-slate-400 block">ACTUAL</span>
                        <span className="font-bold text-[#E6F4F6]">{plant.actualNrwPct.toFixed(1)}%</span>
                      </div>
                      <div className="bg-[#060e17] px-1.5 py-1 rounded border border-[#087F8C]/30">
                        <span className="text-[9.5px] text-[#38D9D0] block">AI PRED</span>
                        <span className="font-bold text-[#38D9D0]">{plant.predictedNrwPct.toFixed(1)}%</span>
                      </div>
                      <div className="bg-[#060e17] px-1.5 py-1 rounded border border-slate-800/60">
                        <span className="text-[9.5px] text-slate-400 block">OUTPUT</span>
                        <span className="font-bold text-slate-300">{(plant.productionM3 / 1000).toFixed(0)}k m³</span>
                      </div>
                    </div>

                    {/* Footer Loss & Pipe indicator */}
                    <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-400">
                      <span>Physical Loss: <strong className="text-rose-400 font-mono">{(plant.physicalLossM3 / 1000).toFixed(0)}k m³</strong></span>
                      <span className="text-slate-500 font-mono">{plant.pipeLengthKm} km</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* ══════════════════════════════════════════════════════════════════════
            COLUMN 2: TIER 2 — TRANSMISSION & PUMPS (REGIONAL BACKBONE & PRVs)
            ══════════════════════════════════════════════════════════════════════ */}
        <div className="flex flex-col min-h-0 rounded-xl border border-sky-600/40 bg-[#08111d]/90 overflow-hidden shadow-lg">
          {/* Tier 2 Header */}
          <div className="p-3 border-b border-sky-600/30 bg-gradient-to-r from-[#09192a] to-[#0d2238] shrink-0">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-sky-500/25 border border-sky-400/40 flex items-center justify-center text-sky-300 font-mono font-black text-[13px]">
                  T2
                </div>
                <div>
                  <h3 className="text-[14.5px] font-extrabold text-[#38BDF8] uppercase tracking-wide flex items-center gap-1.5">
                    <span>TRANSMISSION & PUMPS</span>
                    <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-pulse" />
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Regional trunk pipelines & booster hubs
                  </p>
                </div>
              </div>

              <div className="text-right">
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-sky-950/60 border border-sky-500/40 text-sky-300 font-mono font-bold">
                  {transmissionNodes.length} Trunk Hubs
                </span>
                <span className="text-[10.5px] text-slate-400 block mt-0.5 font-mono">
                  Statewide Pipeline Backbone
                </span>
              </div>
            </div>

            <div className="mt-2 px-2 py-1 rounded bg-[#060e18] border border-sky-900/40 text-[11px] text-slate-300 flex items-center justify-between">
              <span className="text-slate-400">Flow Pressure:</span>
              <span className="font-mono text-sky-300 font-bold">3.8 – 4.6 Bar Modulated</span>
            </div>
          </div>

          {/* Tier 2 Node Cards List */}
          <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar p-2 space-y-2">
            {transmissionNodes.map((node) => {
              const isDistrictSelected = selectedDistrict.toLowerCase() === node.district.toLowerCase();
              const isSevere = node.lossSeverity === 'Severe';
              const isElevated = node.lossSeverity === 'Elevated';

              return (
                <div
                  key={node.id}
                  onClick={() => onSelectDistrict(node.district)}
                  className={`p-2.5 rounded-lg border transition-all cursor-pointer ${
                    isDistrictSelected
                      ? 'bg-sky-950/40 border-sky-400 shadow-md shadow-sky-500/10 ring-1 ring-sky-400/40'
                      : 'bg-[#081524] border-slate-800/90 hover:border-sky-500/40 hover:bg-[#0b1d30]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`w-2 h-2 rounded-full shrink-0 ${
                            isSevere ? 'bg-rose-500' : isElevated ? 'bg-amber-400' : 'bg-sky-400'
                          }`}
                        />
                        <h4 className="text-[13px] font-bold text-slate-100 uppercase truncate tracking-tight font-sans">
                          {node.name}
                        </h4>
                      </div>
                      <p className="text-[11.5px] text-slate-400 truncate mt-0.5">
                        Corridor {node.code} • {node.boosterStations} Booster Pump Stations
                      </p>
                    </div>

                    <span
                      className={`text-[9.5px] px-1.5 py-0.2 rounded font-bold uppercase font-mono border shrink-0 ${
                        isSevere
                          ? 'bg-rose-950/80 text-rose-300 border-rose-800/60'
                          : isElevated
                          ? 'bg-amber-950/80 text-amber-300 border-amber-800/60'
                          : 'bg-sky-950/80 text-sky-300 border-sky-800/60'
                      }`}
                    >
                      {node.lossSeverity}
                    </span>
                  </div>

                  {/* Telemetry row */}
                  <div className="mt-2 pt-1.5 border-t border-slate-800/80 grid grid-cols-3 gap-1 text-[11.5px] font-mono">
                    <div className="bg-[#050d17] px-1.5 py-1 rounded border border-slate-800/60">
                      <span className="text-[9.5px] text-slate-400 block">PIPELINE</span>
                      <span className="font-bold text-slate-200">{node.pipeKm} km</span>
                    </div>
                    <div className="bg-[#050d17] px-1.5 py-1 rounded border border-slate-800/60">
                      <span className="text-[9.5px] text-slate-400 block">PRESSURE</span>
                      <span className="font-bold text-sky-300">{node.pressureBar} Bar</span>
                    </div>
                    <div className="bg-[#050d17] px-1.5 py-1 rounded border border-slate-800/60">
                      <span className="text-[9.5px] text-slate-400 block">NRW LOSS</span>
                      <span className={`font-bold ${isSevere ? 'text-rose-400' : isElevated ? 'text-amber-300' : 'text-sky-300'}`}>
                        {node.nrwPct.toFixed(1)}%
                      </span>
                    </div>
                  </div>

                  <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-400">
                    <span className="truncate">{node.pressureMode}</span>
                    <span className="text-sky-400 font-mono text-[10px] font-bold">CLICK TO FOCUS</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ══════════════════════════════════════════════════════════════════════
            COLUMN 3: TIER 3 — MUNICIPAL DELIVERY (DMAs & CUSTOMER METERS)
            ══════════════════════════════════════════════════════════════════════ */}
        <div className="flex flex-col min-h-0 rounded-xl border border-emerald-600/40 bg-[#071317]/90 overflow-hidden shadow-lg">
          {/* Tier 3 Header */}
          <div className="p-3 border-b border-emerald-600/30 bg-gradient-to-r from-[#071c1b] to-[#0c2724] shrink-0">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-emerald-500/25 border border-emerald-400/40 flex items-center justify-center text-emerald-300 font-mono font-black text-[13px]">
                  T3
                </div>
                <div>
                  <h3 className="text-[14.5px] font-extrabold text-[#34D399] uppercase tracking-wide flex items-center gap-1.5">
                    <span>MUNICIPAL DELIVERY</span>
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    District Metered Areas (DMAs) & billing
                  </p>
                </div>
              </div>

              <div className="text-right">
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 font-mono font-bold">
                  {municipalDmaNodes.length} DMA Zones
                </span>
                <span className="text-[10.5px] text-slate-400 block mt-0.5 font-mono">
                  Target: 18.2% Recapture
                </span>
              </div>
            </div>

            <div className="mt-2 px-2 py-1 rounded bg-[#040e0e] border border-emerald-900/40 text-[11px] text-slate-300 flex items-center justify-between">
              <span className="text-slate-400">Commercial Recovery:</span>
              <span className="font-mono text-emerald-300 font-bold">Smart Metering + DMA PRVs</span>
            </div>
          </div>

          {/* Tier 3 Node Cards List */}
          <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar p-2 space-y-2">
            {municipalDmaNodes.map((node) => {
              const isDistrictSelected = selectedDistrict.toLowerCase() === node.district.toLowerCase();
              const isSevere = node.lossSeverity === 'Severe';
              const isElevated = node.lossSeverity === 'Elevated';

              return (
                <div
                  key={node.id}
                  onClick={() => onSelectDistrict(node.district)}
                  className={`p-2.5 rounded-lg border transition-all cursor-pointer ${
                    isDistrictSelected
                      ? 'bg-emerald-950/40 border-emerald-400 shadow-md shadow-emerald-500/10 ring-1 ring-emerald-400/40'
                      : 'bg-[#061717] border-slate-800/90 hover:border-emerald-500/40 hover:bg-[#0a201f]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`w-2 h-2 rounded-full shrink-0 ${
                            isSevere ? 'bg-rose-500' : isElevated ? 'bg-amber-400' : 'bg-emerald-400'
                          }`}
                        />
                        <h4 className="text-[13px] font-bold text-slate-100 uppercase truncate tracking-tight font-sans">
                          {node.dmaName}
                        </h4>
                      </div>
                      <p className="text-[11.5px] text-slate-400 truncate mt-0.5">
                        Zone {node.code} • {node.meterCount.toLocaleString()} Customer Meters
                      </p>
                    </div>

                    <span
                      className={`text-[9.5px] px-1.5 py-0.2 rounded font-bold uppercase font-mono border shrink-0 ${
                        isSevere
                          ? 'bg-rose-950/80 text-rose-300 border-rose-800/60'
                          : isElevated
                          ? 'bg-amber-950/80 text-amber-300 border-amber-800/60'
                          : 'bg-emerald-950/80 text-emerald-300 border-emerald-800/60'
                      }`}
                    >
                      Rank #{node.rank}
                    </span>
                  </div>

                  {/* Telemetry row */}
                  <div className="mt-2 pt-1.5 border-t border-slate-800/80 grid grid-cols-3 gap-1 text-[11.5px] font-mono">
                    <div className="bg-[#030c0c] px-1.5 py-1 rounded border border-slate-800/60">
                      <span className="text-[9.5px] text-slate-400 block">BILLED</span>
                      <span className="font-bold text-emerald-300">{node.billedEfficiencyPct}%</span>
                    </div>
                    <div className="bg-[#030c0c] px-1.5 py-1 rounded border border-slate-800/60">
                      <span className="text-[9.5px] text-slate-400 block">METER AGE</span>
                      <span className="font-bold text-slate-200">{node.avgMeterAge} yrs</span>
                    </div>
                    <div className="bg-[#030c0c] px-1.5 py-1 rounded border border-slate-800/60">
                      <span className="text-[9.5px] text-slate-400 block">SLIPPAGE</span>
                      <span className="font-bold text-amber-400">~{node.commercialSlippagePct}%</span>
                    </div>
                  </div>

                  <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-400">
                    <span>Acoustic Sweep Priority</span>
                    <span className="text-emerald-400 font-mono text-[10px] font-bold">CLICK TO FOCUS</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
