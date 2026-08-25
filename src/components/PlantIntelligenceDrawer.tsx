import React from 'react';
import { PlantRecord } from '../types';
import { 
  ShieldAlert, 
  Activity, 
  Droplets, 
  Clock, 
  Users, 
  Gauge, 
  CheckCircle2, 
  Sparkles, 
  X, 
  Sliders, 
  TrendingUp,
  Cpu,
  Radio,
  Zap
} from 'lucide-react';

interface PlantIntelligenceDrawerProps {
  plant: PlantRecord | null;
  onClose: () => void;
  onOpenSimulation?: (plant: PlantRecord) => void;
}

export const PlantIntelligenceDrawer: React.FC<PlantIntelligenceDrawerProps> = ({
  plant,
  onClose,
  onOpenSimulation,
}) => {
  if (!plant) {
    return (
      <div className="bg-[#0c121e] rounded border border-[#1a2638] p-4 flex flex-col items-center justify-center text-center text-slate-400 font-mono min-h-[360px]">
        <div className="w-9 h-9 rounded bg-[#101b2d] border border-cyan-500/30 flex items-center justify-center text-cyan-400 mb-2.5">
          <Cpu className="w-5 h-5" />
        </div>
        <h3 className="font-bold text-sm text-slate-200 uppercase tracking-widest mb-1">PLANT TELEMETRY HUD</h3>
        <p className="text-[11px] text-slate-500 max-w-[220px] leading-relaxed">
          Select any WTP node on the network schematic to inspect AI diagnostics, loss balance, and pipe specs.
        </p>
      </div>
    );
  }

  const isCritical = plant.predictedRiskBand === 'Critical';
  const isHigh = plant.predictedRiskBand === 'High';
  const isMedium = plant.predictedRiskBand === 'Medium';

  const riskBadgeClass = isCritical
    ? 'bg-red-950/70 border-red-500/60 text-red-300'
    : isHigh
    ? 'bg-amber-950/70 border-amber-500/60 text-amber-300'
    : isMedium
    ? 'bg-sky-950/70 border-sky-500/60 text-sky-300'
    : 'bg-cyan-950/70 border-cyan-500/60 text-cyan-300';

  const priorityAction = isCritical
    ? 'PRIORITY 1: IMMEDIATE PHYSICAL LEAK & METER AUDIT'
    : isHigh
    ? 'PRIORITY 2: SECTOR METER BALANCE & PRESSURE AUDIT'
    : isMedium
    ? 'PRIORITY 3: ROUTINE SURVEILLANCE & LOGGING'
    : 'NOMINAL SURVEILLANCE';

  return (
    <div className="bg-[#0c121e] rounded border border-[#1a2638] p-3.5 text-slate-100 font-mono space-y-3 relative">
      {/* Compact Header */}
      <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-[#162030]">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${isCritical ? 'bg-red-500 animate-ping' : 'bg-cyan-400'}`} />
            <span className="text-[10px] text-cyan-400 font-bold uppercase tracking-wider">PLANT INSPECTOR</span>
          </div>
          <h3 className="text-sm sm:text-[15px] font-bold text-white tracking-tight truncate uppercase">{plant.plantName}</h3>
          <p className="text-[10.5px] text-slate-400 truncate">{plant.district} District • {plant.areaType}</p>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <span className={`text-[9.5px] font-bold uppercase px-2 py-0.5 rounded border ${riskBadgeClass}`}>
            {isCritical ? '🔴 CRITICAL LEAK' : `${plant.predictedRiskBand.toUpperCase()} RISK`}
          </span>
          <button
            onClick={onClose}
            className="p-1 rounded text-slate-400 hover:text-white hover:bg-[#162030] transition-colors cursor-pointer"
            title="Close inspector"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Actual vs Predicted Primary Metrics */}
      <div className="grid grid-cols-2 gap-2">
        <div className="bg-[#070b13] p-2.5 rounded border border-[#162030]">
          <span className="text-[9.5px] uppercase text-slate-400 block mb-0.5">Actual NRW % (2025)</span>
          <div className="text-xl font-black text-slate-100 leading-none">{plant.actualNrwPct.toFixed(1)}%</div>
          <span className="text-[9px] text-slate-500 mt-1 block">Recorded PAIP baseline</span>
        </div>
        <div className="bg-[#070b13] p-2.5 rounded border border-cyan-500/30">
          <span className="text-[9.5px] uppercase text-cyan-400 block mb-0.5 flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-cyan-400" /> AI Predicted
          </span>
          <div className="text-xl font-black text-cyan-300 leading-none">{plant.predictedNrwPct.toFixed(1)}%</div>
          <span className="text-[9px] text-cyan-400/80 mt-1 block">
            Delta: {plant.predictionErrorPp > 0 ? `+${plant.predictionErrorPp.toFixed(2)}` : plant.predictionErrorPp.toFixed(2)} pp
          </span>
        </div>
      </div>

      {/* AI Intervention Priority Strip */}
      <div className="bg-[#070b13] p-2.5 rounded border border-[#162030] space-y-1">
        <div className="text-[9.5px] uppercase tracking-wider font-bold text-slate-400 flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <Activity className="w-3 h-3 text-cyan-400" />
            <span>AI ACTION DIRECTIVE</span>
          </span>
          <span className="text-[9px] text-slate-500">ML CONFIDENCE 93.7%</span>
        </div>
        <div className="text-[11.5px] font-bold text-amber-300 leading-tight">{priorityAction}</div>
      </div>

      {/* Water Loss Breakdown (Physical vs Commercial) */}
      <div className="space-y-2 bg-[#070b13] p-2.5 rounded border border-[#162030]">
        <div className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
          <span>WATER LOSS VOLUME BALANCE</span>
          <span className="text-slate-300 font-bold">{((plant.nrwM3 / plant.productionM3) * 100).toFixed(1)}% NRW</span>
        </div>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="bg-[#0b101b] p-2 rounded border border-[#162030]">
            <div className="flex items-center justify-between text-[9px] text-slate-400">
              <span>Physical Loss</span>
              <span className="text-red-400 font-bold">{((plant.physicalLossM3 / plant.nrwM3) * 100).toFixed(0)}%</span>
            </div>
            <span className="font-bold text-slate-200 text-[11.5px]">{(plant.physicalLossM3 / 1000).toLocaleString()}k m³</span>
            <div className="w-full bg-[#162030] h-1.5 rounded mt-1 overflow-hidden">
              <div 
                className="bg-red-500 h-full rounded" 
                style={{ width: `${Math.min(100, Math.round((plant.physicalLossM3 / plant.nrwM3) * 100))}%` }}
              />
            </div>
          </div>
          <div className="bg-[#0b101b] p-2 rounded border border-[#162030]">
            <div className="flex items-center justify-between text-[9px] text-slate-400">
              <span>Commercial Loss</span>
              <span className="text-amber-400 font-bold">{((plant.commercialLossM3 / plant.nrwM3) * 100).toFixed(0)}%</span>
            </div>
            <span className="font-bold text-slate-200 text-[11.5px]">{(plant.commercialLossM3 / 1000).toLocaleString()}k m³</span>
            <div className="w-full bg-[#162030] h-1.5 rounded mt-1 overflow-hidden">
              <div 
                className="bg-amber-400 h-full rounded" 
                style={{ width: `${Math.min(100, Math.round((plant.commercialLossM3 / plant.nrwM3) * 100))}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Operational Key Parameters */}
      <div className="grid grid-cols-3 gap-1.5 text-xs">
        <div className="bg-[#070b13] p-2 rounded border border-[#162030] text-center">
          <span className="text-[9px] text-slate-500 block">CAPACITY</span>
          <span className="font-bold text-slate-200 text-[11.5px]">{(plant.capacityM3Day / 1000).toFixed(0)}k m³/d</span>
        </div>
        <div className="bg-[#070b13] p-2 rounded border border-[#162030] text-center">
          <span className="text-[9px] text-slate-500 block">NETWORK</span>
          <span className="font-bold text-slate-200 text-[11.5px]">{plant.pipeLengthKm} km</span>
        </div>
        <div className="bg-[#070b13] p-2 rounded border border-[#162030] text-center">
          <span className="text-[9px] text-slate-500 block">METER AGE</span>
          <span className="font-bold text-slate-200 text-[11.5px]">{plant.avgMeterAgeYears} yrs</span>
        </div>
      </div>

      {/* Action CTA for What-If Simulation */}
      {onOpenSimulation && (
        <button
          onClick={() => onOpenSimulation(plant)}
          className="w-full py-2 px-3.5 rounded bg-cyan-950 hover:bg-cyan-900 text-cyan-200 border border-cyan-500/40 font-bold text-[11.5px] flex items-center justify-center gap-2 cursor-pointer transition-colors"
        >
          <Sliders className="w-3.5 h-3.5" />
          <span>RUN LOSS REDUCTION SIMULATION</span>
        </button>
      )}
    </div>
  );
};
