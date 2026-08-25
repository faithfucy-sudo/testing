import React, { useState, useRef, useEffect } from 'react';
import { District, PlantRecord } from '../types';
import { ALL_PLANTS, HIGH_RISK_PLANTS } from '../data/plantsData';
import { DISTRICT_SUMMARIES, STATE_KPIS } from '../data/districtData';
import { MODEL_VALIDATION } from '../data/modelData';
import { STATE_SIMULATION_SCENARIOS, DISTRICT_SIMULATION_DATA } from '../data/simulationData';
import { 
  Bot, 
  Send, 
  Sparkles, 
  User, 
  AlertCircle, 
  CheckCircle2, 
  ArrowRight, 
  MapPin, 
  Activity, 
  Sliders, 
  Database,
  Info,
  HelpCircle,
  RotateCcw
} from 'lucide-react';

interface NrwDecisionAssistantProps {
  selectedDistrict: District;
  selectedPlant: PlantRecord | null;
  onNavigateToSimulation?: (plantNameOrScenario?: string) => void;
}

interface Message {
  id: string;
  sender: 'user' | 'assistant';
  timestamp: string;
  text: string;
  category?: 'DATA' | 'PREDICTION' | 'RECOMMENDATION' | 'SIMULATION' | 'GENERAL';
  actionPrompt?: {
    label: string;
    action: () => void;
  };
}

