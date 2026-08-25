import React, { useState } from 'react';
import { District, PlantRecord } from '../types';
import { MODEL_VALIDATION } from '../data/modelData';
import { NrwDecisionAssistant } from './NrwDecisionAssistant';
import { 
  Sparkles, 
  Cpu, 
  CheckCircle2, 
  AlertTriangle, 
  ArrowRight, 
  Sliders, 
  ChevronDown, 
  ChevronUp,
  Activity,
  Layers,
  ArrowUpRight,
  ArrowDownRight,
  TrendingDown,
  Info,
  ShieldCheck,
  Bot
} from 'lucide-react';

interface AiInsightsProps {
  selectedDistrict: District;
  selectedPlant: PlantRecord | null;
  onNavigateToSimulation?: (plantNameOrScenario?: string) => void;
}

export const AiInsights: React.FC<AiInsightsProps> = ({
  selectedDistrict,
  selectedPlant,
  onNavigateToSimulation,
}) => {
  const [activeTab, setActiveTab] = useState<'assistant' | 'explanation'>('assistant');
  const [showTechnicalDetails, setShowTechnicalDetails] = useState<boolean>(false);

  return (
    <div className="space-y-5 font-sans">
      {/* 1. EXECUTIVE MODEL SUMMARY STRIP */}
      <div className="water-card p-4 flex flex-wrap items-center justify-between gap-4">
        {/* Left: Model Identity & Core Accuracies */}
        <div className="flex items-center gap-3.5">
          <div className="p-2.5 rounded-2xl bg-[#087F8C]/20 border border-[#20B8B0]/30 text-[#38D9D0] shrink-0 shadow-xs">
            <Cpu className="w-5 h-5 stroke-[2.5]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-[15.5px] font-bold text-[#E6F4F6] uppercase tracking-wide">
                NRW Predictive Intelligence Engine
              </h2>
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-950/70 text-emerald-300 border border-emerald-800/60">
                L2 REGULARIZED RIDGE
              </span>
            </div>
            <p className="text-[13px] text-[#82A3AF] mt-0.5">
              Trained on 2,664 historical monthly operational records (2023–2025 PAIP Dataset)
            </p>
          </div>
        </div>

        {/* View Mode Tabs */}
        <div className="flex items-center bg-[#0A1920] p-1 rounded-xl border border-slate-800 text-[13px]">
          <button
            onClick={() => setActiveTab('assistant')}
            className={`px-4 py-2 rounded-lg font-bold transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'assistant'
                ? 'bg-[#087F8C]/30 text-[#38D9D0] border border-[#20B8B0]/40 shadow-xs'
                : 'text-[#82A3AF] hover:text-[#E6F4F6]'
            }`}
          >
            <Bot className="w-4 h-4" />
            <span>NRW Decision Assistant</span>
          </button>
          <button
            onClick={() => setActiveTab('explanation')}
            className={`px-4 py-2 rounded-lg font-bold transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'explanation'
                ? 'bg-[#087F8C]/30 text-[#38D9D0] border border-[#20B8B0]/40 shadow-xs'
                : 'text-[#82A3AF] hover:text-[#E6F4F6]'
            }`}
          >
            <Cpu className="w-4 h-4" />
            <span>Model Weights & Drivers</span>
          </button>
        </div>
      </div>

      {/* VIEW 1: NRW DECISION ASSISTANT (Dedicated Context-Aware Grounded Chatbot) */}
      {activeTab === 'assistant' && (
        <NrwDecisionAssistant
          selectedDistrict={selectedDistrict}
          selectedPlant={selectedPlant}
          onNavigateToSimulation={onNavigateToSimulation}
        />
      )}

      {/* VIEW 2: MODEL WEIGHTS, RISK PATTERNS & PLAYBOOK */}
      {activeTab === 'explanation' && (
        <div className="space-y-5">
          {/* LEVEL 2: 4 KEY RISK PATTERNS */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-[13.5px] font-bold text-[#E6F4F6] uppercase tracking-wider">
                Key Operational Factors Associated with Predicted Risk
              </h3>
              <span className="text-[13px] text-[#82A3AF]">Feature Weights from Regularized Regression</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Factor 1: Persistent Plant Baseline */}
              <div className="water-card p-4 space-y-2 border-l-4 border-l-rose-500">
                <div className="flex items-center justify-between">
                  <span className="text-[13.5px] font-bold text-[#E6F4F6] flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-rose-500" />
                    1. Persistent Historical Baseline
                  </span>
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-rose-950/60 text-rose-300 border border-rose-800/60 font-mono">
                    Weight: +11.82
                  </span>
                </div>
                <p className="text-[13px] text-[#82A3AF] leading-relaxed">
                  Plants with historically elevated loss levels (such as Ulu Sungai, Kuala Medang, and Karak Indah) demonstrate chronic network vulnerabilities where high baseline leak rates persist unless targeted DMA pressure balancing or physical leak repairs are conducted.
                </p>
                <div className="text-[12px] text-[#82A3AF] pt-2 border-t border-slate-800 flex justify-between">
                  <span>Statistical Driver:</span>
                  <span className="font-mono text-[#E6F4F6] font-semibold">historical_nrw_pct</span>
                </div>
              </div>

              {/* Factor 2: Network Length & Transmission Assets */}
              <div className="water-card p-4 space-y-2 border-l-4 border-l-amber-500">
                <div className="flex items-center justify-between">
                  <span className="text-[13.5px] font-bold text-[#E6F4F6] flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-amber-500" />
                    2. Extensive Pipe Network Exposure
                  </span>
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-950/60 text-amber-300 border border-amber-800/60 font-mono">
                    Weight: +4.98
                  </span>
                </div>
                <p className="text-[13px] text-[#82A3AF] leading-relaxed">
                  Longer transmission pipelines and sprawling distribution networks have higher cumulative surface exposure for background leakage, joint degradation, and delayed leak emergence along remote road corridors.
                </p>
                <div className="text-[12px] text-[#82A3AF] pt-2 border-t border-slate-800 flex justify-between">
                  <span>Statistical Driver:</span>
                  <span className="font-mono text-[#E6F4F6] font-semibold">pipe_length_km</span>
                </div>
              </div>

              {/* Factor 3: Customer Meter Age & Degradation */}
              <div className="water-card p-4 space-y-2 border-l-4 border-l-amber-500">
                <div className="flex items-center justify-between">
                  <span className="text-[13.5px] font-bold text-[#E6F4F6] flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-amber-500" />
                    3. Customer Meter Aging & Under-Registration
                  </span>
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-950/60 text-amber-300 border border-amber-800/60 font-mono">
                    Weight: +3.42
                  </span>
                </div>
                <p className="text-[13px] text-[#82A3AF] leading-relaxed">
                  Mechanical meters exceeding 5 to 7 years in active service experience mechanical slippage at low flow rates, resulting in unmetered consumption that is recorded as commercial Non-Revenue Water loss.
                </p>
                <div className="text-[12px] text-[#82A3AF] pt-2 border-t border-slate-800 flex justify-between">
                  <span>Statistical Driver:</span>
                  <span className="font-mono text-[#E6F4F6] font-semibold">avg_meter_age_years</span>
                </div>
              </div>

              {/* Factor 4: Topographical & Rural Distribution */}
              <div className="water-card p-4 space-y-2 border-l-4 border-l-[#20B8B0]">
                <div className="flex items-center justify-between">
                  <span className="text-[13.5px] font-bold text-[#E6F4F6] flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#20B8B0]" />
                    4. Rural & Peri-Urban Topography
                  </span>
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#087F8C]/25 text-[#38D9D0] border border-[#20B8B0]/30 font-mono">
                    Weight: +2.15
                  </span>
                </div>
                <p className="text-[13px] text-[#82A3AF] leading-relaxed">
                  Lower population density per kilometer of pipe requires higher static pumping pressure to reach perimeter customers, increasing background burst susceptibility during nocturnal low-demand hours.
                </p>
                <div className="text-[12px] text-[#82A3AF] pt-2 border-t border-slate-800 flex justify-between">
                  <span>Statistical Driver:</span>
                  <span className="font-mono text-[#E6F4F6] font-semibold">area_type_rural & pressure_zone</span>
                </div>
              </div>
            </div>
          </div>

          {/* LEVEL 3: RECOMMENDED OPERATIONAL PLAYBOOK */}
          <div className="water-card p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-[#38D9D0]" />
                <h3 className="text-[13.5px] font-bold text-[#E6F4F6] uppercase tracking-wider">
                  Recommended Operational Playbook
                </h3>
              </div>
              <span className="text-[12.5px] text-emerald-300 font-bold font-mono bg-emerald-950/70 px-3 py-1 rounded-full border border-emerald-800/60">
                +2.43M m³/mo Potential Recovery
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 text-xs">
              {/* Action 1 */}
              <div className="bg-[#0A1920] p-4 rounded-xl border border-slate-800 space-y-2">
                <div className="text-[11px] font-bold text-[#38D9D0]">PLAYBOOK 01</div>
                <h4 className="font-bold text-[#E6F4F6] text-[13.5px]">Acoustic Leak Sweep</h4>
                <p className="text-[#82A3AF] text-[12px] leading-relaxed">
                  Deploy mobile acoustic loggers across the top 17 critical plants to pinpoint hidden pipe ruptures before surfacing.
                </p>
              </div>

              {/* Action 2 */}
              <div className="bg-[#0A1920] p-4 rounded-xl border border-slate-800 space-y-2">
                <div className="text-[11px] font-bold text-[#38D9D0]">PLAYBOOK 02</div>
                <h4 className="font-bold text-[#E6F4F6] text-[13.5px]">DMA Pressure Modulation</h4>
                <p className="text-[#82A3AF] text-[12px] leading-relaxed">
                  Install Pressure Reducing Valves (PRVs) to lower nocturnal over-pressure in rural distribution mains without impacting customer supply.
                </p>
              </div>

              {/* Action 3 */}
              <div className="bg-[#0A1920] p-4 rounded-xl border border-slate-800 space-y-2">
                <div className="text-[11px] font-bold text-[#38D9D0]">PLAYBOOK 03</div>
                <h4 className="font-bold text-[#E6F4F6] text-[13.5px]">Commercial Meter Renewal</h4>
                <p className="text-[#82A3AF] text-[12px] leading-relaxed">
                  Replace aged mechanical meters (&gt;6 years old) with ultrasonic class-C meters to recapture unbilled revenue water.
                </p>
              </div>
            </div>

            {onNavigateToSimulation && (
              <div className="pt-2 flex justify-end">
                <button
                  onClick={() => onNavigateToSimulation('scenario-targeted-critical')}
                  className="py-2.5 px-4.5 rounded-xl bg-[#087F8C] hover:bg-[#20B8B0] text-white font-bold text-[13px] flex items-center gap-2 transition-all cursor-pointer shadow-xs active:scale-95"
                >
                  <Sliders className="w-4 h-4" />
                  <span>Simulate Playbook Interventions</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* LEVEL 4: TECHNICAL MODEL VALIDATION */}
          <div className="water-card overflow-hidden">
            <button
              onClick={() => setShowTechnicalDetails(!showTechnicalDetails)}
              className="w-full p-4 flex items-center justify-between text-left hover:bg-[#0E232C] transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <Cpu className="w-4 h-4 text-[#38D9D0]" />
                <span className="text-[13.5px] font-bold text-[#E6F4F6] uppercase tracking-wider">
                  Technical Model Validation & Benchmark Comparison
                </span>
              </div>
              <div className="flex items-center gap-2 text-[13px] text-[#38D9D0] font-semibold">
                <span>{showTechnicalDetails ? 'Hide Technical Details' : 'View Model Benchmarks & Weights'}</span>
                {showTechnicalDetails ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </div>
            </button>

            {showTechnicalDetails && (
              <div className="p-4.5 pt-0 border-t border-slate-800 space-y-4 text-xs">
                {/* Benchmark Comparison Table */}
                <div className="mt-3.5 space-y-2.5">
                  <div className="text-[#82A3AF] font-bold text-[12px] uppercase tracking-wide">
                    Model Evaluation on Unseen 2025 Test Cohort (888 Records)
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                    {/* Selected Model */}
                    <div className="bg-[#087F8C]/15 p-4 rounded-xl border border-[#20B8B0]/30 space-y-1.5">
                      <div className="text-[11px] font-bold text-[#38D9D0] flex items-center justify-between">
                        <span>JACOB AI MODEL (RIDGE)</span>
                        <CheckCircle2 className="w-4 h-4" />
                      </div>
                      <div className="text-2xl font-black text-[#E6F4F6] font-mono">1.85 pp</div>
                      <div className="text-[11px] text-[#82A3AF]">Mean Absolute Error (MAE)</div>
                      <div className="text-[12px] text-[#38D9D0] font-bold font-mono pt-2 border-t border-[#087F8C]/30">
                        R² = 0.937 (93.7%)
                      </div>
                    </div>

                    {/* Plant History */}
                    <div className="bg-[#0A1920] p-4 rounded-xl border border-slate-800 space-y-1.5">
                      <div className="text-[11px] font-bold text-[#82A3AF]">PLANT HISTORY BASELINE</div>
                      <div className="text-2xl font-black text-[#E6F4F6] font-mono">2.33 pp</div>
                      <div className="text-[11px] text-[#82A3AF]">Mean Absolute Error (MAE)</div>
                      <div className="text-[12px] text-[#82A3AF] font-bold font-mono pt-2 border-t border-slate-800">
                        R² = 0.897
                      </div>
                    </div>

                    {/* District History */}
                    <div className="bg-[#0A1920] p-4 rounded-xl border border-slate-800 space-y-1.5">
                      <div className="text-[11px] font-bold text-[#82A3AF]">DISTRICT HISTORY BASELINE</div>
                      <div className="text-2xl font-black text-[#E6F4F6] font-mono">6.68 pp</div>
                      <div className="text-[11px] text-[#82A3AF]">Mean Absolute Error (MAE)</div>
                      <div className="text-[12px] text-[#82A3AF] font-bold font-mono pt-2 border-t border-slate-800">
                        R² = 0.134
                      </div>
                    </div>

                    {/* Global Mean */}
                    <div className="bg-[#0A1920] p-4 rounded-xl border border-slate-800 space-y-1.5">
                      <div className="text-[11px] font-bold text-[#82A3AF]">GLOBAL MEAN BASELINE</div>
                      <div className="text-2xl font-black text-[#E6F4F6] font-mono">7.54 pp</div>
                      <div className="text-[11px] text-[#82A3AF]">Mean Absolute Error (MAE)</div>
                      <div className="text-[12px] text-rose-400 font-bold font-mono pt-2 border-t border-slate-800">
                        R² = -0.040
                      </div>
                    </div>
                  </div>
                </div>

                {/* Feature Coefficients Breakdown */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5 pt-2">
                  {/* Positive Drivers */}
                  <div className="bg-[#0A1920] p-4 rounded-xl border border-rose-900/60 space-y-2">
                    <div className="flex items-center gap-2 text-[13px] font-bold text-[#E6F4F6]">
                      <ArrowUpRight className="w-4 h-4 text-rose-400" />
                      <span>Factors Associated with Higher Predicted NRW (Positive Beta)</span>
                    </div>
                    <div className="space-y-1.5">
                      {MODEL_VALIDATION.topDriversPositive.map((d) => (
                        <div key={d.feature} className="flex items-center justify-between text-[12px]">
                          <span className="text-[#82A3AF]">{d.label}</span>
                          <span className="font-mono font-bold text-rose-400">+{d.coefficient.toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Protective Factors */}
                  <div className="bg-[#0A1920] p-4 rounded-xl border border-emerald-900/60 space-y-2">
                    <div className="flex items-center gap-2 text-[13px] font-bold text-[#E6F4F6]">
                      <ArrowDownRight className="w-4 h-4 text-emerald-400" />
                      <span>Factors Associated with Lower Predicted NRW (Negative Beta)</span>
                    </div>
                    <div className="space-y-1.5">
                      {MODEL_VALIDATION.topDriversNegative.map((d) => (
                        <div key={d.feature} className="flex items-center justify-between text-[12px]">
                          <span className="text-[#82A3AF]">{d.label}</span>
                          <span className="font-mono font-bold text-emerald-400">{d.coefficient.toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
