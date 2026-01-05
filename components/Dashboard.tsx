'use client';

import React, { useMemo, useState } from 'react';
import { Sidebar, TabKey } from '@/components/Sidebar';
import { Topbar } from '@/components/Topbar';
import { UploadPanel } from '@/components/panels/UploadPanel';
import { RulesPanel } from '@/components/panels/RulesPanel';
import { SimulatorPanel } from '@/components/panels/SimulatorPanel';
import { LogsPanel } from '@/components/panels/LogsPanel';
import { SettingsPanel } from '@/components/panels/SettingsPanel';
import type { ComplianceRules, Customer, SimulationResponse } from '@/lib/types';
import { DEFAULT_COMPANY, DEFAULT_RULES } from '@/lib/defaults';
import { loadFromStorage, saveToStorage } from '@/lib/storage';

import type { DashboardCtx, CompanySettings } from "@/lib/uiContext";



export function Dashboard() {
  const [tab, setTab] = useState<TabKey>('upload');
  const [customers, setCustomers] = useState<Customer[]>(() => loadFromStorage('customers', []));
  const [rules, setRules] = useState<ComplianceRules>(() => loadFromStorage('rules', DEFAULT_RULES));
  const [company, setCompany] = useState<CompanySettings>(() => loadFromStorage('company', DEFAULT_COMPANY));

  const [lastSim, setLastSim] = useState<SimulationResponse | null>(() => loadFromStorage('lastSim', null));
  const [history, setHistory] = useState<SimulationResponse[]>(() => loadFromStorage('history', []));

  const ctx = useMemo(
    () => ({
      customers,
      setCustomers: (c: Customer[]) => {
        setCustomers(c);
        saveToStorage('customers', c);
      },
      rules,
      setRules: (r: ComplianceRules) => {
        setRules(r);
        saveToStorage('rules', r);
      },
      company,
      setCompany: (s: CompanySettings) => {
        setCompany(s);
        saveToStorage('company', s);
      },
      lastSim,
      setLastSim: (r: SimulationResponse | null) => {
        setLastSim(r);
        saveToStorage('lastSim', r);
      },
      history,
      pushHistory: (r: SimulationResponse) => {
        const next = [r, ...history].slice(0, 20);
        setHistory(next);
        saveToStorage('history', next);
      },
      clearHistory: () => {
        setHistory([]);
        saveToStorage('history', []);
      }
    }),
    [customers, rules, company, lastSim, history]
  );

  const titleMap: Record<TabKey, { title: string; subtitle: string }> = {
    upload: {
      title: 'Customer Intake',
      subtitle: 'Upload a CSV, preview records, and validate contact coverage.'
    },
    rules: {
      title: 'Compliance Rules',
      subtitle: 'Configure guardrails: contact windows, forbidden phrases, escalation triggers.'
    },
    simulate: {
      title: 'Simulate Outreach',
      subtitle: 'Run a production-style send with audit logs, retries, and policy checks.'
    },
    logs: {
      title: 'Audit Logs',
      subtitle: 'Review past runs and export evidence-ready logs (JSON/CSV).'
    },
    settings: {
      title: 'Sender Settings',
      subtitle: 'Brand the simulator with your “customer environment” defaults.'
    }
  };

  const { title, subtitle } = titleMap[tab];

  return (
    <div className="min-h-screen bg-grid">
      <div className="mx-auto flex max-w-7xl gap-6 px-4 py-6 md:px-6">
        <Sidebar tab={tab} onChange={setTab} />

        <main className="flex-1">
          <div className="rounded-3xl bg-white/70 p-6 shadow-soft backdrop-blur">
            <Topbar
              title={title}
              subtitle={subtitle}
              onDownloadSample={() => {
                window.open('/sample_customers.csv', '_blank');
              }}
            />

            <div className="mt-6">
              {tab === 'upload' && <UploadPanel ctx={ctx} />}
              {tab === 'rules' && <RulesPanel ctx={ctx} />}
              {tab === 'simulate' && <SimulatorPanel ctx={ctx} />}
              {tab === 'logs' && <LogsPanel ctx={ctx} />}
              {tab === 'settings' && <SettingsPanel ctx={ctx} />}
            </div>
          </div>

          <div className="mt-4 text-xs text-slate-500">
            Tip: This is a simulator — it generates safe, deterministic messages and intentionally injects delivery failures to mimic enterprise conditions.
          </div>
        </main>
      </div>
    </div>
  );
}
