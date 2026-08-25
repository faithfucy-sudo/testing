import { District } from '../types';

export interface DistrictGeom {
  name: District;
  code: string;
  centroid: { x: number; y: number };
  path: string; // SVG path data representing contiguous district boundary
  nrwPct: number;
  lossSeverity: 'Severe' | 'Elevated' | 'Moderate';
  rank: number;
  mainRiver?: string;
  pipeKm: number;
}

// 11 Districts of Pahang mapped to a 1000 x 680 SVG coordinate space
export const PAHANG_DISTRICT_GEOMETRIES: Record<string, DistrictGeom> = {
  'Cameron Highlands': {
    name: 'Cameron Highlands',
    code: 'CH-01',
    centroid: { x: 140, y: 110 },
    // North-Western highland border
    path: 'M 110 65 L 175 60 L 195 105 L 170 165 L 120 160 L 95 115 Z',
    nrwPct: 39.67,
    lossSeverity: 'Elevated',
    rank: 4,
    mainRiver: 'Sg. Bertam',
    pipeKm: 145
  },
  'Lipis': {
    name: 'Lipis',
    code: 'LP-02',
    centroid: { x: 300, y: 160 },
    // North-Central region
    path: 'M 175 60 L 370 50 L 410 110 L 380 230 L 330 250 L 220 250 L 195 190 L 195 105 Z',
    nrwPct: 34.43,
    lossSeverity: 'Moderate',
    rank: 10,
    mainRiver: 'Sg. Jelai',
    pipeKm: 620
  },
  'Jerantut': {
    name: 'Jerantut',
    code: 'JT-05',
    centroid: { x: 500, y: 190 },
    // North-East / Taman Negara hinterland
    path: 'M 370 50 L 610 40 L 660 140 L 640 250 L 530 280 L 420 280 L 380 230 L 410 110 Z',
    nrwPct: 37.45,
    lossSeverity: 'Elevated',
    rank: 8,
    mainRiver: 'Sg. Tembeling',
    pipeKm: 780
  },
  'Raub': {
    name: 'Raub',
    code: 'RB-03',
    centroid: { x: 215, y: 310 },
    // West-Central foothills
    path: 'M 170 165 L 220 250 L 290 260 L 280 370 L 180 380 L 140 280 L 120 160 Z',
    nrwPct: 46.03,
    lossSeverity: 'Severe',
    rank: 2,
    mainRiver: 'Sg. Lipis / Raub',
    pipeKm: 490
  },
  'Bentong': {
    name: 'Bentong',
    code: 'BT-04',
    centroid: { x: 235, y: 455 },
    // South-West gateway
    path: 'M 180 380 L 280 370 L 325 395 L 310 525 L 230 540 L 165 470 Z',
    nrwPct: 40.10,
    lossSeverity: 'Elevated',
    rank: 6,
    mainRiver: 'Sg. Bentong',
    pipeKm: 580
  },
  'Temerloh': {
    name: 'Temerloh',
    code: 'TM-06',
    centroid: { x: 395, y: 375 },
    // Central heartland, junction of Sg Pahang
    path: 'M 290 260 L 420 280 L 470 330 L 470 435 L 385 465 L 325 395 L 280 370 Z',
    nrwPct: 38.86,
    lossSeverity: 'Elevated',
    rank: 5,
    mainRiver: 'Sg. Semantan / Pahang',
    pipeKm: 610
  },
  'Maran': {
    name: 'Maran',
    code: 'MR-07',
    centroid: { x: 570, y: 345 },
    // Central-East corridor
    path: 'M 420 280 L 530 280 L 640 250 L 685 320 L 670 415 L 560 445 L 470 435 L 470 330 Z',
    nrwPct: 37.19,
    lossSeverity: 'Elevated',
    rank: 7,
    mainRiver: 'Sg. Luit',
    pipeKm: 520
  },
  'Bera': {
    name: 'Bera',
    code: 'BR-08',
    centroid: { x: 440, y: 535 },
    // South-Central wetlands / Tasik Bera
    path: 'M 325 395 L 385 465 L 470 435 L 560 445 L 550 590 L 420 625 L 335 605 L 310 525 Z',
    nrwPct: 46.98,
    lossSeverity: 'Severe',
    rank: 1,
    mainRiver: 'Sg. Bera / Tasik Bera',
    pipeKm: 410
  },
  'Kuantan': {
    name: 'Kuantan',
    code: 'KT-09',
    centroid: { x: 785, y: 245 },
    // East Coast Capital & Port Hub
    path: 'M 660 140 L 760 100 L 890 145 L 890 310 L 820 350 L 685 320 L 640 250 Z',
    nrwPct: 33.37,
    lossSeverity: 'Moderate',
    rank: 11,
    mainRiver: 'Sg. Kuantan',
    pipeKm: 980
  },
  'Pekan': {
    name: 'Pekan',
    code: 'PK-10',
    centroid: { x: 770, y: 420 },
    // Royal Town & Coast
    path: 'M 685 320 L 820 350 L 890 310 L 895 480 L 810 510 L 670 490 L 670 415 Z',
    nrwPct: 44.02,
    lossSeverity: 'Severe',
    rank: 3,
    mainRiver: 'Kuala Sg. Pahang',
    pipeKm: 540
  },
  'Rompin': {
    name: 'Rompin',
    code: 'RP-11',
    centroid: { x: 740, y: 565 },
    // South-East Coast & Endau-Rompin border
    path: 'M 560 445 L 670 415 L 670 490 L 810 510 L 895 480 L 905 610 L 795 650 L 610 645 L 550 590 Z',
    nrwPct: 37.18,
    lossSeverity: 'Elevated',
    rank: 9,
    mainRiver: 'Sg. Rompin / Endau',
    pipeKm: 630
  }
};

