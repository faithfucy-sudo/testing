import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { PlantRecord, District } from '../types';
import { TierFlowDiagram } from './TierFlowDiagram';
import { 
  Radio, 
  Zap, 
  ZoomIn, 
  ZoomOut, 
  Crosshair, 
  RotateCcw, 
  MapPin, 
  ShieldAlert, 
  Layers, 
  Sliders, 
  ArrowRight,
  TrendingDown,
  Navigation,
  Compass,
  Info,
  Activity,
  Maximize2
} from 'lucide-react';
import { 
  PAHANG_DISTRICT_GEOMETRIES, 
  TOP_LOSS_AREAS, 
  PAHANG_RIVER_SYSTEM, 
  DistrictGeom 
} from '../data/pahangGeomData';

interface PahangNetworkSchematicProps {
  plants: PlantRecord[];
  selectedPlant: PlantRecord | null;
  onSelectPlant: (plant: PlantRecord) => void;
  selectedDistrict: District;
  onSelectDistrict: (district: District) => void;
}

export const PahangNetworkSchematic: React.FC<PahangNetworkSchematicProps> = ({
  plants,
  selectedPlant,
  onSelectPlant,
  selectedDistrict,
  onSelectDistrict,
}) => {
  const [hoveredPlant, setHoveredPlant] = useState<PlantRecord | null>(null);
  const [hoveredDistrict, setHoveredDistrict] = useState<DistrictGeom | null>(null);
  const [riskFilter, setRiskFilter] = useState<'ALL' | 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOWER'>('ALL');
  const [viewMode, setViewMode] = useState<'GEOGRAPHIC' | 'TIER_FLOW'>('GEOGRAPHIC');
  const [showFlowLines, setShowFlowLines] = useState<boolean>(true);
  const [showTopLossDrawer, setShowTopLossDrawer] = useState<boolean>(false);
  const [hasInteracted, setHasInteracted] = useState<boolean>(false);

  // Camera Transformation: Zoom (scale) and Pan (translate)
  const [zoom, setZoom] = useState<number>(1.0);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Drag & Pointer tracking
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const dragStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const panStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const dragMovedRef = useRef<boolean>(false);
  const dragDistAccumRef = useRef<number>(0);

  // Touch pinch tracking
  const touchDistanceRef = useRef<number | null>(null);
  const touchCenterRef = useRef<{ x: number; y: number } | null>(null);

  // Camera animation RAF ref
  const animFrameRef = useRef<number | null>(null);
  const svgContainerRef = useRef<HTMLDivElement>(null);

  // Mark user interaction to fade the guidance pill
  const triggerUserInteraction = useCallback(() => {
    if (!hasInteracted) {
      setHasInteracted(true);
    }
  }, [hasInteracted]);

  // Cancel any ongoing smooth camera animation
  const cancelCameraAnimation = useCallback(() => {
    if (animFrameRef.current !== null) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
  }, []);

  // Smooth camera transition using cubic ease-out
  const animateCameraTo = useCallback((targetX: number, targetY: number, targetZoom: number, duration = 650) => {
    cancelCameraAnimation();
    triggerUserInteraction();

    const startZoom = zoom;
    const startPanX = pan.x;
    const startPanY = pan.y;

    // Target pan centers the specified SVG coordinate (targetX, targetY) at the viewport center (500, 340)
    const finalPanX = 500 - targetX;
    const finalPanY = 340 - targetY;
    const finalZoom = Math.min(4.5, Math.max(0.75, targetZoom));

    const startTime = performance.now();

    const frame = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      // Cubic ease out
      const ease = 1 - Math.pow(1 - progress, 3);

      const nextZoom = startZoom + (finalZoom - startZoom) * ease;
      const nextPanX = startPanX + (finalPanX - startPanX) * ease;
      const nextPanY = startPanY + (finalPanY - startPanY) * ease;

      setZoom(Number(nextZoom.toFixed(3)));
      setPan({ x: Number(nextPanX.toFixed(2)), y: Number(nextPanY.toFixed(2)) });

      if (progress < 1) {
        animFrameRef.current = requestAnimationFrame(frame);
      } else {
        animFrameRef.current = null;
      }
    };

    animFrameRef.current = requestAnimationFrame(frame);
  }, [zoom, pan, cancelCameraAnimation, triggerUserInteraction]);

  // Auto-fit default Pahang viewport
  const handleResetView = useCallback(() => {
    cancelCameraAnimation();
    triggerUserInteraction();
    onSelectDistrict('All Districts');
    animateCameraTo(500, 340, 1.0, 600);
  }, [animateCameraTo, cancelCameraAnimation, onSelectDistrict, triggerUserInteraction]);

  // Navigate directly to a specific district (Camera Pan + Zoom + Highlight)
  const handleNavigateToDistrict = useCallback((districtName: District) => {
    triggerUserInteraction();
    const geom = PAHANG_DISTRICT_GEOMETRIES[districtName];
    if (geom) {
      onSelectDistrict(districtName);
      // Find highest risk plant in this district to highlight
      const districtPlants = plants.filter(p => p.district.toLowerCase() === districtName.toLowerCase());
      if (districtPlants.length > 0) {
        const topPlant = [...districtPlants].sort((a, b) => b.predictedNrwPct - a.predictedNrwPct)[0];
        onSelectPlant(topPlant);
      }
      animateCameraTo(geom.centroid.x, geom.centroid.y, 2.2, 700);
    } else {
      handleResetView();
    }
  }, [plants, onSelectDistrict, onSelectPlant, animateCameraTo, handleResetView, triggerUserInteraction]);

  // Handle external district changes (e.g. from header dropdown)
  useEffect(() => {
    if (selectedDistrict === 'All Districts') {
      // Default statewide framing
      animateCameraTo(500, 340, 1.0, 550);
    } else {
      const geom = PAHANG_DISTRICT_GEOMETRIES[selectedDistrict];
      if (geom) {
        animateCameraTo(geom.centroid.x, geom.centroid.y, 2.2, 600);
      }
    }
  }, [selectedDistrict]);

  // Cleanup animation frame on unmount
  useEffect(() => {
    return () => {
      cancelCameraAnimation();
    };
  }, [cancelCameraAnimation]);

  // Zoom in / Zoom out helpers
  const handleZoomIn = () => {
    cancelCameraAnimation();
    triggerUserInteraction();
    setZoom((prev) => Math.min(4.5, Number((prev * 1.25).toFixed(2))));
  };

  const handleZoomOut = () => {
    cancelCameraAnimation();
    triggerUserInteraction();
    setZoom((prev) => Math.max(0.75, Number((prev / 1.25).toFixed(2))));
  };

  // Wheel zoom centered around cursor or view
  const handleWheel = useCallback((e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    cancelCameraAnimation();
    triggerUserInteraction();

    const zoomFactor = e.deltaY < 0 ? 1.15 : 0.87;
    setZoom((prevZoom) => {
      const newZoom = Math.min(4.5, Math.max(0.75, prevZoom * zoomFactor));
      return Number(newZoom.toFixed(2));
    });
  }, [cancelCameraAnimation, triggerUserInteraction]);

  // Mouse Pan Handlers
  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.button !== 0) return; // Left mouse click only
    cancelCameraAnimation();
    triggerUserInteraction();
    setIsDragging(true);
    dragMovedRef.current = false;
    dragDistAccumRef.current = 0;
    dragStartRef.current = { x: e.clientX, y: e.clientY };
    panStartRef.current = { ...pan };
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    dragDistAccumRef.current += Math.hypot(dx, dy);

    if (Math.hypot(dx, dy) > 4 || dragDistAccumRef.current > 6) {
      dragMovedRef.current = true;
    }

    const container = svgContainerRef.current;
    if (container) {
      const rect = container.getBoundingClientRect();
      const svgDx = (dx / rect.width) * (1000 / zoom);
      const svgDy = (dy / rect.height) * (680 / zoom);

      // Clamped panning so Pahang remains within reasonable view
      const maxPanX = 500 * zoom;
      const maxPanY = 340 * zoom;

      setPan({
        x: Math.max(-maxPanX, Math.min(maxPanX, panStartRef.current.x + svgDx)),
        y: Math.max(-maxPanY, Math.min(maxPanY, panStartRef.current.y + svgDy)),
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Touch Handlers for Mobile / Tablet Pan & Pinch
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    cancelCameraAnimation();
    triggerUserInteraction();

    if (e.touches.length === 1) {
      // Single finger pan
      setIsDragging(true);
      dragMovedRef.current = false;
      dragDistAccumRef.current = 0;
      dragStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      panStartRef.current = { ...pan };
      touchDistanceRef.current = null;
    } else if (e.touches.length === 2) {
      // Two finger pinch zoom
      setIsDragging(false);
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      touchDistanceRef.current = dist;
      touchCenterRef.current = {
        x: (e.touches[0].clientX + e.touches[1].clientX) / 2,
        y: (e.touches[0].clientY + e.touches[1].clientY) / 2,
      };
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 1 && isDragging) {
      // 1-finger pan
      const dx = e.touches[0].clientX - dragStartRef.current.x;
      const dy = e.touches[0].clientY - dragStartRef.current.y;
      dragDistAccumRef.current += Math.hypot(dx, dy);
      if (dragDistAccumRef.current > 6) {
        dragMovedRef.current = true;
      }

      const container = svgContainerRef.current;
      if (container) {
        const rect = container.getBoundingClientRect();
        const svgDx = (dx / rect.width) * (1000 / zoom);
        const svgDy = (dy / rect.height) * (680 / zoom);

        const maxPanX = 500 * zoom;
        const maxPanY = 340 * zoom;

        setPan({
          x: Math.max(-maxPanX, Math.min(maxPanX, panStartRef.current.x + svgDx)),
          y: Math.max(-maxPanY, Math.min(maxPanY, panStartRef.current.y + svgDy)),
        });
      }
    } else if (e.touches.length === 2 && touchDistanceRef.current !== null) {
      // 2-finger pinch
      const currentDist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      const factor = currentDist / touchDistanceRef.current;
      touchDistanceRef.current = currentDist;

      setZoom((prev) => {
        const next = Math.min(4.5, Math.max(0.75, prev * factor));
        return Number(next.toFixed(2));
      });
    }
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
    touchDistanceRef.current = null;
    touchCenterRef.current = null;
  };

  // Filtered plants for display
  const displayedPlants = useMemo(() => {
    return plants.filter((p) => {
      const matchDistrict = selectedDistrict === 'All Districts' || p.district.toLowerCase() === selectedDistrict.toLowerCase();
      const matchRisk = riskFilter === 'ALL' || p.predictedRiskBand.toUpperCase() === riskFilter;
      return matchDistrict && matchRisk;
    });
  }, [plants, selectedDistrict, riskFilter]);

  // Transmission Backbone Topology Links between districts
  const TOPOLOGY_LINKS = useMemo(() => [
    { from: 'Cameron Highlands', to: 'Lipis', flow: 140 },
    { from: 'Lipis', to: 'Raub', flow: 210 },
    { from: 'Lipis', to: 'Jerantut', flow: 320 },
    { from: 'Raub', to: 'Bentong', flow: 190 },
    { from: 'Bentong', to: 'Temerloh', flow: 420 },
    { from: 'Jerantut', to: 'Temerloh', flow: 380 },
    { from: 'Jerantut', to: 'Maran', flow: 290 },
    { from: 'Temerloh', to: 'Maran', flow: 450 },
    { from: 'Temerloh', to: 'Bera', flow: 340 },
    { from: 'Maran', to: 'Bera', flow: 280 },
    { from: 'Maran', to: 'Kuantan', flow: 780 },
    { from: 'Maran', to: 'Pekan', flow: 360 },
    { from: 'Kuantan', to: 'Pekan', flow: 520 },
    { from: 'Pekan', to: 'Rompin', flow: 240 },
    { from: 'Bera', to: 'Rompin', flow: 180 },
  ], []);

  // Compute SVG viewBox based on zoom and pan
  const viewBoxString = useMemo(() => {
    const w = 1000 / zoom;
    const h = 680 / zoom;
    const cx = 500 - pan.x;
    const cy = 340 - pan.y;
    const minX = cx - w / 2;
    const minY = cy - h / 2;
    return `${minX} ${minY} ${w} ${h}`;
  }, [zoom, pan]);

  // Dynamic Scale calculation: 1000px width represents ~350 km across Pahang
  const dynamicScaleKm = useMemo(() => {
    if (zoom >= 3.0) return 5;
    if (zoom >= 2.0) return 10;
    if (zoom >= 1.4) return 25;
    if (zoom >= 0.9) return 50;
    return 100;
  }, [zoom]);

  // Scale bar width in SVG units
  const scaleBarWidthPx = useMemo(() => {
    // 350 km across 1000px -> ~2.85 px/km
    return Math.max(30, Math.round(dynamicScaleKm * 2.85));
  }, [dynamicScaleKm]);

  // Node visual styling helper
  const getNodeVisuals = (plant: PlantRecord) => {
    const isCritical = plant.predictedRiskBand === 'Critical';
    const isHigh = plant.predictedRiskBand === 'High';
    const isMedium = plant.predictedRiskBand === 'Medium';

    if (isCritical) {
      return {
        fill: '#ef4444',
        stroke: '#f87171',
        glow: 'rgba(239, 68, 68, 0.5)',
        badge: 'text-red-400 bg-red-950/80 border-red-500/50',
        status: 'CRITICAL LEAK / INCIDENT'
      };
    }
    if (isHigh) {
      return {
        fill: '#f59e0b',
        stroke: '#fbbf24',
        glow: 'rgba(245, 158, 11, 0.4)',
        badge: 'text-amber-400 bg-amber-950/80 border-amber-500/50',
        status: 'HIGH LOSS WARNING'
      };
    }
    if (isMedium) {
      return {
        fill: '#0284c7',
        stroke: '#38bdf8',
        glow: 'rgba(2, 132, 199, 0.3)',
        badge: 'text-sky-300 bg-sky-950/80 border-sky-500/40',
        status: 'ELEVATED FLOW'
      };
    }
    return {
      fill: '#06b6d4',
      stroke: '#22d3ee',
      glow: 'rgba(6, 182, 212, 0.25)',
      badge: 'text-cyan-300 bg-cyan-950/80 border-cyan-500/40',
      status: 'NORMAL NOMINAL'
    };
  };

  // Active highlighted plant
  const activePlant = hoveredPlant || selectedPlant;

  // Choropleth color based on district NRW rate
  const getDistrictChoroplethFill = (geom: DistrictGeom, isSelected: boolean, isHovered: boolean) => {
    if (geom.lossSeverity === 'Severe') {
      return isSelected 
        ? 'rgba(239, 68, 68, 0.38)' 
        : isHovered 
        ? 'rgba(239, 68, 68, 0.28)' 
        : 'rgba(239, 68, 68, 0.16)';
    }
    if (geom.lossSeverity === 'Elevated') {
      return isSelected 
        ? 'rgba(245, 158, 11, 0.35)' 
        : isHovered 
        ? 'rgba(245, 158, 11, 0.24)' 
        : 'rgba(245, 158, 11, 0.13)';
    }
    return isSelected 
      ? 'rgba(6, 182, 212, 0.32)' 
      : isHovered 
      ? 'rgba(6, 182, 212, 0.22)' 
      : 'rgba(6, 182, 212, 0.10)';
  };

  // Distinct plants mapped into 3-Tier coordinates if in TIER_FLOW view
  const tierFlowPlants = useMemo(() => {
    const sorted = [...displayedPlants].sort((a, b) => b.productionM3 - a.productionM3);
    const total = sorted.length;
    return sorted.map((p, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const rowHeight = 620 / (Math.ceil(total / 2) + 1);
      const tierX = 140 + col * 120;
      const tierY = 50 + row * rowHeight;
      return {
        plant: p,
        x: tierX,
        y: Math.min(650, tierY),
      };
    });
  }, [displayedPlants]);

  return (
    <div className="relative w-full h-full flex flex-col font-sans select-none overflow-hidden rounded-xl border border-slate-800/90 bg-[#070b13] shadow-2xl">
      {/* Precision SCADA Control & View Header Bar */}
      <div className="px-3.5 py-2.5 border-b border-slate-800/80 bg-[#070b13] flex flex-wrap items-center justify-between gap-2 z-20 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#0d1522] border border-[#20B8B0]/30 text-[#38D9D0] text-[12px] font-bold">
            <Radio className="w-4 h-4 text-[#20B8B0] animate-pulse shrink-0" />
            <span className="truncate tracking-wider font-sans">PAHANG GIS WATER LOSS INTELLIGENCE</span>
          </div>

          {/* Active District Status Pill */}
          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#0b121e] border border-slate-800 text-[11px] text-slate-300">
            <MapPin className="w-3.5 h-3.5 text-[#20B8B0]" />
            <span className="text-white font-bold">{selectedDistrict}</span>
          </div>
        </div>

        {/* View Controls, Filters & Top Loss Drawer Toggle */}
        <div className="flex items-center gap-1.5 text-[11.5px]">
          {/* Top Loss Areas Navigation Button */}
          <button
            onClick={() => setShowTopLossDrawer(!showTopLossDrawer)}
            className={`px-3 py-1.5 rounded-lg border font-bold cursor-pointer transition-all flex items-center gap-1.5 shadow-xs ${
              showTopLossDrawer
                ? 'bg-rose-950/80 border-rose-500/50 text-rose-300'
                : 'bg-[#0e1624] border-slate-800 text-slate-300 hover:text-white hover:border-[#20B8B0]/40'
            }`}
            title="Open Top Water-Loss Areas Navigation Panel"
          >
            <ShieldAlert className="w-4 h-4 text-rose-400" />
            <span>TOP LOSS AREAS</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded bg-rose-500/20 text-rose-300 font-mono">11</span>
          </button>

          {/* View Mode Switcher */}
          <div className="flex items-center bg-[#0c121e] p-1 rounded-lg border border-slate-800">
            <button
              onClick={() => setViewMode('GEOGRAPHIC')}
              className={`px-2.5 py-1 rounded font-bold cursor-pointer transition-colors ${
                viewMode === 'GEOGRAPHIC'
                  ? 'bg-[#087F8C]/30 text-[#38D9D0] border border-[#20B8B0]/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              GIS MAP
            </button>
            <button
              onClick={() => setViewMode('TIER_FLOW')}
              className={`px-2.5 py-1 rounded font-bold cursor-pointer transition-colors ${
                viewMode === 'TIER_FLOW'
                  ? 'bg-[#087F8C]/30 text-[#38D9D0] border border-[#20B8B0]/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              3-TIER FLOW
            </button>
          </div>

          {/* Pipeline Flow Animation Toggle */}
          <button
            onClick={() => setShowFlowLines(!showFlowLines)}
            className={`hidden md:flex px-2.5 py-1.5 rounded-lg border font-bold cursor-pointer transition-colors items-center gap-1.5 ${
              showFlowLines
                ? 'bg-[#101b2d] border-[#20B8B0]/40 text-[#38D9D0]'
                : 'bg-[#0c121e] border-slate-800 text-slate-500'
            }`}
            title="Toggle animated pipeline water flow"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>FLOW {showFlowLines ? 'ON' : 'OFF'}</span>
          </button>

          {/* Risk Level Filter Chips */}
          <div className="hidden xl:flex items-center gap-1 bg-[#0c121e] p-1 rounded-lg border border-slate-800">
            {(['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOWER'] as const).map((band) => (
              <button
                key={band}
                onClick={() => setRiskFilter(band)}
                className={`px-2 py-0.5 rounded font-bold cursor-pointer text-[10.5px] ${
                  riskFilter === band
                    ? band === 'CRITICAL'
                      ? 'bg-rose-950 text-rose-300 border border-rose-500/50'
                      : band === 'HIGH'
                      ? 'bg-amber-950 text-amber-300 border border-amber-500/50'
                      : band === 'MEDIUM'
                      ? 'bg-sky-950 text-sky-300 border border-sky-500/50'
                      : 'bg-[#087F8C]/30 text-[#38D9D0] border border-[#20B8B0]/50'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {band === 'CRITICAL' ? 'LEAKS' : band}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Interactive View Area */}
      {viewMode === 'TIER_FLOW' ? (
        <div className="relative w-full flex-1 min-h-[440px] lg:min-h-0 bg-[#070b12] overflow-hidden flex flex-col">
          <TierFlowDiagram
            plants={plants}
            selectedPlant={selectedPlant}
            onSelectPlant={onSelectPlant}
            selectedDistrict={selectedDistrict}
            onSelectDistrict={onSelectDistrict}
            riskFilter={riskFilter}
          />
        </div>
      ) : (
        <div 
          ref={svgContainerRef}
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        style={{ touchAction: 'none' }}
        className={`relative w-full flex-1 min-h-[440px] lg:min-h-0 bg-[#070b12] overflow-hidden ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        {/* Layer 0 & 1: Parallax Atmospheric SCADA Coordinate Grid */}
        <div 
          className="absolute inset-0 opacity-15 pointer-events-none transition-transform duration-75"
          style={{
            backgroundImage: `radial-gradient(circle at 50% 50%, rgba(6, 182, 212, 0.15), transparent 75%),
                              linear-gradient(to right, rgba(14, 165, 233, 0.25) 1px, transparent 1px),
                              linear-gradient(to bottom, rgba(14, 165, 233, 0.25) 1px, transparent 1px)`,
            backgroundSize: `100% 100%, ${30 * zoom}px ${30 * zoom}px, ${30 * zoom}px ${30 * zoom}px`,
            transform: `translate3d(${pan.x * 0.2}px, ${pan.y * 0.2}px, 0)`,
          }}
        />

        {/* Floating Top-Right GIS Map Controls Card (+, -, Reset View) */}
        <div className="absolute top-3 right-3 z-30 flex flex-col items-center gap-1.5 bg-[#080d16]/90 border border-[#1a2638] p-1.5 rounded-xl backdrop-blur-md shadow-2xl">
          <button
            onClick={handleZoomIn}
            className="p-2 rounded-lg bg-[#0c121e] hover:bg-cyan-950/80 text-cyan-300 hover:text-cyan-200 border border-[#1a2638] hover:border-cyan-500/50 transition-all cursor-pointer shadow-sm active:scale-95"
            title="Zoom In (+)"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={handleZoomOut}
            className="p-2 rounded-lg bg-[#0c121e] hover:bg-cyan-950/80 text-cyan-300 hover:text-cyan-200 border border-[#1a2638] hover:border-cyan-500/50 transition-all cursor-pointer shadow-sm active:scale-95"
            title="Zoom Out (−)"
          >
            <ZoomOut className="w-4 h-4" />
          </button>

          <div className="w-full h-px bg-[#162030] my-0.5" />

          {/* Floating RESET VIEW Button */}
          <button
            onClick={handleResetView}
            className="px-2.5 py-1.5 rounded-lg bg-[#0c121e] hover:bg-cyan-950/80 text-slate-300 hover:text-cyan-200 border border-[#1a2638] hover:border-cyan-500/50 text-[10px] font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-sm active:scale-95 whitespace-nowrap"
            title="Reset to Statewide Pahang Framing"
          >
            <Crosshair className="w-3.5 h-3.5 text-cyan-400" />
            <span>RESET VIEW</span>
          </button>

          <div className="px-1.5 py-0.5 text-[9px] font-bold text-cyan-400/80 font-mono">
            {Math.round(zoom * 100)}%
          </div>
        </div>

        {/* First-Time User Interaction Hint Pill */}
        {!hasInteracted && (
          <div className="absolute top-3 left-1/2 -translate-x-1/2 z-30 pointer-events-none bg-[#09101d]/90 border border-cyan-500/40 text-cyan-300 px-3.5 py-1.5 rounded-full text-xs font-mono backdrop-blur-md shadow-lg flex items-center gap-2 animate-bounce">
            <Navigation className="w-3.5 h-3.5 text-cyan-400 rotate-45" />
            <span>Drag to explore • Scroll or pinch to zoom • Click district to inspect</span>
          </div>
        )}

        {/* Top Loss Areas Navigation Overlay Drawer */}
        {showTopLossDrawer && (
          <div className="absolute top-3 left-3 z-30 max-w-xs w-full bg-[#080d16]/95 border border-red-500/40 rounded-xl p-3 backdrop-blur-md shadow-2xl text-slate-100 font-mono text-xs space-y-2 animate-in fade-in slide-in-from-left-2 duration-200">
            <div className="flex items-center justify-between pb-2 border-b border-[#162030]">
              <div className="flex items-center gap-1.5 text-red-400 font-bold uppercase text-[11px]">
                <ShieldAlert className="w-4 h-4" />
                <span>TOP LOSS AREAS (RANKED)</span>
              </div>
              <button
                onClick={() => setShowTopLossDrawer(false)}
                className="text-slate-400 hover:text-white text-xs px-1.5 py-0.5 rounded hover:bg-[#162030] cursor-pointer"
              >
                ✕
              </button>
            </div>
            <p className="text-[10px] text-slate-400">
              Click any district to smoothly navigate, zoom in, and highlight water loss telemetry.
            </p>

            <div className="space-y-1 max-h-[300px] overflow-y-auto custom-scrollbar pr-1">
              {TOP_LOSS_AREAS.map((item) => {
                const isSelected = selectedDistrict.toLowerCase() === item.name.toLowerCase();
                return (
                  <button
                    key={item.name}
                    onClick={() => {
                      handleNavigateToDistrict(item.name);
                    }}
                    className={`w-full p-2 rounded-lg border text-left transition-all cursor-pointer flex items-center justify-between gap-2 ${
                      isSelected
                        ? 'bg-red-950/80 border-cyan-400 shadow-sm'
                        : 'bg-[#070b13] border-[#162030] hover:border-slate-600 hover:bg-[#0f1828]'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-[10px] font-bold text-slate-400 font-mono w-4 shrink-0">
                        {item.rank}
                      </span>
                      <div className="truncate font-bold text-white text-xs">
                        {item.name}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs font-black text-red-400 font-mono">
                        {item.nrwPct.toFixed(1)}%
                      </span>
                      <span className={`text-[8px] px-1.5 py-0.5 rounded border uppercase font-bold ${item.badge}`}>
                        {item.status.split(' ')[0]}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* SVG Network Schematic with Dynamic ViewBox & GPU Acceleration */}
        <svg 
          className="w-full h-full" 
          viewBox={viewBoxString} 
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            {/* Gradients */}
            <linearGradient id="flow-cyan-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0369a1" stopOpacity="0.8" />
              <stop offset="50%" stopColor="#06b6d4" stopOpacity="1" />
              <stop offset="100%" stopColor="#0284c7" stopOpacity="0.8" />
            </linearGradient>

            <linearGradient id="flow-leak-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ef4444" stopOpacity="0.9" />
              <stop offset="50%" stopColor="#f87171" stopOpacity="1" />
              <stop offset="100%" stopColor="#b91c1c" stopOpacity="0.8" />
            </linearGradient>

            {/* Glow Filters */}
            <filter id="leak-glow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            <filter id="district-selected-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="2.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* ========================================================
              VIEW MODE 1: GEOGRAPHIC TOPOLOGY & CHOROPLETH MAP
              ======================================================== */}
          {viewMode === 'GEOGRAPHIC' && (
            <>
              {/* Layer 1: Natural River Systems & Water Basins (Sungai Pahang) */}
              <g className="river-basins opacity-30 pointer-events-none">
                {PAHANG_RIVER_SYSTEM.map((riverPath, idx) => (
                  <path
                    key={`river-${idx}`}
                    d={riverPath}
                    fill="none"
                    stroke="#0284c7"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                ))}
                {/* Animated river currents */}
                {PAHANG_RIVER_SYSTEM.map((riverPath, idx) => (
                  <path
                    key={`river-anim-${idx}`}
                    d={riverPath}
                    fill="none"
                    stroke="#38bdf8"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    className="animate-flow"
                  />
                ))}
              </g>

              {/* Layer 2: 11 Contiguous District Choropleth Polygons */}
              <g className="district-choropleths">
                {Object.entries(PAHANG_DISTRICT_GEOMETRIES).map(([dName, geom]) => {
                  const isSelected = selectedDistrict !== 'All Districts' && selectedDistrict.toLowerCase() === dName.toLowerCase();
                  const isStatewide = selectedDistrict === 'All Districts';
                  const isHovered = hoveredDistrict?.name === dName;
                  const isDimmed = !isStatewide && !isSelected;

                  const fill = getDistrictChoroplethFill(geom, isSelected, isHovered);

                  return (
                    <g
                      key={dName}
                      className="transition-opacity duration-300 cursor-pointer"
                      opacity={isDimmed ? 0.35 : 1}
                      onClick={() => {
                        if (dragMovedRef.current) return;
                        if (isSelected) {
                          handleResetView();
                        } else {
                          handleNavigateToDistrict(dName as District);
                        }
                      }}
                      onMouseEnter={() => setHoveredDistrict(geom)}
                      onMouseLeave={() => setHoveredDistrict(null)}
                    >
                      {/* District Polygon Boundary */}
                      <path
                        d={geom.path}
                        fill={fill}
                        stroke={
                          isSelected 
                            ? '#38bdf8' 
                            : isHovered 
                            ? '#06b6d4' 
                            : geom.lossSeverity === 'Severe' 
                            ? '#ef4444' 
                            : geom.lossSeverity === 'Elevated' 
                            ? '#f59e0b' 
                            : '#0e7490'
                        }
                        strokeWidth={isSelected ? 2.5 : isHovered ? 2.0 : 1.2}
                        strokeOpacity={isSelected ? 1.0 : isHovered ? 0.9 : 0.65}
                        strokeDasharray={isSelected ? undefined : '4 2'}
                        filter={isSelected ? 'url(#district-selected-glow)' : undefined}
                      />

                      {/* Centroid Tag / District Code */}
                      <g transform={`translate(${geom.centroid.x}, ${geom.centroid.y})`}>
                        {/* Illuminated Centroid Marker */}
                        <circle
                          r={isSelected ? 6 : 4.5}
                          fill={geom.lossSeverity === 'Severe' ? '#ef4444' : geom.lossSeverity === 'Elevated' ? '#f59e0b' : '#06b6d4'}
                          stroke="#070b13"
                          strokeWidth="1.5"
                        />
                        {/* Code Tag Label */}
                        <rect
                          x="-28"
                          y="-20"
                          width="56"
                          height="13"
                          rx="3"
                          fill={isSelected ? '#0c2847' : '#080e18'}
                          stroke={isSelected ? '#38bdf8' : '#1e293b'}
                          strokeWidth="0.8"
                        />
                        <text
                          y="-11"
                          textAnchor="middle"
                          fill={isSelected ? '#38bdf8' : '#94a3b8'}
                          fontSize="7.5"
                          fontFamily="monospace"
                          fontWeight="bold"
                          letterSpacing="0.5"
                        >
                          {geom.name.toUpperCase()}
                        </text>
                        {/* NRW Rate Pill */}
                        <text
                          y="15"
                          textAnchor="middle"
                          fill={geom.lossSeverity === 'Severe' ? '#f87171' : geom.lossSeverity === 'Elevated' ? '#fcd34d' : '#67e8f9'}
                          fontSize="8.5"
                          fontFamily="monospace"
                          fontWeight="bold"
                        >
                          {geom.nrwPct.toFixed(1)}%
                        </text>
                      </g>
                    </g>
                  );
                })}
              </g>

              {/* Layer 3: Inter-District Transmission Backbone Flow Lines */}
              {showFlowLines && (
                <g className="backbone-links pointer-events-none">
                  {TOPOLOGY_LINKS.map((link, idx) => {
                    const hubA = PAHANG_DISTRICT_GEOMETRIES[link.from]?.centroid;
                    const hubB = PAHANG_DISTRICT_GEOMETRIES[link.to]?.centroid;
                    if (!hubA || !hubB) return null;
                    const isFocused = (selectedDistrict === 'All Districts') ||
                      (selectedDistrict.toLowerCase() === link.from.toLowerCase() || selectedDistrict.toLowerCase() === link.to.toLowerCase());

                    return (
                      <g key={`link-${idx}`}>
                        <line
                          x1={hubA.x}
                          y1={hubA.y}
                          x2={hubB.x}
                          y2={hubB.y}
                          stroke={isFocused ? '#0369a1' : '#111827'}
                          strokeWidth={isFocused ? 2.2 : 1.0}
                          strokeOpacity={isFocused ? 0.7 : 0.3}
                        />
                        {/* Animated Water Flow Dashes */}
                        <line
                          x1={hubA.x}
                          y1={hubA.y}
                          x2={hubB.x}
                          y2={hubB.y}
                          stroke={isFocused ? '#38bdf8' : '#1e293b'}
                          strokeWidth={isFocused ? 1.6 : 0.8}
                          className={isFocused ? 'animate-flow' : ''}
                        />
                      </g>
                    );
                  })}
                </g>
              )}

              {/* Layer 4: Plant to District Spokes */}
              <g className="plant-spokes pointer-events-none">
                {displayedPlants.map((plant) => {
                  const hub = PAHANG_DISTRICT_GEOMETRIES[plant.district]?.centroid || { x: plant.coordX * 10, y: plant.coordY * 6.8 };
                  const isSelected = selectedPlant?.recordId === plant.recordId;
                  const isCritical = plant.predictedRiskBand === 'Critical';

                  return (
                    <line
                      key={`spoke-${plant.recordId}`}
                      x1={plant.coordX * 10}
                      y1={plant.coordY * 6.8}
                      x2={hub.x}
                      y2={hub.y}
                      stroke={isCritical ? '#ef4444' : isSelected ? '#38bdf8' : '#1e293b'}
                      strokeWidth={isCritical ? 1.5 : isSelected ? 1.2 : 0.7}
                      strokeDasharray={isCritical ? '3 2' : '2 2'}
                      strokeOpacity={isCritical ? 0.9 : isSelected ? 0.8 : 0.35}
                      className={isCritical ? 'animate-flow-fast' : ''}
                    />
                  );
                })}
              </g>

              {/* Layer 5: Plant Nodes & Critical Leak Targets */}
              <g className="plant-nodes">
                {displayedPlants.map((plant) => {
                  const visual = getNodeVisuals(plant);
                  const isSelected = selectedPlant?.recordId === plant.recordId;
                  const isHovered = hoveredPlant?.recordId === plant.recordId;
                  const isCritical = plant.predictedRiskBand === 'Critical';
                  const isHigh = plant.predictedRiskBand === 'High';
                  const nodeSize = plant.productionM3 > 2000000 ? 8.5 : plant.productionM3 > 500000 ? 6.5 : 5.0;

                  const px = plant.coordX * 10;
                  const py = plant.coordY * 6.8;

                  return (
                    <g
                      key={`node-${plant.recordId}`}
                      className="cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (dragMovedRef.current) return;
                        onSelectPlant(plant);
                      }}
                      onMouseEnter={() => setHoveredPlant(plant)}
                      onMouseLeave={() => setHoveredPlant(null)}
                    >
                      {/* Critical Leak Radar Ping Animation */}
                      {isCritical && (
                        <g className="pointer-events-none">
                          <circle
                            cx={px}
                            cy={py}
                            r={nodeSize + 8}
                            fill="none"
                            stroke="#ef4444"
                            strokeWidth="1.5"
                            strokeDasharray="3 3"
                            className="animate-[spin_4s_linear_infinite]"
                          />
                          <circle
                            cx={px}
                            cy={py}
                            r={nodeSize + 14}
                            fill="none"
                            stroke="#ef4444"
                            strokeWidth="1"
                            opacity="0.5"
                            className="animate-leak-pulse"
                          />
                          <line x1={px - nodeSize - 6} y1={py} x2={px - nodeSize - 2} y2={py} stroke="#ef4444" strokeWidth="1.5" />
                          <line x1={px + nodeSize + 2} y1={py} x2={px + nodeSize + 6} y2={py} stroke="#ef4444" strokeWidth="1.5" />
                          <line x1={px} y1={py - nodeSize - 6} x2={px} y2={py - nodeSize - 2} stroke="#ef4444" strokeWidth="1.5" />
                          <line x1={px} y1={py + nodeSize + 2} x2={px} y2={py + nodeSize + 6} stroke="#ef4444" strokeWidth="1.5" />
                        </g>
                      )}

                      {/* Selected / Hover Ring */}
                      {(isSelected || isHovered) && !isCritical && (
                        <circle
                          cx={px}
                          cy={py}
                          r={nodeSize + 5}
                          fill="none"
                          stroke={isSelected ? '#38bdf8' : '#94a3b8'}
                          strokeWidth="1.5"
                          strokeDasharray="2 2"
                        />
                      )}

                      {/* Core Node Circle */}
                      <circle
                        cx={px}
                        cy={py}
                        r={nodeSize}
                        fill={visual.fill}
                        stroke="#070b13"
                        strokeWidth="1.8"
                        filter={isCritical ? 'url(#leak-glow)' : undefined}
                      />

                      {/* Critical Incident Badge */}
                      {isCritical && (
                        <g className="pointer-events-none">
                          <rect
                            x={px - 26}
                            y={py - nodeSize - 14}
                            width="52"
                            height="10"
                            rx="2"
                            fill="#ef4444"
                          />
                          <text
                            x={px}
                            y={py - nodeSize - 6}
                            textAnchor="middle"
                            fill="#ffffff"
                            fontSize="7"
                            fontFamily="monospace"
                            fontWeight="bold"
                          >
                            LEAK RISK
                          </text>
                        </g>
                      )}

                      {/* Plant Name Tag */}
                      <text
                        x={px}
                        y={py + nodeSize + 10}
                        textAnchor="middle"
                        fill={isSelected ? '#38bdf8' : isCritical ? '#f87171' : isHigh ? '#fcd34d' : '#cbd5e1'}
                        fontSize="8"
                        fontFamily="monospace"
                        fontWeight={isSelected || isCritical ? 'bold' : 'normal'}
                        className="pointer-events-none drop-shadow"
                      >
                        {plant.plantName}
                      </text>
                    </g>
                  );
                })}
              </g>
            </>
          )}
        </svg>

        {/* Bottom Left: Dynamic GIS Map Scale & Coordinates Indicator */}
        <div className="absolute bottom-3 left-3 z-30 pointer-events-none bg-[#080d16]/90 border border-[#162030] rounded-lg px-2.5 py-1.5 text-[9.5px] font-mono text-slate-400 backdrop-blur-md shadow-lg space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-cyan-400 font-bold">GIS SCALE:</span>
            <div className="flex flex-col items-center">
              <div 
                className="h-1 border-b-2 border-l-2 border-r-2 border-cyan-400"
                style={{ width: `${scaleBarWidthPx}px` }}
              />
              <span className="text-[8.5px] text-slate-300 font-bold mt-0.5">{dynamicScaleKm} km</span>
            </div>
          </div>
          <div className="text-[8.5px] text-slate-500 flex items-center gap-1.5 border-t border-[#162030] pt-0.5">
            <span>PAHANG GIS • 3.8126° N, 102.3256° E</span>
          </div>
        </div>

        {/* Hovered District Quick Info Card (Bottom Center) */}
        {hoveredDistrict && !activePlant && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-30 pointer-events-none bg-[#080d16]/95 border border-cyan-500/40 rounded-xl px-3.5 py-2 backdrop-blur-md shadow-2xl text-slate-100 font-mono text-xs flex items-center gap-3 animate-in fade-in duration-150">
            <div className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${hoveredDistrict.lossSeverity === 'Severe' ? 'bg-red-500 animate-ping' : hoveredDistrict.lossSeverity === 'Elevated' ? 'bg-amber-400' : 'bg-cyan-400'}`} />
              <div>
                <div className="font-bold text-white text-xs">{hoveredDistrict.name} District</div>
                <div className="text-[9px] text-slate-400">Rank #{hoveredDistrict.rank} • {hoveredDistrict.mainRiver}</div>
              </div>
            </div>
            <div className="h-6 w-px bg-[#1e293b]" />
            <div>
              <span className="text-[9px] text-slate-400 block uppercase">NRW Rate</span>
              <span className={`font-black text-xs ${hoveredDistrict.lossSeverity === 'Severe' ? 'text-red-400' : hoveredDistrict.lossSeverity === 'Elevated' ? 'text-amber-300' : 'text-cyan-300'}`}>
                {hoveredDistrict.nrwPct.toFixed(1)}%
              </span>
            </div>
          </div>
        )}

        {/* Selected / Hovered Plant Telemetry Inspection Card (Bottom Right-Left) */}
        {activePlant && (
          <div className="absolute bottom-3 left-32 sm:left-40 z-30 max-w-xs w-full bg-[#080d16]/95 border border-cyan-500/40 rounded-xl p-2.5 backdrop-blur-md shadow-2xl text-slate-100 font-mono text-xs">
            <div className="flex items-start justify-between gap-1.5 pb-1.5 border-b border-[#162030] mb-1.5">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full shrink-0 ${activePlant.predictedRiskBand === 'Critical' ? 'bg-red-500 animate-ping' : 'bg-cyan-400'}`} />
                  <h4 className="font-bold text-xs text-white truncate">{activePlant.plantName}</h4>
                </div>
                <div className="text-[9px] text-slate-400 truncate">
                  {activePlant.district} • {activePlant.areaType}
                </div>
              </div>
              <span className={`text-[8px] font-bold uppercase px-1.5 py-0.5 rounded border shrink-0 ${getNodeVisuals(activePlant).badge}`}>
                {activePlant.predictedRiskBand === 'Critical' ? '🔴 LEAK' : `${activePlant.predictedRiskBand} RISK`}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-1 text-center mb-1.5">
              <div className="bg-[#05080f] p-1 rounded border border-[#141d2c]">
                <span className="text-[8px] text-slate-500 block">ACTUAL</span>
                <span className="font-bold text-slate-100 text-[10px]">{activePlant.actualNrwPct.toFixed(1)}%</span>
              </div>
              <div className="bg-[#05080f] p-1 rounded border border-[#141d2c]">
                <span className="text-[8px] text-cyan-400 block">AI MODEL</span>
                <span className="font-bold text-cyan-300 text-[10px]">{activePlant.predictedNrwPct.toFixed(1)}%</span>
              </div>
              <div className="bg-[#05080f] p-1 rounded border border-[#141d2c]">
                <span className="text-[8px] text-slate-500 block">MONTHLY</span>
                <span className="font-bold text-slate-100 text-[10px]">{(activePlant.productionM3 / 1000).toFixed(0)}k m³</span>
              </div>
            </div>

            <div className="flex items-center justify-between text-[9px] text-slate-400 pt-1 border-t border-[#162030]">
              <span>Loss: <b className="text-red-400">{(activePlant.physicalLossM3 / 1000).toFixed(0)}k m³</b></span>
              <span>Pipe: <b className="text-slate-200">{activePlant.pipeLengthKm} km</b></span>
            </div>
          </div>
        )}

        {/* Compact SCADA Choropleth Legend (Bottom Right) */}
        <div className="absolute bottom-3 right-3 z-20 bg-[#080d16]/95 border border-[#162030] rounded-xl p-2 text-[9px] font-mono text-slate-300 space-y-1 pointer-events-none backdrop-blur-md shadow-lg">
          <div className="text-[8px] text-slate-500 font-bold uppercase tracking-wider mb-0.5">CHOROPLETH SEVERITY</div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded bg-red-500/40 border border-red-500/80" />
            <span className="text-red-400 font-bold">SEVERE (&gt;42% NRW)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded bg-amber-500/40 border border-amber-500/80" />
            <span className="text-amber-300">ELEVATED (36%–42%)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded bg-cyan-500/40 border border-cyan-500/80" />
            <span className="text-cyan-300">CONTROLLED (&lt;36%)</span>
          </div>
        </div>
      </div>
      )}
    </div>
  );
};
