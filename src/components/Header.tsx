import React from 'react';
import { 
  Menu, 
  RefreshCw, 
  MapPin, 
  ShieldAlert,
  Droplets,
  Layers
} from 'lucide-react';
import { District, PageId } from '../types';
import { STATE_KPIS } from '../data/districtData';

interface HeaderProps {
  activePage: PageId;
  selectedDistrict: District;
  onSelectDistrict: (district: District) => void;
  onToggleMobileMenu: () => void;
  onRefreshData: () => void;
  isRefreshing: boolean;
  activeAlertCount: number;
}

const DISTRICT_LIST: District[] = [
  'All Districts',
  'Kuantan',
  'Temerloh',
  'Bentong',
  'Bera',
  'Raub',
  'Jerantut',
  'Lipis',
  'Maran',
  'Pekan',
  'Rompin',
  'Cameron Highlands'
];

export const Header: React.FC<HeaderProps> = ({
  activePage,
  selectedDistrict,
  onSelectDistrict,
  onToggleMobileMenu,
  onRefreshData,
  isRefreshing,
  activeAlertCount,
}) => {
  const getPageTitle = (page: PageId) => {
    switch (page) {
      case 'overview':
        return {
          title: 'Statewide Overview',
          subtitle: 'Pahang water quality, NRW telemetry & spatial network',
        };
      case 'risks':
        return {
          title: 'Risk Explorer & Audit Queue',
          subtitle: 'Plant audit priorities, multi-criteria risk matrix & telemetry logs',
        };
      case 'ai-insights':
        return {
          title: 'AI Intelligence & Explainability',
          subtitle: 'Ridge regression model drivers, loss diagnostics & validation',
        };
      case 'simulate':
        return {
          title: 'Intervention Simulator',
          subtitle: 'Targeted NRW reduction scenarios & water recovery projections',
        };
    }
  };

  const pageInfo = getPageTitle(activePage);

  return (
    <header className="sticky top-0 z-30 bg-[#08151B]/90 border-b border-slate-800/80 backdrop-blur-md transition-all h-[52px] min-h-[52px] flex items-center">
      <div className="px-3.5 sm:px-4 lg:px-5 w-full flex items-center justify-between gap-3">
        {/* Mobile Toggle & Page Title */}
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            id="btn-mobile-sidebar-toggle"
            onClick={onToggleMobileMenu}
            className="p-1.5 -ml-1 rounded-lg text-slate-400 hover:text-[#E6F4F6] hover:bg-[#0E232C] lg:hidden cursor-pointer transition-colors"
            aria-label="Toggle navigation"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-2 min-w-0">
            <div className="w-2 h-2 rounded-full bg-[#20B8B0] hidden sm:block shrink-0" />
            <h1 className="text-[15.5px] sm:text-[17.5px] font-bold text-[#E6F4F6] tracking-tight truncate font-sans">
              {pageInfo.title}
            </h1>
            <span className="text-slate-700 text-xs hidden md:inline">•</span>
            <span className="text-[13.5px] text-[#82A3AF] hidden md:inline truncate font-medium">
              {pageInfo.subtitle}
            </span>
          </div>
        </div>

        {/* Action Controls & District Filter */}
        <div className="flex items-center gap-2 shrink-0">
          {/* District Selector Filter */}
          <div className="flex items-center bg-[#0A1920] border border-slate-700/70 rounded-lg px-2.5 py-1 shadow-xs hover:border-[#20B8B0]/50 transition-colors">
            <MapPin className="h-3.5 w-3.5 text-[#20B8B0] mr-1.5 hidden sm:block shrink-0" />
            <select
              id="district-filter-select"
              value={selectedDistrict}
              onChange={(e) => onSelectDistrict(e.target.value as District)}
              className="bg-transparent text-[13.5px] font-semibold text-[#E6F4F6] focus:outline-none cursor-pointer pr-1"
            >
              {DISTRICT_LIST.map((dist) => (
                <option key={dist} value={dist} className="bg-[#0A1920] text-[#E6F4F6]">
                  {dist}
                </option>
              ))}
            </select>
          </div>

          {/* Sync Telemetry Button */}
          <button
            id="btn-refresh-telemetry"
            onClick={onRefreshData}
            title="Synchronize PAIP telemetry"
            className="px-2.5 py-1 text-[#82A3AF] hover:text-[#E6F4F6] bg-[#0A1920] hover:bg-[#0E232C] border border-slate-700/70 rounded-lg transition-all flex items-center gap-1.5 text-[13px] font-medium cursor-pointer shadow-xs active:scale-95"
          >
            <RefreshCw className={`h-3.5 w-3.5 text-[#20B8B0] ${isRefreshing ? 'animate-spin' : ''}`} />
            <span className="hidden md:inline font-semibold text-[12.5px]">Sync</span>
          </button>

          {/* Priority Alert Counter */}
          <div 
            id="header-alert-pill"
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-950/40 border border-rose-800/50 text-rose-300 text-[13px] font-medium shadow-xs"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
            <span className="font-bold text-rose-300 font-mono text-[13.5px]">{STATE_KPIS.highRiskPlantsCount}</span>
            <span className="hidden md:inline text-rose-400 text-[12.5px]">High Risk</span>
          </div>
        </div>
      </div>
    </header>
  );
};
