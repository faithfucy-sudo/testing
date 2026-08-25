import { ModelValidationData } from '../types';

export const MODEL_VALIDATION: ModelValidationData = {
  target: 'NRW_Peratus (Non-Revenue Water %)',
  selectedModel: 'Ridge Regression (One-Hot Encoded Plants & Districts + Operating Features)',
  selectedAlpha: 0.1,
  trainSplit: {
    years: [2023, 2024],
    rows: 1776,
  },
  testSplit: {
    years: [2025],
    rows: 888,
  },
  metrics: {
    r2: 0.937,
    maePercentagePoints: 1.848,
  },
  baselines: {
    plantHistory: { r2: 0.897, maePercentagePoints: 2.329 },
    districtHistory: { r2: 0.134, maePercentagePoints: 6.676 },
    globalMean: { r2: -0.04, maePercentagePoints: 7.544 },
  },
  topDriversPositive: [
    { feature: 'Nama_Loji_ULU SUNGAI', coefficient: 13.45, label: 'Ulu Sungai Plant Baseline' },
    { feature: 'Nama_Loji_KARAK INDAH', coefficient: 12.67, label: 'Karak Indah Plant Baseline' },
    { feature: 'Nama_Loji_BATU EMBUN', coefficient: 11.88, label: 'Batu Embun Plant Baseline' },
    { feature: 'Nama_Loji_KECHAU', coefficient: 10.10, label: 'Kechau Plant Baseline' },
    { feature: 'Nama_Loji_LUBUK KAWAH', coefficient: 10.00, label: 'Lubuk Kawah Plant Baseline' },
    { feature: 'Nama_Loji_BUKIT FRASER', coefficient: 8.79, label: 'Bukit Fraser Plant Baseline' },
    { feature: 'Nama_Loji_SG BERA (KEPAYANG)', coefficient: 7.86, label: 'Sg Bera Kepayang Plant' },
    { feature: 'Jenis_Kawasan_Luar Bandar', coefficient: 4.79, label: 'Rural Operating Area' },
    { feature: 'Daerah_BERA', coefficient: 4.26, label: 'Bera District Geographical Effect' },
    { feature: 'Daerah_PEKAN', coefficient: 2.78, label: 'Pekan District Geographical Effect' },
    { feature: 'Kejadian_Pecah_Paip', coefficient: 0.19, label: 'Recorded Pipe Burst Incidents' },
    { feature: 'Aduan_Pelanggan', coefficient: 0.11, label: 'Customer Loss Complaints' }
  ],
  topDriversNegative: [
    { feature: 'Nama_Loji_CHENOR', coefficient: -13.46, label: 'Chenor Plant Efficiency Baseline' },
    { feature: 'Nama_Loji_TRAS', coefficient: -11.97, label: 'Tras Plant Efficiency Baseline' },
    { feature: 'Nama_Loji_SEBERANG TEMBELING', coefficient: -10.15, label: 'Seberang Tembeling Baseline' },
    { feature: 'Nama_Loji_BENTA', coefficient: -9.79, label: 'Benta Plant Baseline' },
    { feature: 'Nama_Loji_KUALA TAHAN', coefficient: -9.31, label: 'Kuala Tahan Plant Baseline' },
    { feature: 'Nama_Loji_SG KLAU', coefficient: -7.29, label: 'Sg Klau Plant Baseline' },
    { feature: 'Nama_Loji_SBRG TEMERLOH', coefficient: -7.26, label: 'Seberang Temerloh Baseline' },
    { feature: 'Jenis_Kawasan_Pinggir Bandar', coefficient: -5.16, label: 'Suburban Dense Grid Density' },
    { feature: 'Nama_Loji_TRIANG', coefficient: -5.16, label: 'Triang Main Hub Metering' },
    { feature: 'Daerah_ROMPIN', coefficient: -4.51, label: 'Rompin District Regional Factor' },
    { feature: 'Populasi_Dilayan', coefficient: -3.19, label: 'High Connected Population Scale' },
    { feature: 'Umur_Meter_Purata_Tahun', coefficient: -2.40, label: 'Modern Meter Replacement Batch' }
  ]
};
