import React from 'react';
import { 
  LayoutDashboard, 
  ShieldAlert, 
  Sparkles, 
  Sliders, 
  Droplets, 
  Activity,
  CheckCircle2,
  TrendingDown
} from 'lucide-react';
import { PageId } from '../types';
import { STATE_KPIS } from '../data/districtData';

interface SidebarProps {
  activePage: PageId;
  onSelectPage: (page: PageId) => void;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activePage,
  onSelectPage,
  isMobileOpen,
  onCloseMobile,
}) => {
  const navItems: { 
    id: PageId; 
    label: string; 
    subtitle: string;
    icon: React.ComponentType<{ className?: string }>; 
    badge?: string;
    badgeColor?: string;
  }[] = [
    {
      id: 'overview',
      label: 'Overview',
      subtitle: 'Statewide situation & network',
      icon: LayoutDashboard,
    },
    {
      id: 'risks',
      label: 'Risk Explorer',
      subtitle: 'Audit queue & risk matrix',
      icon: ShieldAlert,
      badge: '17 Critical',
      badgeColor: 'bg-rose-950/60 text-rose-300 border-rose-800/60',
    },
    {
      id: 'ai-insights',
      label: 'AI Intelligence',
      subtitle: 'Model drivers & explainability',
      icon: Sparkles,
      badge: 'R² 93.7%',
      badgeColor: 'bg-[#087F8C]/25 text-[#38D9D0] border-[#087F8C]/40',
    },
    {
      id: 'simulate',
      label: 'Simulator',
      subtitle: 'Scenario interventions',
      icon: Sliders,
      badge: '+2.43M m³',
      badgeColor: 'bg-emerald-950/60 text-emerald-300 border-emerald-800/60',
    },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div 
          id="sidebar-backdrop"
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        id="main-sidebar"
        className={`fixed top-0 bottom-0 left-0 z-50 w-[240px] bg-[#08151B]/95 border-r border-slate-800/80 flex flex-col text-[#E6F4F6] backdrop-blur-md transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header (Aligned to 52px height) */}
        <div className="h-[52px] min-h-[52px] px-4 border-b border-slate-800/80 bg-[#0A1920]/60 flex items-center">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 bg-[#087F8C]/20 border border-[#20B8B0]/35 rounded-lg flex items-center justify-center text-[#38D9D0] shrink-0 shadow-xs">
              <Droplets className="w-4 h-4 stroke-[2.5]" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <h1 className="text-[#E6F4F6] font-extrabold text-[13.5px] tracking-tight uppercase truncate">
                  PAHANG WATER
                </h1>
                <span className="w-1.5 h-1.5 rounded-full bg-[#20B8B0] shrink-0 shadow-xs shadow-[#20B8B0]/50" />
              </div>
              <p className="text-[11px] text-[#38D9D0] font-semibold tracking-tight truncate leading-tight">
                Environmental & NRW
              </p>
            </div>
          </div>
        </div>

        {/* Navigation Section */}
        <nav className="mt-3 flex-1 px-3 space-y-1.5 overflow-y-auto custom-scrollbar">
          <div className="px-2 py-0.5 text-[11px] font-bold tracking-wider text-[#82A3AF] uppercase">
            Platform Views
          </div>

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                id={`nav-btn-${item.id}`}
                onClick={() => {
                  onSelectPage(item.id);
                  onCloseMobile();
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left transition-all cursor-pointer border ${
                  isActive
                    ? 'bg-[#087F8C]/30 text-[#38D9D0] border-[#20B8B0]/60 shadow-sm shadow-[#087F8C]/20 ring-1 ring-[#20B8B0]/40'
                    : 'text-[#82A3AF] hover:text-[#E6F4F6] hover:bg-[#0E232C]/70 border-transparent'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`p-1.5 rounded-lg shrink-0 ${isActive ? 'bg-[#20B8B0] text-[#061116]' : 'text-[#82A3AF] bg-[#0E232C]'}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className={`text-[14px] font-bold leading-tight ${isActive ? 'text-[#E6F4F6] font-extrabold' : 'text-slate-200'}`}>
                      {item.label}
                    </div>
                    <div className="text-[11.5px] text-[#82A3AF] truncate leading-tight mt-0.5">
                      {item.subtitle}
                    </div>
                  </div>
                </div>

                {item.badge && (
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-full border font-bold whitespace-nowrap ml-1 shrink-0 ${item.badgeColor}`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}

          {/* Telemetry Baseline Summary Tile (Enhanced width & breathing room) */}
          <div className="pt-3 px-0.5">
            <div className="px-2 py-0.5 text-[11px] font-bold tracking-wider text-[#82A3AF] uppercase mb-1.5 flex items-center justify-between">
              <span>Telemetry Baseline</span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#20B8B0]/60" />
            </div>
            <div className="p-3 rounded-xl bg-[#0A1920] border border-slate-800/80 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[11.5px] text-[#82A3AF]">Statewide NRW</span>
                <span className="font-bold text-[#E6F4F6] font-mono text-[13px]">{STATE_KPIS.overallNrwPct}%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[11.5px] text-[#82A3AF]">Monthly Loss</span>
                <span className="font-bold text-rose-400 font-mono text-[13px]">{(STATE_KPIS.waterLossNrwM3Month / 1000000).toFixed(2)}M m³</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[11.5px] text-[#82A3AF]">High Risk Plants</span>
                <span className="font-bold text-amber-400 font-mono text-[13px]">{STATE_KPIS.highRiskPlantsCount} / {STATE_KPIS.totalPlants} WTPs</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[11.5px] text-[#82A3AF]">Monitored Districts</span>
                <span className="font-bold text-[#E6F4F6] font-mono text-[13px]">{STATE_KPIS.totalDistricts}</span>
              </div>
            </div>
          </div>
        </nav>

        {/* Footer Status */}
        <div className="p-3 border-t border-slate-800/80 bg-[#0A1920]/70">
          <div className="bg-[#087F8C]/15 rounded-lg px-3 py-2 border border-[#20B8B0]/25 flex items-center justify-between text-[11px]">
            <div className="flex items-center gap-1.5 text-[#38D9D0] font-semibold">
              <div className="w-1.5 h-1.5 bg-[#20B8B0] rounded-full animate-pulse" />
              <span>PAIP Live Telemetry</span>
            </div>
            <span className="text-[#82A3AF] font-mono font-medium">2025 Model</span>
          </div>
        </div>
      </aside>
    </>
  );
};
