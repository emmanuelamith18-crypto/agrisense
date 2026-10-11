export const CROPS: Record<string, {
  season: string; duration: string; water: string; soil: string;
  temp: string; ph: string; tips: string[]; costPerAcre: number; yieldPerAcre: string;
}> = {
  Rice: {
    season: 'Kharif (Jun–Nov)', duration: '120–150 days', water: 'High — standing water 2–5cm early stage',
    soil: 'Clay / clay loam, water-retentive', temp: '25–35°C', ph: '5.5–6.5',
    tips: ['Transplant 21–25 day seedlings', 'Maintain water level, drain before harvest', 'Watch for stem borer & blast'],
    costPerAcre: 28000, yieldPerAcre: '24–28 quintal',
  },
  Wheat: {
    season: 'Rabi (Nov–Apr)', duration: '110–130 days', water: 'Moderate — 4–5 irrigations',
    soil: 'Well-drained loam', temp: '15–25°C', ph: '6.0–7.5',
    tips: ['Sow by mid-Nov for best tillering', 'First irrigation at 21 days (CRI stage)', 'Watch for rust & aphids'],
    costPerAcre: 22000, yieldPerAcre: '18–22 quintal',
  },
  Maize: {
    season: 'Kharif & Rabi', duration: '90–110 days', water: 'Moderate — avoid waterlogging',
    soil: 'Fertile loam, good drainage', temp: '20–30°C', ph: '5.8–7.0',
    tips: ['Maintain spacing 60×20cm', 'Nitrogen in 3 splits', 'Watch for fall armyworm'],
    costPerAcre: 24000, yieldPerAcre: '22–26 quintal',
  },
};

export const STATES = ['Punjab', 'Haryana', 'Uttar Pradesh', 'Madhya Pradesh', 'Maharashtra', 'Gujarat', 'Rajasthan', 'Karnataka', 'Telangana', 'West Bengal', 'Bihar', 'Tamil Nadu'];
export const SOIL_TYPES = ['Alluvial', 'Black (Regur)', 'Red', 'Laterite', 'Sandy', 'Clay', 'Loamy', 'Unknown'];
export const IRRIGATION = ['Canal', 'Tube Well', 'Drip', 'Sprinkler', 'Rainfed', 'River/Stream'];
export const EXPENSE_CATS = ['Seeds', 'Fertilizers', 'Pesticides', 'Labour', 'Irrigation', 'Equipment', 'Transportation', 'Electricity & Fuel', 'Other'];

// Clearly-labelled SAMPLE market data (NOT live). Real integration: data.gov.in Agmarknet API server-side.
export const SAMPLE_MARKET = [
  { commodity: 'Rice', variety: 'Common', state: 'Punjab', district: 'Ludhiana', market: 'Ludhiana Mandi', minPrice: 2100, maxPrice: 2350, modalPrice: 2230, unit: '₹/quintal', date: '2026-10-08', source: 'SAMPLE — connect data.gov.in for live' },
  { commodity: 'Wheat', variety: 'HD-2967', state: 'Madhya Pradesh', district: 'Indore', market: 'Indore Mandi', minPrice: 2200, maxPrice: 2600, modalPrice: 2425, unit: '₹/quintal', date: '2026-10-08', source: 'SAMPLE — connect data.gov.in for live' },
  { commodity: 'Maize', variety: 'Yellow', state: 'Karnataka', district: 'Davangere', market: 'Davangere APMC', minPrice: 1900, maxPrice: 2150, modalPrice: 2040, unit: '₹/quintal', date: '2026-10-07', source: 'SAMPLE — connect data.gov.in for live' },
  { commodity: 'Soybean', variety: 'Yellow', state: 'Maharashtra', district: 'Latur', market: 'Latur APMC', minPrice: 4300, maxPrice: 4800, modalPrice: 4560, unit: '₹/quintal', date: '2026-10-07', source: 'SAMPLE — connect data.gov.in for live' },
  { commodity: 'Onion', variety: 'Red', state: 'Maharashtra', district: 'Nashik', market: 'Lasalgaon Mandi', minPrice: 1200, maxPrice: 1800, modalPrice: 1500, unit: '₹/quintal', date: '2026-10-06', source: 'SAMPLE — connect data.gov.in for live' },
  { commodity: 'Tomato', variety: 'Hybrid', state: 'Karnataka', district: 'Kolar', market: 'Kolar APMC', minPrice: 800, maxPrice: 1400, modalPrice: 1050, unit: '₹/quintal', date: '2026-10-06', source: 'SAMPLE — connect data.gov.in for live' },
];

export const SAMPLE_MSP = [
  { crop: 'Paddy (Common)', season: 'Kharif 2025-26', msp: 2369, unit: '₹/quintal', source: 'CACP / SAMPLE — verify with official gazette' },
  { crop: 'Wheat', season: 'Rabi 2025-26', msp: 2425, unit: '₹/quintal', source: 'CACP / SAMPLE — verify with official gazette' },
  { crop: 'Maize', season: 'Kharif 2025-26', msp: 2225, unit: '₹/quintal', source: 'CACP / SAMPLE — verify with official gazette' },
];

export function financeSummary(expenses: { amount: number }[], incomes: { total: number }[], estimatedRevenue = 0) {
  const totalCost = expenses.reduce((s, e) => s + e.amount, 0);
  const actualRevenue = incomes.reduce((s, i) => s + i.total, 0);
  const rev = actualRevenue || estimatedRevenue;
  return { totalCost, actualRevenue, estimatedRevenue, profit: rev - totalCost, breakEven: totalCost };
}
