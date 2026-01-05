'use client';

import { useMemo, useState } from 'react';
import { PlayCircle } from 'lucide-react';
import type { SimulationResponse, OutreachAttempt } from '@/lib/types';
import type { DashboardCtx } from '@/lib/uiContext';
import { AttemptsTable } from '@/components/tables/AttemptsTable';
import { StatCard } from '@/components/ui/StatCard';

export function SimulatorPanel({ ctx }: { ctx: DashboardCtx }) {
  const { customers, rules, lastSim, setLastSim, pushHistory, company } = ctx;

  const [tone, setTone] = useState<'polite' | 'neutral' | 'firm'>('polite');
  const [purpose, setPurpose] = useState<'collections' | 'verification' | 'followup'>('collections');
  const [companyName, setCompanyName] = useState(company.company);
  const [touchesSoFarToday, setTouchesSoFarToday] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // If AttemptsTable requires onSelect, provide it (even if you don’t use it yet)
  const [selectedAttempt, setSelectedAttempt] = useState<OutreachAttempt | null>(null);

  const hasCustomers = customers.length > 0;
  const metrics = lastSim?.metrics;

  const flagsList = useMemo(() => {
    if (!metrics) return [] as Array<[string, number]>;
    return Object.entries(metrics.flags)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
  }, [metrics]);

  async function runSimulation() {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customers,
          rules,
          scenario: {
            tone,
            purpose,
            companyName,
            touchesSoFarToday,
          },
        }),
      });

      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j?.error ?? `Request failed (${res.status})`);
      }

      const data = (await res.json()) as SimulationResponse;
      setLastSim(data);
      pushHistory(data);
      setSelectedAttempt(null);
    } catch (e: any) {
      setError(e?.message ?? 'Failed to run simulation');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Scenario */}
      <div className="rounded-2xl bg-white shadow-soft p-6 border border-slate-200">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-lg font-semibold">Scenario</div>
            <div className="mt-1 text-sm text-slate-600">
              Configure the run context (tone + purpose) and simulate delivery + compliance outcomes.
            </div>
          </div>

          <button
            onClick={runSimulation}
            disabled={!hasCustomers || loading}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
            type="button"
          >
            <PlayCircle className="h-4 w-4" />
            {loading ? 'Running…' : 'Run Simulation'}
          </button>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-4">
          <div>
            <label className="text-xs text-slate-500">Tone</label>
            <select
              value={tone}
              onChange={(e) => setTone(e.target.value as any)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
            >
              <option value="polite">Polite</option>
              <option value="neutral">Neutral</option>
              <option value="firm">Firm</option>
            </select>
          </div>

          <div>
            <label className="text-xs text-slate-500">Purpose</label>
            <select
              value={purpose}
              onChange={(e) => setPurpose(e.target.value as any)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
            >
              <option value="collections">Collections</option>
              <option value="verification">Verification</option>
              <option value="followup">Follow-up</option>
            </select>
          </div>

          <div>
            <label className="text-xs text-slate-500">Company name</label>
            <input
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="text-xs text-slate-500">Touches so far today</label>
            <input
              type="number"
              min={0}
              value={touchesSoFarToday}
              onChange={(e) => setTouchesSoFarToday(parseInt(e.target.value || '0', 10))}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
            />
          </div>
        </div>

        {!hasCustomers && (
          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
            Add customers in <span className="font-semibold">Customer Intake</span> before running.
          </div>
        )}
      </div>

      {/* Results */}
      {lastSim && metrics && (
        <>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
              <div>
                <div className="text-sm font-semibold text-slate-900">Run complete</div>
                <div className="text-xs text-slate-500">
                  Run time: {new Date(lastSim.nowISO).toLocaleString()}
                </div>
              </div>
              <div className="text-sm text-slate-700">
                Sent <span className="font-semibold">{metrics.sent}</span> · Blocked{' '}
                <span className="font-semibold">{metrics.blocked}</span> · Escalations{' '}
                <span className="font-semibold">{metrics.escalations}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard label="Total" value={metrics.total} />
            <StatCard label="Sent" value={metrics.sent} />
            <StatCard label="Blocked" value={metrics.blocked} />
            <StatCard label="Escalations" value={metrics.escalations} />
          </div>

          {flagsList.length > 0 && (
            <div className="rounded-2xl bg-white shadow-soft p-6 border border-slate-200">
              <div className="text-sm font-semibold">Guardrail flags (top)</div>
              <div className="mt-3 flex flex-wrap gap-2">
                {flagsList.map(([k, v]) => (
                  <span key={k} className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-700">
                    {k} · {v}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="rounded-2xl bg-white shadow-soft p-6 border border-slate-200">
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-semibold">Attempts</div>
                <div className="mt-1 text-xs text-slate-500">Click a row to inspect (drawer optional).</div>
              </div>
              <div className="text-xs text-slate-500">Customers: {customers.length}</div>
            </div>

            <div className="mt-4">
              <AttemptsTable attempts={lastSim.attempts} onSelect={setSelectedAttempt} />
            </div>
          </div>
        </>
      )}

      {/* Optional: if you don’t want drawer yet, keep state and ignore it */}
      {selectedAttempt ? null : null}
    </div>
  );
}
