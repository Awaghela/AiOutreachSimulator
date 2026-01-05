import type { ComplianceRules, Customer, SimulationResponse } from '@/lib/types';
import type { DEFAULT_COMPANY } from '@/lib/defaults';

export type CompanySettings = typeof DEFAULT_COMPANY;

export type DashboardCtx = {
  customers: Customer[];
  setCustomers: (c: Customer[]) => void;
  rules: ComplianceRules;
  setRules: (r: ComplianceRules) => void;
  company: CompanySettings;
  setCompany: (s: CompanySettings) => void;
  lastSim: SimulationResponse | null;
  setLastSim: (r: SimulationResponse | null) => void;
  history: SimulationResponse[];
  pushHistory: (r: SimulationResponse) => void;
  clearHistory: () => void;
};
