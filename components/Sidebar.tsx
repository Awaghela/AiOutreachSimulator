'use client';

import React from 'react';
import { Database, ShieldCheck, PlayCircle, ScrollText, Settings2 } from 'lucide-react';
import clsx from 'clsx';

export type TabKey = 'upload' | 'rules' | 'simulate' | 'logs' | 'settings';

export function Sidebar({ tab, onChange }: { tab: TabKey; onChange: (t: TabKey) => void }) {
  const items: Array<{ key: TabKey; label: string; icon: React.ReactNode; desc: string }> = [
    { key: 'upload', label: 'Customers', icon: <Database size={18} />, desc: 'Import & preview data' },
    { key: 'rules', label: 'Compliance', icon: <ShieldCheck size={18} />, desc: 'Guardrails & policies' },
    { key: 'simulate', label: 'Simulator', icon: <PlayCircle size={18} />, desc: 'Generate outreach runs' },
    { key: 'logs', label: 'Audit Log', icon: <ScrollText size={18} />, desc: 'Traceability & exports' },
    { key: 'settings', label: 'Settings', icon: <Settings2 size={18} />, desc: 'Company & templates' }
  ];

  return (
    <aside className="w-[280px] shrink-0 border-r border-slate-200 bg-white/70 backdrop-blur supports-[backdrop-filter]:bg-white/50">
      <div className="p-5">
        <div className="rounded-2xl bg-slate-900 text-white p-4 shadow-soft">
          <div className="text-sm opacity-80">AI Enterprise</div>
          <div className="text-xl font-semibold tracking-tight">Outreach Simulator</div>
          <div className="text-xs opacity-70 mt-1">Compliance-first messaging + audit trails</div>
        </div>
      </div>

      <nav className="px-3 pb-4">
        {items.map((it) => (
          <button
            key={it.key}
            onClick={() => onChange(it.key)}
            className={clsx(
              'w-full text-left rounded-xl p-3 mb-2 transition border',
              tab === it.key
                ? 'bg-slate-900 text-white border-slate-900 shadow-soft'
                : 'bg-white hover:bg-slate-50 border-slate-200'
            )}
          >
            <div className="flex items-start gap-3">
              <div className={clsx('mt-0.5', tab === it.key ? 'text-white' : 'text-slate-700')}>{it.icon}</div>
              <div>
                <div className="font-medium leading-none">{it.label}</div>
                <div className={clsx('text-xs mt-1', tab === it.key ? 'text-white/70' : 'text-slate-500')}>
                  {it.desc}
                </div>
              </div>
            </div>
          </button>
        ))}
      </nav>

      <div className="px-5 pb-5">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
          Tip: start with the sample CSV and tweak rules to see what gets blocked.
        </div>
      </div>
    </aside>
  );
}
