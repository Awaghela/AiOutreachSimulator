export type OutreachChannel = 'voice' | 'sms' | 'email';

export type Customer = {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  state?: string;
  accountType?: string;
  overdueDays?: number;
  balance?: number;
  timezone?: string;
  preferredChannel?: OutreachChannel;
};

export type ComplianceRules = {
  doNotContactStates: string[];
  contactWindowLocal: { start: string; end: string }; // HH:mm
  maxTouchesPerDay: number;
  forbiddenPhrases: string[];
  requiredDisclosure: string;
  escalateIfOverdueDaysAtLeast: number;
  allowVoice: boolean;
  allowSms: boolean;
  allowEmail: boolean;
  requireOptOutLineForSMS: boolean;
  companyName: string;
};

export type OutreachAttempt = {
  id: string;
  customerId: string;
  customerSnapshot: Customer;
  allowed: boolean;
  complianceReasons: string[];
  channel: OutreachChannel | null;
  message: string | null;
  guardrailFlags: string[];
  status: 'sent' | 'queued' | 'failed' | 'blocked' | 'skipped';
  statusDetail?: string;
  createdAt: string; // ISO
};

export type SimulationMetrics = {
  total: number;
  blocked: number;
  sent: number;
  queued: number;
  failed: number;
  escalations: number;
  flags: Record<string, number>;
};

export type SimulationResponse = {
  nowISO: string;
  metrics: SimulationMetrics;
  attempts: OutreachAttempt[];
};