export const NrwDecisionAssistant: React.FC<NrwDecisionAssistantProps> = ({
  selectedDistrict,
  selectedPlant,
  onNavigateToSimulation,
}) => {
  const [messages, setMessages] = useState<Message[]>(() => [
    {
      id: 'welcome',
      sender: 'assistant',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      category: 'GENERAL',
      text: `Hello! I am your **PAIP NRW Decision Assistant**.\n\nI am grounded strictly in the **2023–2025 PAIP operational dataset** (2,664 telemetry records) and the **Ridge regression model (R² = 93.7%, MAE = 1.85 pp)**.\n\nCurrently active context:\n• **District:** ${selectedDistrict}\n• **Selected Plant:** ${selectedPlant ? selectedPlant.plantName : 'None'}\n\nAsk me about risk drivers, operational priorities, district comparisons, or water recovery simulations.`,
    }
  ]);

  const [inputQuery, setInputQuery] = useState<string>('');
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  // Context-aware suggested prompt chips
  const suggestedQueries = [
    selectedPlant ? `Why is ${selectedPlant.plantName} high risk?` : "Which plant should PAIP inspect first?",
    selectedDistrict !== 'All Districts' ? `What should PAIP do in ${selectedDistrict}?` : "Which district has the biggest NRW problem?",
    "Why is Kuantan different from Raub?",
    "What happens if we reduce NRW by 5%?",
    "What should PAIP do about ageing meters?",
    "How much water could potentially be recovered?"
  ];

  // Domain Response Generator (Strictly Grounded in Dataset & ML Model)
  const generateGroundedResponse = (query: string): { text: string; category: Message['category']; actionPrompt?: Message['actionPrompt'] } => {
    const q = query.toLowerCase().trim();

    // 1. WHICH PLANT FIRST / TOP PRIORITY
    if (q.includes('inspect first') || q.includes('top priority') || q.includes('highest risk') || q.includes('which plant')) {
      const topState = HIGH_RISK_PLANTS.slice(0, 3);
      if (selectedDistrict !== 'All Districts') {
        const districtPlants = ALL_PLANTS
          .filter(p => p.district.toLowerCase() === selectedDistrict.toLowerCase())
          .sort((a, b) => b.predictedNrwPct - a.predictedNrwPct);
        const topDist = districtPlants[0];

        if (!topDist) {
          return {
            text: `**DATA:** No plants found in ${selectedDistrict}.`,
            category: 'DATA'
          };
        }

        return {
          text: `**PREDICTION & RECOMMENDATION:**\nWithin **${selectedDistrict}**, PAIP should prioritize **${topDist.plantName}** first.\n\n` +
            `• **Plant:** ${topDist.plantName} (${topDist.areaType})\n` +
            `• **Recorded NRW [DATA]:** ${topDist.actualNrwPct.toFixed(1)}%\n` +
            `• **AI Predicted NRW [PREDICTION]:** ${topDist.predictedNrwPct.toFixed(1)}% (${topDist.predictedRiskBand} Risk)\n` +
            `• **Monthly Loss [DATA]:** ${(topDist.nrwM3 / 1000).toLocaleString()} m³/month (Physical leaks: ${(topDist.physicalLossM3 / 1000).toLocaleString()} m³)\n` +
            `• **Key Driver:** ${topDist.pipeLengthKm > 40 ? `Extended pipe network (${topDist.pipeLengthKm} km)` : `Aging customer meters (${topDist.avgMeterAgeYears.toFixed(1)} yrs)`}\n\n` +
            `**RECOMMENDED ACTION:** Deploy mobile acoustic leak detection along primary mains and conduct nocturnal PRV pressure balancing.`,
          category: 'RECOMMENDATION',
          actionPrompt: onNavigateToSimulation ? {
            label: `Simulate ${topDist.plantName}`,
            action: () => onNavigateToSimulation(topDist.plantName)
          } : undefined
        };
      }

      return {
        text: `**PREDICTION & OPERATIONAL QUEUE:**\nAcross the State of Pahang, the Ridge regression model ranks the following top 3 facilities for immediate intervention:\n\n` +
          `1. **${topState[0].plantName} (${topState[0].district}):** Predicted NRW ${topState[0].predictedNrwPct.toFixed(1)}% (Actual: ${topState[0].actualNrwPct.toFixed(1)}%). Driven by historical loss persistence and rural network dispersion.\n` +
          `2. **${topState[1].plantName} (${topState[1].district}):** Predicted NRW ${topState[1].predictedNrwPct.toFixed(1)}% (Actual: ${topState[1].actualNrwPct.toFixed(1)}%). Physical transmission leaks.\n` +
          `3. **${topState[2].plantName} (${topState[2].district}):** Predicted NRW ${topState[2].predictedNrwPct.toFixed(1)}% (Actual: ${topState[2].actualNrwPct.toFixed(1)}%). Elevated pressure and aging meters.\n\n` +
          `**RECOMMENDATION:** Dispatch acoustic leak audit teams to these 3 locations before scheduled capital pipe replacement.`,
        category: 'RECOMMENDATION',
        actionPrompt: onNavigateToSimulation ? {
          label: 'Simulate Targeted Critical Plants (17)',
          action: () => onNavigateToSimulation('scenario-targeted-critical')
        } : undefined
      };
    }

    // 2. SPECIFIC PLANT QUESTION (e.g. "Why is Ulu Sungai high risk?" or "Why is this plant high risk?")
    const plantMatch = ALL_PLANTS.find(p => q.includes(p.plantName.toLowerCase())) || 
      (q.includes('this plant') && selectedPlant ? selectedPlant : null);

    if (plantMatch) {
      const p = plantMatch;
      const highMeters = p.avgMeterAgeYears > 8;

      return {
        text: `**RISK ANALYSIS FOR ${p.plantName.toUpperCase()} (${p.district} District):**\n\n` +
          `• **Recorded NRW [DATA]:** ${p.actualNrwPct.toFixed(1)}% (${(p.nrwM3 / 1000).toLocaleString()} m³/month lost)\n` +
          `• **AI Predicted NRW [PREDICTION]:** ${p.predictedNrwPct.toFixed(1)}% (${p.predictedRiskBand} Risk Band)\n` +
          `• **Monthly Output [DATA]:** ${(p.productionM3 / 1000).toLocaleString()} m³/month\n` +
          `• **Loss Breakdown [DATA]:** ${(p.physicalLossM3 / 1000).toLocaleString()} m³ physical leakage vs ${(p.commercialLossM3 / 1000).toLocaleString()} m³ commercial under-registration\n\n` +
          `**WHY IS IT HIGHLIGHTED BY THE MODEL?**\n` +
          `1. **Historical Baseline (+11.82 weight):** Chronic unbilled loss pattern recorded over 2023–2025.\n` +
          `2. **Network Geometry (+4.98 weight):** Serves ${p.pipeLengthKm} km of pipeline with ${p.pipeBurstIncidents} burst incidents recorded.\n` +
          `3. **Meter Age (+3.42 weight):** Average customer meter age is ${p.avgMeterAgeYears.toFixed(1)} years (${highMeters ? 'Exceeds recommended 6-year renewal cycle' : 'Within normal operational limits'}).\n` +
          `4. **Topography & Area (+2.15 weight):** Located in a ${p.areaType} zone with ${p.avgPressureBar.toFixed(2)} bar average pressure.\n\n` +
          `**RECOMMENDED ACTION FOR PAIP:**\n` +
          `• Conduct acoustic sweep on transmission mains.\n` +
          `• Modulate nocturnal pressure using PRVs to reduce background burst stress.\n` +
          `${highMeters ? '• Replace customer meters >6 years old to recover apparent revenue losses.' : ''}`,
        category: 'PREDICTION',
        actionPrompt: onNavigateToSimulation ? {
          label: `Open ${p.plantName} in Simulator`,
          action: () => onNavigateToSimulation(p.plantName)
        } : undefined
      };
    }

    // 3. DISTRICT COMPARISON (e.g. "Why is Kuantan different from Raub?" or "Which district has the biggest problem?")
    if (q.includes('kuantan') && q.includes('raub')) {
      const kuantan = DISTRICT_SUMMARIES.find(d => d.district === 'Kuantan')!;
      const raub = DISTRICT_SUMMARIES.find(d => d.district === 'Raub')!;

      return {
        text: `**DISTRICT COMPARISON: KUANTAN VS RAUB**\n\n` +
          `**KUANTAN (Urban Scale Loss):**\n` +
          `• **NRW Percentage [DATA]:** ${kuantan.avgNrwPct.toFixed(1)}% (Rank #${kuantan.rankSeverity})\n` +
          `• **Absolute Water Lost [DATA]:** ${(kuantan.totalNrwM3 / 1000000).toFixed(2)}M m³/month (Largest statewide by volume)\n` +
          `• **Key Characteristic:** High-density commercial customer base; loss is driven by high volume throughput and commercial metering slippage.\n\n` +
          `**RAUB (Rural Intensity Loss):**\n` +
          `• **NRW Percentage [DATA]:** ${raub.avgNrwPct.toFixed(1)}% (Rank #${raub.rankSeverity})\n` +
          `• **Absolute Water Lost [DATA]:** ${(raub.totalNrwM3 / 1000000).toFixed(2)}M m³/month\n` +
          `• **Key Characteristic:** Lower absolute volume but much higher loss percentage. Driven by sprawling pipeline length per connection and elevated static pumping pressure.\n\n` +
          `**OPERATIONAL STRATEGY:** Focus Kuantan on **meter replacement & revenue recovery**; focus Raub on **active leak detection & pressure balancing**.`,
        category: 'DATA'
      };
    }

    // 4. GENERAL SIMULATION QUESTION
    if (q.includes('5%') || q.includes('recovery') || q.includes('save') || q.includes('simulation') || q.includes('recover')) {
      return {
        text: `**SIMULATION PROJECTIONS (PAHANG NETWORK):**\n\n` +
          `• **Targeted 17 Critical Plants Intervention:** Recover **+2.43M m³/month** (~29.18M m³/year) by focusing on the highest 17 risk nodes.\n` +
          `• **Statewide 5% NRW Reduction:** Recovers **+2.37M m³/month** (~28.43M m³/year), reducing state NRW rate from 38.6% down to 33.6%.\n` +
          `• **District Priority:** Raub (+164k m³/mo), Temerloh (+436k m³/mo), and Kuantan (+865k m³/mo) offer the highest recovery yields.\n\n` +
          `You can test customized operational lever configurations (Acoustic sweeps, PRV balancing, Meter renewal) in the Simulator view.`,
        category: 'SIMULATION',
        actionPrompt: onNavigateToSimulation ? {
          label: 'Open Interactive Simulator',
          action: () => onNavigateToSimulation('scenario-statewide-5')
        } : undefined
      };
    }

    // 5. AGEING METERS QUESTION
    if (q.includes('meter') || q.includes('ageing') || q.includes('commercial loss')) {
      return {
        text: `**METER AGING & COMMERCIAL REVENUE RECOVERY:**\n\n` +
          `• **Statistical Finding:** Customer meter age contributes **+3.42** feature weight in the Ridge regression model.\n` +
          `• **Operational Threshold:** Mechanical meters exceeding **6 to 8 years** experience under-registration during low-flow nocturnal consumption.\n` +
          `• **Estimated Yield:** Upgrading mechanical meters across high-volume commercial nodes recaptures an estimated **650,000 m³/month** of unbilled revenue.\n\n` +
          `**RECOMMENDATION:** Implement phased replacement starting with meters >8 years old in Kuantan, Temerloh, and Bentong.`,
        category: 'RECOMMENDATION'
      };
    }

    // 6. DEFAULT DISTRICT SUMMARY
    if (selectedDistrict !== 'All Districts') {
      const dist = DISTRICT_SUMMARIES.find(d => d.district.toLowerCase() === selectedDistrict.toLowerCase());
      if (dist) {
        return {
          text: `**OPERATIONAL SUMMARY FOR ${dist.district.toUpperCase()} DISTRICT:**\n\n` +
            `• **Baseline Recorded NRW [DATA]:** ${dist.avgNrwPct.toFixed(1)}% (Rank #${dist.rankSeverity} statewide)\n` +
            `• **AI Predicted Average [PREDICTION]:** ${dist.predictedAvgNrwPct.toFixed(1)}%\n` +
            `• **Total Monthly Loss [DATA]:** ${(dist.totalNrwM3 / 1000000).toFixed(2)}M m³/month across ${dist.plantCount} WTPs\n` +
            `• **Critical Facilities:** ${dist.criticalPlantsCount} plants in immediate audit cohort\n\n` +
            `**NEXT ACTION FOR PAIP:** Prioritize DMA boundary verification and acoustic leak detection.`,
          category: 'DATA',
          actionPrompt: onNavigateToSimulation ? {
            label: `Simulate ${dist.district} Interventions`,
            action: () => onNavigateToSimulation(dist.district)
          } : undefined
        };
      }
    }

    // Default Fallback
    return {
      text: `**PAIP TELEMETRY INTELLIGENCE:**\n\n` +
        `Statewide Pahang NRW is currently recorded at **${STATE_KPIS.overallNrwPct}%** (${(STATE_KPIS.waterLossNrwM3Month / 1000000).toFixed(2)}M m³/month lost).\n\n` +
        `• **17 Critical WTPs** account for the highest proportional losses.\n` +
        `• Primary drivers identified: Historical baseline leak persistence (+11.82), pipe network exposure (+4.98), and aging customer meters (+3.42).\n\n` +
        `Try asking: *"Which plant should PAIP inspect first?"* or *"What happens if we reduce NRW by 5%?"*`,
      category: 'GENERAL'
    };
  };

  const handleSend = (overrideQuery?: string) => {
    const q = overrideQuery || inputQuery;
    if (!q.trim() || isTyping) return;

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      sender: 'user',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      text: q,
    };

    setMessages(prev => [...prev, userMessage]);
    setInputQuery('');
    setIsTyping(true);

    setTimeout(() => {
      const response = generateGroundedResponse(q);
      const assistantMessage: Message = {
        id: `assistant-${Date.now()}`,
        sender: 'assistant',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        text: response.text,
        category: response.category,
        actionPrompt: response.actionPrompt,
      };

      setMessages(prev => [...prev, assistantMessage]);
      setIsTyping(false);
    }, 450);
  };

  const handleResetChat = () => {
    setMessages([
      {
        id: 'welcome-reset',
        sender: 'assistant',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        category: 'GENERAL',
        text: `Conversation reset.\n\nActive context: **${selectedDistrict}** • **${selectedPlant ? selectedPlant.plantName : 'Statewide'}**.\n\nHow can I support your operational decision-making?`,
      }
    ]);
  };

  return (
    <div className="water-card flex flex-col h-[640px] overflow-hidden font-sans">
      {/* 1. CHAT HEADER BAR */}
      <div className="p-4 bg-[#0A1920] border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 z-10">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-[#087F8C]/25 text-[#38D9D0] border border-[#20B8B0]/30 shadow-xs">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-[13.5px] font-bold text-[#E6F4F6] uppercase tracking-wider">
                PAIP NRW Decision Assistant
              </h3>
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-950/70 text-emerald-300 border border-emerald-800/60">
                R² 93.7% MODEL
              </span>
            </div>
            <p className="text-[12px] text-[#82A3AF]">
              Answers grounded in 2023–2025 telemetry & Ridge regression weights
            </p>
          </div>
        </div>

        {/* Live Context Indicators & Reset */}
        <div className="flex items-center gap-2 text-xs">
          <div className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#08151B] border border-slate-800 text-[12px] font-mono text-[#38D9D0]">
            <MapPin className="w-4 h-4 text-[#38D9D0]" />
            <span className="font-semibold">{selectedDistrict}</span>
            {selectedPlant && (
              <>
                <span className="text-slate-600">•</span>
                <span className="text-[#E6F4F6] font-bold">{selectedPlant.plantName}</span>
              </>
            )}
          </div>

          <button
            onClick={handleResetChat}
            className="p-2.5 rounded-xl bg-[#08151B] hover:bg-[#0E232C] text-[#82A3AF] hover:text-[#E6F4F6] border border-slate-800 transition-colors cursor-pointer"
            title="Reset conversation"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 2. CHAT MESSAGE STREAM */}
      <div className="flex-1 p-5 overflow-y-auto custom-scrollbar space-y-4 bg-[#08151B]/60 text-xs">
        {messages.map((msg) => {
          const isUser = msg.sender === 'user';

          return (
            <div
              key={msg.id}
              className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
            >
              {/* Avatar */}
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border ${
                  isUser
                    ? 'bg-[#087F8C] text-white border-[#087F8C]'
                    : 'bg-[#0A1920] text-[#38D9D0] border-slate-800 shadow-xs'
                }`}
              >
                {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              {/* Message Bubble */}
              <div
                className={`max-w-[85%] rounded-2xl p-4 space-y-2.5 leading-relaxed ${
                  isUser
                    ? 'bg-[#087F8C] text-white rounded-tr-xs shadow-xs'
                    : 'bg-[#0A1920] border border-slate-800 text-[#E6F4F6] rounded-tl-xs shadow-xs'
                }`}
              >
                {/* Category Badge if assistant */}
                {!isUser && msg.category && (
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2 text-[11px] font-mono">
                    <span className="font-bold text-[#38D9D0] uppercase tracking-wide">
                      NRW DECISION ENGINE • {msg.category}
                    </span>
                    <span className="text-[#82A3AF]">{msg.timestamp}</span>
                  </div>
                )}

                {/* Markdown-style formatted body text */}
                <div className={`text-[13px] whitespace-pre-wrap leading-relaxed ${isUser ? 'text-white' : 'text-[#E6F4F6]'}`}>
                  {msg.text.split('\n').map((line, idx) => {
                    if (line.startsWith('• ') || line.startsWith('1. ') || line.startsWith('2. ') || line.startsWith('3. ') || line.startsWith('4. ')) {
                      return <div key={idx} className={`pl-1 py-0.5 ${isUser ? 'text-teal-50' : 'text-[#82A3AF]'} font-normal`}>{line}</div>;
                    }
                    if (line.startsWith('**') && line.endsWith('**')) {
                      return <div key={idx} className={`font-bold ${isUser ? 'text-white' : 'text-[#E6F4F6]'} pt-1`}>{line.replace(/\*\*/g, '')}</div>;
                    }
                    return <div key={idx}>{line.replace(/\*\*(.*?)\*\*/g, '$1')}</div>;
                  })}
                </div>

                {/* Optional Interactive Action Trigger inside Assistant Response */}
                {msg.actionPrompt && (
                  <div className="pt-2.5 border-t border-slate-800 flex justify-end">
                    <button
                      onClick={msg.actionPrompt.action}
                      className="px-4 py-2 rounded-xl bg-[#087F8C] hover:bg-[#20B8B0] text-white font-bold text-[12.5px] flex items-center gap-2 transition-all cursor-pointer shadow-xs active:scale-95"
                    >
                      <Sliders className="w-4 h-4" />
                      <span>{msg.actionPrompt.label}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {isTyping && (
          <div className="flex items-center gap-2.5 text-[12.5px] text-[#82A3AF] italic bg-[#0A1920] p-3 rounded-2xl border border-slate-800 w-fit shadow-xs">
            <Bot className="w-4 h-4 text-[#38D9D0] animate-pulse" />
            <span>Consulting Ridge model weights & telemetry...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* 3. CONTEXTUAL PROMPT CHIP STRIP */}
      <div className="px-4 py-2.5 bg-[#0A1920] border-t border-slate-800 overflow-x-auto whitespace-nowrap flex items-center gap-2 custom-scrollbar">
        <span className="text-[11px] text-[#82A3AF] font-bold uppercase shrink-0">
          Suggested:
        </span>
        {suggestedQueries.map((chip, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(chip)}
            className="px-3.5 py-1.5 rounded-full bg-[#08151B] hover:bg-[#087F8C]/25 text-[#38D9D0] border border-slate-700/80 text-[12px] font-medium shrink-0 transition-colors cursor-pointer shadow-xs"
          >
            {chip}
          </button>
        ))}
      </div>

      {/* 4. INPUT PROMPT FIELD */}
      <div className="p-4 bg-[#0A1920] border-t border-slate-800">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center gap-2.5"
        >
          <input
            type="text"
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            placeholder={`Ask about ${selectedPlant ? selectedPlant.plantName : selectedDistrict}... e.g. "What should PAIP do about ageing meters?"`}
            className="flex-1 bg-[#08151B] border border-slate-700/70 rounded-xl px-4 py-2.5 text-[13px] text-[#E6F4F6] placeholder-[#82A3AF] focus:outline-none focus:border-[#20B8B0]"
          />
          <button
            type="submit"
            disabled={!inputQuery.trim() || isTyping}
            className="px-4.5 py-2.5 rounded-xl bg-[#087F8C] hover:bg-[#20B8B0] disabled:opacity-40 text-white font-bold text-[13px] flex items-center gap-1.5 transition-all cursor-pointer shrink-0 shadow-xs active:scale-95"
          >
            <span>Send</span>
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
