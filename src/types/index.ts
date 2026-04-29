export interface User {
  id: string;
  name: string;
  role: string;
  avatar: string;
}

export interface DecisionRecord {
  id: string;
  title: string;
  department: string;
  responsible: string;
  startDate: string;
  decisionDate: string | null;
  delayDays: number;
  hourlyRate: number;
  affectedPersonnel: number;
  opportunityCost: number;
  status: 'pending' | 'completed' | 'critical';
  category: 'satın_alma' | 'üretim' | 'finans' | 'it' | 'hr';
  description: string;
  totalCost: number;
}

export interface CostSummary {
  operationalCost: number;
  opportunityCost: number;
  inefficiencyCost: number;
  totalCost: number;
}
