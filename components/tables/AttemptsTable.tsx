'use client';

import React, { useMemo, useState } from 'react';
import { Search, ExternalLink } from 'lucide-react';
import clsx from 'clsx';
import type { OutreachAttempt } from '@/lib/types';

function Badge({ children, kind }: { children: React.ReactNode; kind: 'green' | 'yellow' | 'red' | 'slate' }) {
  const cls = kind === 'green'
    ? 'bg-emerald-50 text-emerald-700 ring-emerald-100'
    : kind === 'yellow'
    ? 'bg-amber-50 text-amber-700 ring-amber-100'
    : kind === 'red'
    ? 'bg-rose-50 text-rose-700 ring-rose-100'
    : 'bg-slate-100 text-slate-700 ring-slate-200';
  return <span className={clsx('inline-flex items-center rounded-full px-2 py-0.5 text-xs ring-1', cls)}>{children}</span>;
}

export function AttemptsTable({ attempts, onSelect }: { attempts: OutreachAttempt[]; onSelect: (a: OutreachAttempt) => void }) {
  const [q, setQ] = useState('');
  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return attempts;
    return attempts.filter((a) => {
      const c = a.customerSnapshot;
      return (
        a.status.toLowerCase().includes(needle) ||
        (a.channel ?? '').toLowerCase().includes(needle) ||
        (c.name ?? '').toLowerCase().includes(needle) ||
        (c.state ?? '').toLowerCase().includes(needle) ||
        (c.accountType ?? '').toLowerCase().includes(needle)
      );
    });
  }, [attempts, q]);

  return (
    <div className="rounded-2xl bg-white shadow-soft ring-1 ring-slate-200">
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 p-4">
        <div>
          <div className="text-sm font-semibold">Attempts</div>
          <div className="text-xs text-slate-500">Click a row to inspect message + compliance hits.</div>
        </div>
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by name, state, channel, status…"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm outline-none focus:bg-white focus:ring-2 focus:ring-slate-200"
          />
        </div>
      </div>

      <div className="overflow-auto">
        <table className="min-w-[900px] w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-slate-500">
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">State</th>
              <th className="px-4 py-3">Overdue</th>
              <th className="px-4 py-3">Channel</th>
              <th className="px-4 py-3">Outcome</th>
              <th className="px-4 py-3">Guardrails</th>
              <th className="px-4 py-3">Details</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((a) => {
              const c = a.customerSnapshot;
              const kind = a.status === 'sent' ? 'green' : a.status === 'queued' ? 'yellow' : a.status === 'failed' ? 'red' : 'slate';
              return (
                <tr
                  key={a.id}
                  onClick={() => onSelect(a)}
                  className="cursor-pointer border-t border-slate-100 hover:bg-slate-50"
                >
                  <td className="px-4 py-3">
                    <div className="font-medium">{c.name}</div>
                    <div className="text-xs text-slate-500">{c.accountType ?? 'Account'}</div>
                  </td>
                  <td className="px-4 py-3">{c.state ?? '—'}</td>
                  <td className="px-4 py-3">{c.overdueDays ?? '—'}{typeof c.overdueDays === 'number' ? 'd' : ''}</td>
                  <td className="px-4 py-3">{a.channel ?? '—'}</td>
                  <td className="px-4 py-3"><Badge kind={kind}>{a.status}</Badge></td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {(a.guardrailFlags ?? []).slice(0, 3).map((f) => (
                        <span key={f} className="rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-700">{f}</span>
                      ))}
                      {(a.guardrailFlags ?? []).length > 3 ? (
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-700">+{(a.guardrailFlags ?? []).length - 3}</span>
                      ) : null}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-500">
                    <div className="flex items-center gap-1">
                      <ExternalLink className="h-4 w-4" />
                      <span className="text-xs">Inspect</span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between p-4 text-xs text-slate-500">
        <div>{filtered.length} shown</div>
        <div>Audit-friendly deterministic logic + simulated delivery failures.</div>
      </div>
    </div>
  );
}
