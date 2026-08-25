import React, { useState } from 'react';
import { PageId, District, PlantRecord } from './types';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { Overview } from './components/Overview';
import { Risks } from './components/Risks';
import { AiInsights } from './components/AiInsights';
import { Simulate } from './components/Simulate';
import { EnvironmentalBackground } from './components/EnvironmentalBackground';
import { STATE_KPIS } from './data/districtData';
import { ALL_PLANTS } from './data/plantsData';

export default function App() {
  const [activePage, setActivePage] = useState<PageId>('overview');
  const [selectedDistrict, setSelectedDistrict] = useState<District>('All Districts');
  const [selectedPlant, setSelectedPlant] = useState<PlantRecord | null>(ALL_PLANTS[0]);
  const [simulationPlantName, setSimulationPlantName] = useState<string | undefined>(undefined);
  const [simulationScenarioId, setSimulationScenarioId] = useState<string | undefined>(undefined);
  const [selectedRiskPlantName, setSelectedRiskPlantName] = useState<string | undefined>(undefined);
  const [isMobileOpen, setIsMobileOpen] = useState<boolean>(false);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
    }, 600);
  };

  const handleDistrictChange = (district: District) => {
    setSelectedDistrict(district);
    // If a plant is currently selected and doesn't belong to the new district, update selectedPlant
    if (district !== 'All Districts') {
      const plantsInDistrict = ALL_PLANTS.filter(p => p.district.toLowerCase() === district.toLowerCase());
      if (plantsInDistrict.length > 0 && selectedPlant && selectedPlant.district.toLowerCase() !== district.toLowerCase()) {
        setSelectedPlant(plantsInDistrict[0]);
      }
    }
  };

  const handlePlantSelect = (plant: PlantRecord) => {
    setSelectedPlant(plant);
  };

  const handleNavigateToSimulation = (plantNameOrScenario?: string) => {
    if (plantNameOrScenario) {
      if (plantNameOrScenario.startsWith('scenario-')) {
        setSimulationScenarioId(plantNameOrScenario);
      } else {
        setSimulationPlantName(plantNameOrScenario);
        const plant = ALL_PLANTS.find(p => p.plantName === plantNameOrScenario);
        if (plant) {
          setSelectedPlant(plant);
          if (selectedDistrict !== 'All Districts' && plant.district.toLowerCase() !== selectedDistrict.toLowerCase()) {
            setSelectedDistrict(plant.district);
          }
        }
      }
    } else if (selectedPlant) {
      setSimulationPlantName(selectedPlant.plantName);
    }
    setActivePage('simulate');
  };

  const handleNavigateToRisks = (plantName?: string) => {
    if (plantName) {
      setSelectedRiskPlantName(plantName);
      const plant = ALL_PLANTS.find(p => p.plantName === plantName);
      if (plant) {
        setSelectedPlant(plant);
      }
    }
    setActivePage('risks');
  };

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden relative water-ambient-bg text-[#E6F4F6] flex selection:bg-[#087F8C] selection:text-white">
      {/* Environmental Atmospheric Background Layer */}
      <EnvironmentalBackground />

      {/* Sidebar Navigation */}
      <Sidebar
        activePage={activePage}
        onSelectPage={setActivePage}
        isMobileOpen={isMobileOpen}
        onCloseMobile={() => setIsMobileOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-[240px] h-full overflow-hidden">
        {/* Top Header */}
        <Header
          activePage={activePage}
          selectedDistrict={selectedDistrict}
          onSelectDistrict={handleDistrictChange}
          onToggleMobileMenu={() => setIsMobileOpen(!isMobileOpen)}
          onRefreshData={handleRefresh}
          isRefreshing={isRefreshing}
          activeAlertCount={STATE_KPIS.highRiskPlantsCount}
        />

        {/* Page Body */}
        <main className="flex-1 min-h-0 p-2 sm:p-2.5 lg:p-3 w-full overflow-y-auto lg:overflow-hidden flex flex-col">
          {activePage === 'overview' && (
            <Overview
              selectedDistrict={selectedDistrict}
              onSelectDistrict={handleDistrictChange}
              selectedPlant={selectedPlant}
              onSelectPlant={handlePlantSelect}
              onNavigateToRisks={handleNavigateToRisks}
              onNavigateToSimulation={handleNavigateToSimulation}
            />
          )}

          {activePage === 'risks' && (
            <Risks
              selectedDistrict={selectedDistrict}
              onSelectDistrict={handleDistrictChange}
              selectedPlant={selectedPlant}
              onSelectPlant={handlePlantSelect}
              onOpenSimulation={handleNavigateToSimulation}
              initialSelectedPlantName={selectedRiskPlantName}
            />
          )}

          {activePage === 'ai-insights' && (
            <AiInsights
              selectedDistrict={selectedDistrict}
              selectedPlant={selectedPlant}
              onNavigateToSimulation={handleNavigateToSimulation}
            />
          )}

          {activePage === 'simulate' && (
            <Simulate
              selectedDistrict={selectedDistrict}
              selectedPlant={selectedPlant}
              onSelectPlant={handlePlantSelect}
              initialPlantName={simulationPlantName}
              initialScenarioId={simulationScenarioId}
            />
          )}
        </main>

        {/* Enterprise Monitoring Status Strip Footer (30-32px height) */}
        <footer className="h-[32px] min-h-[32px] px-3.5 border-t border-slate-800/80 bg-[#08151B]/95 backdrop-blur-md text-[11px] text-[#82A3AF] flex items-center justify-between gap-3 shrink-0 z-20">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-1.5 h-1.5 rounded-full bg-[#20B8B0] shrink-0" />
            <span className="font-semibold text-[#E6F4F6] truncate">Pahang Water Quality & NRW Intelligence</span>
            <span className="text-slate-700 hidden sm:inline">•</span>
            <span className="hidden sm:inline text-slate-400 truncate">PAIP State Operations Command</span>
          </div>
          <div className="flex items-center gap-2.5 text-[10px] font-mono text-slate-400 shrink-0">
            <span className="bg-[#087F8C]/25 text-[#38D9D0] border border-[#087F8C]/40 font-semibold px-2 py-0.2 rounded-full">
              Ridge (α=0.1) • R² 93.7% • MAE 1.85 pp
            </span>
            <span className="hidden md:inline text-slate-500">2,664 Telemetry Records</span>
          </div>
        </footer>
      </div>
    </div>
  );
}