// Top Loss Areas Ranking Ordered by Highest NRW Loss Rate
export const TOP_LOSS_AREAS = [
  { rank: '01', name: 'Bera' as District, nrwPct: 46.98, status: 'Severe Loss', badge: 'bg-red-500/20 text-red-300 border-red-500/40', fill: '#ef4444' },
  { rank: '02', name: 'Raub' as District, nrwPct: 46.03, status: 'Severe Loss', badge: 'bg-red-500/20 text-red-300 border-red-500/40', fill: '#f87171' },
  { rank: '03', name: 'Pekan' as District, nrwPct: 44.02, status: 'Severe Loss', badge: 'bg-red-500/20 text-red-300 border-red-500/40', fill: '#fb7185' },
  { rank: '04', name: 'Bentong' as District, nrwPct: 40.10, status: 'Elevated Loss', badge: 'bg-amber-500/20 text-amber-300 border-amber-500/40', fill: '#f59e0b' },
  { rank: '05', name: 'Cameron Highlands' as District, nrwPct: 39.67, status: 'Elevated Loss', badge: 'bg-amber-500/20 text-amber-300 border-amber-500/40', fill: '#fbbf24' },
  { rank: '06', name: 'Temerloh' as District, nrwPct: 38.86, status: 'Elevated Loss', badge: 'bg-amber-500/20 text-amber-300 border-amber-500/40', fill: '#fbbf24' },
  { rank: '07', name: 'Jerantut' as District, nrwPct: 37.45, status: 'Elevated Loss', badge: 'bg-amber-500/20 text-amber-300 border-amber-500/40', fill: '#eab308' },
  { rank: '08', name: 'Maran' as District, nrwPct: 37.19, status: 'Elevated Loss', badge: 'bg-amber-500/20 text-amber-300 border-amber-500/40', fill: '#eab308' },
  { rank: '09', name: 'Rompin' as District, nrwPct: 37.18, status: 'Elevated Loss', badge: 'bg-amber-500/20 text-amber-300 border-amber-500/40', fill: '#eab308' },
  { rank: '10', name: 'Lipis' as District, nrwPct: 34.43, status: 'Moderate Loss', badge: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40', fill: '#06b6d4' },
  { rank: '11', name: 'Kuantan' as District, nrwPct: 33.37, status: 'Controlled', badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40', fill: '#10b981' },
];

// Major River System (Sungai Pahang Basin & Coastal rivers)
export const PAHANG_RIVER_SYSTEM = [
  // Sungai Jelai + Tembeling -> Sungai Pahang -> Kuala Pahang (Pekan)
  'M 180 100 Q 260 140 330 240 Q 380 270 420 330 Q 470 380 560 385 Q 670 410 770 430 Q 820 440 890 445',
  // Sungai Kuantan
  'M 680 180 Q 740 210 790 240 L 890 280',
  // Sungai Rompin
  'M 580 540 Q 660 560 740 580 L 890 590',
  // Tasik Bera feeder
  'M 410 470 Q 440 520 470 560'
];
