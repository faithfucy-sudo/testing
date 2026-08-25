import { ALL_PLANTS, HIGH_RISK_PLANTS } from './plantsData';
import { DISTRICT_SUMMARIES, STATE_KPIS } from './districtData';
import { STATE_SIMULATION_SCENARIOS, TOP_PLANT_SIMULATIONS, DISTRICT_SIMULATION_DATA } from './simulationData';
import { MODEL_VALIDATION } from './modelData';

export interface ConsistencyCheckReport {
  timestamp: string;
  passed: boolean;
  totalChecks: number;
  warnings: string[];
  errors: string[];
  metrics: {
    totalPlants: number;
    totalDistricts: number;
    stateBaselineNrwPct: number;
    totalMonthlyProductionM3: number;
    totalMonthlyBilledM3: number;
    totalMonthlyNrwM3: number;
    criticalPlantsCount: number;
    highRiskPlantsCount: number;
  };
}

export function validateDataConsistency(): ConsistencyCheckReport {
  const errors: string[] = [];
  const warnings: string[] = [];
  let totalChecks = 0;

  // 1. Check for duplicate plant IDs and plant names
  totalChecks++;
  const idSet = new Set<number>();
  const nameSet = new Set<string>();

  for (const plant of ALL_PLANTS) {
    if (idSet.has(plant.recordId)) {
      errors.push(`Duplicate plant recordId found: ${plant.recordId} (${plant.plantName})`);
    }
    idSet.add(plant.recordId);

    if (nameSet.has(plant.plantName)) {
      errors.push(`Duplicate plantName found: ${plant.plantName}`);
    }
    nameSet.add(plant.plantName);
  }

  // 2. Check for impossible percentages and negative values
  totalChecks++;
  for (const plant of ALL_PLANTS) {
    if (plant.actualNrwPct < 0 || plant.actualNrwPct > 100) {
      errors.push(`Invalid actualNrwPct for plant ${plant.plantName}: ${plant.actualNrwPct}%`);
    }
    if (plant.predictedNrwPct < 0 || plant.predictedNrwPct > 100) {
      errors.push(`Invalid predictedNrwPct for plant ${plant.plantName}: ${plant.predictedNrwPct}%`);
    }
    if (plant.productionM3 <= 0) {
      errors.push(`Non-positive productionM3 for plant ${plant.plantName}: ${plant.productionM3}`);
    }
    if (plant.nrwM3 < 0) {
      errors.push(`Negative nrwM3 for plant ${plant.plantName}: ${plant.nrwM3}`);
    }
    if (plant.billedTotalM3 < 0) {
      errors.push(`Negative billedTotalM3 for plant ${plant.plantName}: ${plant.billedTotalM3}`);
    }
  }

  // 3. Check Risk Band threshold alignment
  // Thresholds: Critical >= 50%, High >= 45%, Medium >= 35%, Lower < 35%
  totalChecks++;
  for (const plant of ALL_PLANTS) {
    if (plant.predictedNrwPct >= 50.0 && plant.predictedRiskBand !== 'Critical') {
      warnings.push(`Plant ${plant.plantName} predicted NRW is ${plant.predictedNrwPct}% (>=50%) but classified as ${plant.predictedRiskBand}`);
    }
  }

  // 4. Check scenario mathematical consistency
  totalChecks++;
  for (const scenario of STATE_SIMULATION_SCENARIOS) {
    if (scenario.waterSavedM3Month > 0) {
      const expectedAnnual = scenario.waterSavedM3Month * 12;
      if (Math.abs(expectedAnnual - scenario.waterSavedM3Year) > 1000) {
        errors.push(`Scenario ${scenario.name} annual savings (${scenario.waterSavedM3Year}) does not match 12x monthly savings (${expectedAnnual})`);
      }
    }
    // Projected NRW must equal baseline (33.4%) - targetReduction
    if (scenario.targetReductionNrwPct > 0) {
      const expectedProjected = parseFloat((33.4 - scenario.targetReductionNrwPct).toFixed(2));
      if (Math.abs(expectedProjected - scenario.simulatedStateNrwPct) > 0.05) {
        errors.push(`Scenario ${scenario.name} simulatedStateNrwPct (${scenario.simulatedStateNrwPct}%) deviates from 33.4 - ${scenario.targetReductionNrwPct}% (${expectedProjected}%)`);
      }
    }
  }

  // 5. Check district summaries
  totalChecks++;
  if (DISTRICT_SUMMARIES.length !== 11) {
    errors.push(`Expected 11 districts in Pahang, found ${DISTRICT_SUMMARIES.length}`);
  }

  // Calculate aggregated stats
  const totalProduction = ALL_PLANTS.reduce((sum, p) => sum + p.productionM3, 0);
  const totalBilled = ALL_PLANTS.reduce((sum, p) => sum + p.billedTotalM3, 0);
  const totalNrw = ALL_PLANTS.reduce((sum, p) => sum + p.nrwM3, 0);
  const criticalCount = ALL_PLANTS.filter(p => p.predictedRiskBand === 'Critical').length;
  const highRiskCount = ALL_PLANTS.filter(p => p.predictedRiskBand === 'High').length;

  const report: ConsistencyCheckReport = {
    timestamp: new Date().toISOString(),
    passed: errors.length === 0,
    totalChecks,
    warnings,
    errors,
    metrics: {
      totalPlants: ALL_PLANTS.length,
      totalDistricts: DISTRICT_SUMMARIES.length,
      stateBaselineNrwPct: STATE_KPIS.overallNrwPct,
      totalMonthlyProductionM3: totalProduction,
      totalMonthlyBilledM3: totalBilled,
      totalMonthlyNrwM3: totalNrw,
      criticalPlantsCount: criticalCount,
      highRiskPlantsCount: criticalCount + highRiskCount,
    }
  };

  return report;
}
