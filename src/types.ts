export type PageId = 'overview' | 'risks' | 'ai-insights' | 'simulate';

export type District = 
  | 'All Districts' 
  | 'Kuantan' 
  | 'Maran' 
  | 'Rompin' 
  | 'Pekan' 
  | 'Temerloh' 
  | 'Bera' 
  | 'Jerantut' 
  | 'Bentong' 
  | 'Cameron Highlands' 
  | 'Lipis' 
  | 'Raub';

export type NRWRiskBand = 'Critical' | 'High' | 'Medium' | 'Lower';

export interface PlantRecord {
  recordId: number;
  date: string;
  year: number;
  month: string;
  district: string;
  region: string;
  plantName: string;
  areaType: 'Bandar' | 'Pinggir Bandar' | 'Luar Bandar';
  capacityM3Day: number;
  plantAgeYears: number;
  populationServed: number;
  customerAccounts: number;
  productionM3: number;
  billedDomesticM3: number;
  billedCommercialM3: number;
  billedIndustrialM3: number;
  billedTotalM3: number;
  nrwM3: number;
  actualNrwPct: number;
  predictedNrwPct: number;
  predictionErrorPp: number;
  predictedRiskBand: NRWRiskBand;
  actualRiskBand: NRWRiskBand;
  physicalLossM3: number;
  commercialLossM3: number;
  pipeLengthKm: number;
  pipeBurstIncidents: number;
  avgPressureBar: number;
  avgMeterAgeYears: number;
  // Schematic coordinates for futuristic network graph (x: 0-100%, y: 0-100%)
  coordX: number;
  coordY: number;
}

export interface HighRiskPlantSummary {
  recordId: number;
  plantName: string;
  district: string;
  areaType: string;
  productionM3: number;
  actualNrwPct: number;
  predictedNrwPct: number;
  predictedRiskBand: NRWRiskBand;
  priorityLevel: 'CRITICAL' | 'HIGH PRIORITY' | 'MODERATE' | 'LOW';
  explanation: string;
}

export interface DistrictSummary {
  district: District | string;
  plantCount: number;
  totalProductionM3: number;
  totalBilledM3: number;
  totalNrwM3: number;
  avgNrwPct: number;
  predictedAvgNrwPct: number;
  criticalPlantsCount: number;
  highRiskPlantsCount: number;
  rankSeverity: number;
  lossSeverity: 'Severe' | 'Elevated' | 'Moderate' | 'Controlled';
}

export interface ModelValidationData {
  target: string;
  selectedModel: string;
  selectedAlpha: number;
  trainSplit: {
    years: number[];
    rows: number;
  };
  testSplit: {
    years: number[];
    rows: number;
  };
  metrics: {
    r2: number;
    maePercentagePoints: number;
  };
  baselines: {
    plantHistory: { r2: number; maePercentagePoints: number };
    districtHistory: { r2: number; maePercentagePoints: number };
    globalMean: { r2: number; maePercentagePoints: number };
  };
  topDriversPositive: { feature: string; coefficient: number; label: string }[];
  topDriversNegative: { feature: string; coefficient: number; label: string }[];
}

export interface SimulationPlantRow {
  plantName: string;
  district: string;
  areaType: string;
  productionM3: number;
  currentNrwPct: number;
  predictedNrwPct: number;
  reductionScenarioPp: 1 | 3 | 5 | 10;
  postActionNrwPct: number;
  waterSavedM3Month: number;
}

export interface SimulationDistrictRow {
  district: string;
  plantsCount: number;
  reductionScenarioPp: 1 | 3 | 5 | 10;
  estimatedWaterSavedM3Month: number;
  postActionAvgNrwPct: number;
}

export interface SimulationScenario {
  id: string;
  name: string;
  description: string;
  targetReductionNrwPct: number;
  scope: string;
  waterSavedM3Month: number;
  waterSavedM3Year: number;
  simulatedStateNrwPct: number;
  newTotalNrwM3: number;
}
