import React from 'react';
import { PlantRecord } from '../types';
import { HIGH_RISK_PLANTS } from '../data/plantsData';
import { AlertCircle, AlertTriangle, ArrowRight, ShieldAlert, Sparkles, Filter } from 'lucide-react';

interface AiAlertPanelProps {
  onSelectPlantByName: (plantName: string) => void;
  selectedPlantName?: string;
}

export const AiAlertPanel: React.FC<AiAlertPanelProps> = ({
  onSelectPlantByName,
  selectedPlantName,
}) => {
  return (
    <div className="bg-[#0c121e] rounded border border-[#1a2638] p-3 text-slate-100 font-mono flex flex-col space-y-2.5">
      {/* Panel Header */}
      <div className="flex items-center justify-between pb-2 border-b border-[#162030]">
        <div className="flex items-center gap-1.5 min-w-0">
          <div className="p-1 rounded bg-red-950/60 border border-red-500/40 text-red-400 shrink-0">
            <ShieldAlert className="w-3.5 h-3.5 animate-pulse" />
          </div>
          <div className="min-w-0">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider truncate">AI PRIORITY QUEUE</h3>
            <span className="text-[9px] text-red-400 font-bold block truncate">
              {HIGH_RISK_PLANTS.length} AUDIT TARGETS IDENTIFIED
            </span>
          </div>
        </div>
        <span className="text-[8px] bg-red-950/80 text-red-300 px-1.5 py-0.5 rounded border border-red-500/50 font-bold shrink-0">
          HIGH LOSS
        </span>
      </div>

      {/* List of High-Risk Plants */}
      <div className="space-y-1.5 max-h-[300px] overflow-y-auto pr-1 custom-scrollbar">
        {HIGH_RISK_PLANTS.map((item) => {
          const isSelected = selectedPlantName === item.plantName;
          const isCritical = item.predictedRiskBand === 'Critical';

          return (
            <div
              key={item.plantName}
              onClick={() => onSelectPlantByName(item.plantName)}
              className={`p-2 rounded border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                isSelected
                  ? 'bg-[#101b2d] border-cyan-400 shadow-sm shadow-cyan-500/20'
                  : isCritical
                  ? 'bg-[#070b13] border-red-500/30 hover:border-red-400 hover:bg-[#0d131f]'
                  : 'bg-[#070b13] border-amber-500/30 hover:border-amber-400 hover:bg-[#0d131f]'
              }`}
            >
              <div className="space-y-0.5 flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className={`text-[7.5px] font-bold uppercase px-1 py-0.2 rounded border shrink-0 ${
                    isCritical 
                      ? 'bg-red-950 text-red-400 border-red-500/40' 
                      : 'bg-amber-950 text-amber-400 border-amber-500/40'
                  }`}>
                    {isCritical ? '🔴 CRITICAL' : '🟠 HIGH RISK'}
                  </span>
                  <span className="text-[9px] text-slate-400 truncate">
                    {item.district}
                  </span>
                </div>
                <div className="font-bold text-[11px] text-white tracking-tight truncate pt-0.5">
                  {item.plantName}
                </div>
              </div>

              <div className="text-right shrink-0">
                <div className={`text-xs font-black ${isCritical ? 'text-red-400' : 'text-amber-400'}`}>
                  {item.predictedNrwPct.toFixed(1)}%
                </div>
                <div className="text-[8px] text-slate-500">Act: {item.actualNrwPct.toFixed(1)}%</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Model Disclosure Note */}
      <div className="pt-1.5 border-t border-[#162030] text-[8.5px] text-slate-400 flex items-center justify-between">
        <span>Ridge Regression (α=0.1)</span>
        <span className="text-cyan-400 font-bold">Unseen 2025 Test Set</span>
      </div>
    </div>
  );
};

