export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  language: string;
  state: string;
  district: string;
  createdAt: string;
}

export interface Farm {
  id: string;
  userId: string;
  name: string;
  size: number;
  unit: 'acre' | 'hectare';
  soilType: string;
  irrigation: string;
  state: string;
  district: string;
  createdAt: string;
}

export interface Field {
  id: string;
  farmId: string;
  name: string;
  area: number;
  crop: string;
  variety: string;
  sowingDate: string;
  expectedHarvest: string;
  stage: string;
  status: 'active' | 'archived';
}

export interface Sensor {
  id: string;
  farmId: string;
  name: string;
  deviceId: string;
  status: 'connected' | 'disconnected' | 'simulated';
  moistureThresholdLow: number;
  moistureThresholdHigh: number;
  supports: { moisture: boolean; temperature: boolean; ph: boolean };
  createdAt: string;
}

export interface Reading {
  id: string;
  sensorId: string;
  soilMoisture: number;
  soilTemperature: number;
  soilPH: number;
  timestamp: string;
  simulated: boolean;
}

export interface Expense {
  id: string;
  farmId: string;
  fieldId?: string;
  category: string;
  amount: number;
  date: string;
  notes?: string;
}

export interface Income {
  id: string;
  farmId: string;
  fieldId?: string;
  quantity: number;
  unit: string;
  pricePerUnit: number;
  total: number;
  date: string;
  notes?: string;
}

export interface Activity {
  id: string;
  fieldId: string;
  title: string;
  type: 'irrigation' | 'fertilizer' | 'inspection' | 'pest' | 'harvest' | 'other';
  dueDate: string;
  done: boolean;
  notes?: string;
}

export interface Advice {
  id: string;
  farmId: string;
  inputs: Record<string, string>;
  summary: string;
  soilSuitability: string;
  irrigation: string;
  fertilizer: string;
  care: string;
  risks: string;
  nextSteps: string;
  confidence: string;
  createdAt: string;
  demoMode: boolean;
}

export interface MarketRecord {
  commodity: string;
  variety: string;
  state: string;
  district: string;
  market: string;
  minPrice: number;
  maxPrice: number;
  modalPrice: number;
  unit: string;
  arrivalQty?: number;
  date: string;
  source: string;
}
