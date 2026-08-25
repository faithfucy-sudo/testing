import { SimulationDistrictRow, SimulationPlantRow, SimulationScenario } from '../types';

export const STATE_SIMULATION_SCENARIOS: SimulationScenario[] = [
  {
    id: 'scenario-baseline',
    name: 'Current Baseline',
    description: 'Current state of PAIP water network without targeted intervention programs.',
    targetReductionNrwPct: 0.0,
    scope: 'Statewide (All 11 Districts)',
    waterSavedM3Month: 0,
    waterSavedM3Year: 0,
    simulatedStateNrwPct: 33.4,
    newTotalNrwM3: 19133100
  },
  {
    id: 'scenario-targeted-critical',
    name: 'Priority 17 High-Risk Intervention',
    description: 'Targeted DMA pressure balance and active leak detection across 17 flagged plants.',
    targetReductionNrwPct: 4.25,
    scope: '17 Priority Plants (Jacob AI)',
    waterSavedM3Month: 2432000,
    waterSavedM3Year: 29184000,
    simulatedStateNrwPct: 29.15,
    newTotalNrwM3: 16701100
  },
  {
    id: 'scenario-statewide-3',
    name: '3% Statewide Reduction',
    description: 'Moderate statewide commercial meter replacements and active pressure management.',
    targetReductionNrwPct: 3.0,
    scope: 'Statewide All 74 Plant Cohorts',
    waterSavedM3Month: 1716942,
    waterSavedM3Year: 20603304,
    simulatedStateNrwPct: 30.40,
    newTotalNrwM3: 17416158
  },
  {
    id: 'scenario-statewide-5',
    name: '5% Statewide Program',
    description: 'Accelerated district meter area (DMA) sectorization and trunk main rehabilitation.',
    targetReductionNrwPct: 5.0,
    scope: 'Statewide All 74 Plant Cohorts',
    waterSavedM3Month: 2861570,
    waterSavedM3Year: 34338840,
    simulatedStateNrwPct: 28.40,
    newTotalNrwM3: 16271530
  },
  {
    id: 'scenario-statewide-10',
    name: '10% Long-Term Modernization',
    description: 'Comprehensive network pipe replacement and automated district pressure modulation.',
    targetReductionNrwPct: 10.0,
    scope: 'Statewide Capital Works',
    waterSavedM3Month: 5723140,
    waterSavedM3Year: 68677680,
    simulatedStateNrwPct: 23.40,
    newTotalNrwM3: 13409960
  }
];

export const DISTRICT_SIMULATION_DATA: SimulationDistrictRow[] = [
  // 5% Scenario (Standard reference)
  { district: 'Kuantan', plantsCount: 6, reductionScenarioPp: 5, estimatedWaterSavedM3Month: 832716, postActionAvgNrwPct: 28.51 },
  { district: 'Lipis', plantsCount: 9, reductionScenarioPp: 5, estimatedWaterSavedM3Month: 444689, postActionAvgNrwPct: 30.40 },
  { district: 'Maran', plantsCount: 8, reductionScenarioPp: 5, estimatedWaterSavedM3Month: 371372, postActionAvgNrwPct: 32.70 },
  { district: 'Bera', plantsCount: 4, reductionScenarioPp: 5, estimatedWaterSavedM3Month: 334821, postActionAvgNrwPct: 41.12 },
  { district: 'Bentong', plantsCount: 8, reductionScenarioPp: 5, estimatedWaterSavedM3Month: 265869, postActionAvgNrwPct: 36.40 },
  { district: 'Jerantut', plantsCount: 10, reductionScenarioPp: 5, estimatedWaterSavedM3Month: 129337, postActionAvgNrwPct: 33.88 },
  { district: 'Raub', plantsCount: 8, reductionScenarioPp: 5, estimatedWaterSavedM3Month: 102598, postActionAvgNrwPct: 39.70 },
  { district: 'Pekan', plantsCount: 8, reductionScenarioPp: 5, estimatedWaterSavedM3Month: 92894, postActionAvgNrwPct: 37.98 },
  { district: 'Temerloh', plantsCount: 5, reductionScenarioPp: 5, estimatedWaterSavedM3Month: 70744, postActionAvgNrwPct: 34.99 },
  { district: 'Cameron Highlands', plantsCount: 3, reductionScenarioPp: 5, estimatedWaterSavedM3Month: 42001, postActionAvgNrwPct: 35.63 },
  { district: 'Rompin', plantsCount: 5, reductionScenarioPp: 5, estimatedWaterSavedM3Month: 35962, postActionAvgNrwPct: 32.52 },
];

