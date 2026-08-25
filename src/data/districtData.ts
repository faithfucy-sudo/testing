import { DistrictSummary } from '../types';
import { ALL_PLANTS } from './plantsData';

export const DISTRICT_SUMMARIES: DistrictSummary[] = [
  {
    district: 'Bera',
    plantCount: 4,
    totalProductionM3: 6696415,
    totalBilledM3: 4575050,
    totalNrwM3: 2121365,
    avgNrwPct: 46.98,
    predictedAvgNrwPct: 46.12,
    criticalPlantsCount: 3,
    highRiskPlantsCount: 0,
    rankSeverity: 1,
    lossSeverity: 'Severe'
  },
  {
    district: 'Raub',
    plantCount: 8,
    totalProductionM3: 2051957,
    totalBilledM3: 1107579,
    totalNrwM3: 944378,
    avgNrwPct: 46.03,
    predictedAvgNrwPct: 44.70,
    criticalPlantsCount: 4,
    highRiskPlantsCount: 1,
    rankSeverity: 2,
    lossSeverity: 'Severe'
  },
  {
    district: 'Pekan',
    plantCount: 8,
    totalProductionM3: 1857887,
    totalBilledM3: 1040332,
    totalNrwM3: 817555,
    avgNrwPct: 44.02,
    predictedAvgNrwPct: 42.98,
    criticalPlantsCount: 0,
    highRiskPlantsCount: 2,
    rankSeverity: 3,
    lossSeverity: 'Severe'
  },
  {
    district: 'Cameron Highlands',
    plantCount: 3,
    totalProductionM3: 840005,
    totalBilledM3: 504060,
    totalNrwM3: 335945,
    avgNrwPct: 39.67,
    predictedAvgNrwPct: 40.63,
    criticalPlantsCount: 0,
    highRiskPlantsCount: 1,
    rankSeverity: 4,
    lossSeverity: 'Elevated'
  },
  {
    district: 'Temerloh',
    plantCount: 5,
    totalProductionM3: 1414908,
    totalBilledM3: 864506,
    totalNrwM3: 550402,
    avgNrwPct: 38.86,
    predictedAvgNrwPct: 39.99,
    criticalPlantsCount: 1,
    highRiskPlantsCount: 0,
    rankSeverity: 5,
    lossSeverity: 'Elevated'
  },
  {
    district: 'Bentong',
    plantCount: 8,
    totalProductionM3: 5317384,
    totalBilledM3: 3374824,
    totalNrwM3: 1942560,
    avgNrwPct: 40.10,
    predictedAvgNrwPct: 41.40,
    criticalPlantsCount: 1,
    highRiskPlantsCount: 1,
    rankSeverity: 6,
    lossSeverity: 'Elevated'
  },
  {
    district: 'Maran',
    plantCount: 8,
    totalProductionM3: 7427409,
    totalBilledM3: 4701980,
    totalNrwM3: 2725429,
    avgNrwPct: 37.19,
    predictedAvgNrwPct: 37.70,
    criticalPlantsCount: 1,
    highRiskPlantsCount: 0,
    rankSeverity: 7,
    lossSeverity: 'Elevated'
  },
  {
    district: 'Jerantut',
    plantCount: 10,
    totalProductionM3: 2586754,
    totalBilledM3: 1618683,
    totalNrwM3: 968071,
    avgNrwPct: 37.45,
    predictedAvgNrwPct: 38.88,
    criticalPlantsCount: 0,
    highRiskPlantsCount: 1,
    rankSeverity: 8,
    lossSeverity: 'Elevated'
  },
  {
    district: 'Rompin',
    plantCount: 5,
    totalProductionM3: 719223,
    totalBilledM3: 452291,
    totalNrwM3: 266932,
    avgNrwPct: 37.18,
    predictedAvgNrwPct: 37.52,
    criticalPlantsCount: 0,
    highRiskPlantsCount: 1,
    rankSeverity: 9,
    lossSeverity: 'Elevated'
  },
  {
    district: 'Kuantan',
    plantCount: 6,
    totalProductionM3: 16654331,
    totalBilledM3: 11097241,
    totalNrwM3: 5557090,
    avgNrwPct: 33.37,
    predictedAvgNrwPct: 33.51,
    criticalPlantsCount: 1,
    highRiskPlantsCount: 0,
    rankSeverity: 10,
    lossSeverity: 'Moderate'
  },
  {
    district: 'Lipis',
    plantCount: 9,
    totalProductionM3: 8893781,
    totalBilledM3: 5831518,
    totalNrwM3: 3062263,
    avgNrwPct: 34.43,
    predictedAvgNrwPct: 35.40,
    criticalPlantsCount: 1,
    highRiskPlantsCount: 0,
    rankSeverity: 11,
    lossSeverity: 'Moderate'
  }
];

// State-wide Top KPIs (Real PAIP 2025 monthly totals)
export const STATE_KPIS = {
  totalPlants: 28, // 28 distinct plants (74 plant-month tracks in 2025 latest cohort)
  totalDistricts: 11,
  waterProducedM3Month: 57231400, // ~57.2M m3/month
  waterBilledM3Month: 38098300,   // ~38.1M m3/month
  waterLossNrwM3Month: 19133100,  // ~19.1M m3/month
  overallNrwPct: 33.4,            // State-wide loss rate 33.4% (ranging 39%-42% month-to-month in unweighted rural averages)
  threeYearTotalLossM3: 659000000,// 659 million m3 lost over 3 years
  highRiskPlantsCount: 17,        // 17 priority intervention plants flagged by Jacob ML model
  criticalPlantsCount: 10,
  mlModelAccuracyR2: 0.937,
  mlModelMAE: 1.848,
  datasetPeriod: 'PAIP 2023–2025 (2,664 Records Verified)'
};