export const TOP_PLANT_SIMULATIONS: SimulationPlantRow[] = [
  { plantName: 'SEMAMBU', district: 'Kuantan', areaType: 'Bandar', productionM3: 6465338, currentNrwPct: 26.6, predictedNrwPct: 25.62, reductionScenarioPp: 5, postActionNrwPct: 21.6, waterSavedM3Month: 323267 },
  { plantName: 'TRIANG', district: 'Bera', areaType: 'Bandar', productionM3: 6037177, currentNrwPct: 32.0, predictedNrwPct: 32.66, reductionScenarioPp: 5, postActionNrwPct: 27.0, waterSavedM3Month: 301859 },
  { plantName: 'JENGKA UTAMA', district: 'Maran', areaType: 'Bandar', productionM3: 5651630, currentNrwPct: 30.0, predictedNrwPct: 31.07, reductionScenarioPp: 5, postActionNrwPct: 25.0, waterSavedM3Month: 282582 },
  { plantName: 'SG JELAI', district: 'Lipis', areaType: 'Bandar', productionM3: 5588836, currentNrwPct: 28.0, predictedNrwPct: 29.18, reductionScenarioPp: 5, postActionNrwPct: 23.0, waterSavedM3Month: 279442 },
  { plantName: 'PANCHING', district: 'Kuantan', areaType: 'Bandar', productionM3: 4689980, currentNrwPct: 26.4, predictedNrwPct: 27.34, reductionScenarioPp: 5, postActionNrwPct: 21.4, waterSavedM3Month: 234499 },
  { plantName: 'BUKIT UBI', district: 'Kuantan', areaType: 'Bandar', productionM3: 4160412, currentNrwPct: 27.5, predictedNrwPct: 28.42, reductionScenarioPp: 5, postActionNrwPct: 22.5, waterSavedM3Month: 208021 },
  { plantName: 'BENTONG (FASA 2)', district: 'Bentong', areaType: 'Bandar', productionM3: 3145306, currentNrwPct: 33.3, predictedNrwPct: 34.03, reductionScenarioPp: 5, postActionNrwPct: 28.3, waterSavedM3Month: 157265 },
  { plantName: 'SG BERA (KEPAYANG)', district: 'Bera', areaType: 'Luar Bandar', productionM3: 195512, currentNrwPct: 62.7, predictedNrwPct: 57.89, reductionScenarioPp: 5, postActionNrwPct: 57.7, waterSavedM3Month: 9776 },
  { plantName: 'BERA KOMPLEKS', district: 'Bera', areaType: 'Luar Bandar', productionM3: 178876, currentNrwPct: 58.3, predictedNrwPct: 58.14, reductionScenarioPp: 5, postActionNrwPct: 53.3, waterSavedM3Month: 8944 },
  { plantName: 'ULU SUNGAI', district: 'Raub', areaType: 'Luar Bandar', productionM3: 159504, currentNrwPct: 53.5, predictedNrwPct: 58.52, reductionScenarioPp: 5, postActionNrwPct: 48.5, waterSavedM3Month: 7975 },
  { plantName: 'KUALA MEDANG', district: 'Lipis', areaType: 'Luar Bandar', productionM3: 189560, currentNrwPct: 56.9, predictedNrwPct: 58.20, reductionScenarioPp: 5, postActionNrwPct: 51.9, waterSavedM3Month: 9478 },
  { plantName: 'LUBUK KAWAH', district: 'Temerloh', areaType: 'Luar Bandar', productionM3: 72055, currentNrwPct: 61.9, predictedNrwPct: 57.49, reductionScenarioPp: 5, postActionNrwPct: 56.9, waterSavedM3Month: 3603 },
  { plantName: 'KARAK INDAH', district: 'Bentong', areaType: 'Luar Bandar', productionM3: 40102, currentNrwPct: 56.7, predictedNrwPct: 58.18, reductionScenarioPp: 5, postActionNrwPct: 51.7, waterSavedM3Month: 2005 }
];
