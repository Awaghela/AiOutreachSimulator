'use client';

import { useMemo, useState } from 'react';
import { Download, Trash2 } from 'lucide-react';
import type { DashboardCtx } from '@/lib/uiContext';
import type { OutreachAttempt } from '@/lib/types';
import { AttemptsTable } from '@/components/tables/AttemptsTable';
import { Badge } from '@/components/ui/Badge';

function downloadText(filename: string, text: string, mime = 'text/plain') {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function toCSV(rows: any[]) {
  if (rows.length === 0) return '';
  const headers = Object.keys(rows[0]);
  const escape = (v: any) => {
    const s = String(v ?? '');
    if (/[",\n]/.test(s)) return '"' + s.replaceAll('"', '""') + '"';
    return s;
  };
  return [headers.join(','), ...rows.map((r) => headers.map((h) => escape(r[h])).join(','))].join('\n');
}

function statusTone(a: OutreachAttempt): 'neutral' | 'good' | 'warn' | 'bad' {
  if (!a.allowed) return 'bad';
  if (a.status === 'sent') return 'good';
  if (a.status === 'queued') return 'warn';
  if (a.status === 'failed') return 'bad';
  return 'neutral';
}

function statusLabel(a: OutreachAttempt): string {
  if (!a.allowed) return 'BLOCKED';
  return (a.status ?? 'unknown').toUpperCase();
}

export function LogsPanel({ ctx }: { ctx: DashboardCtx }) {
  const { lastSim, history, clearHistory } = ctx;

  // Step 5: allow selecting which run to inspect
  const runs = useMemo(() => {
    const all = [...history];
    // ensure lastSim is included even if history is empty
    if (lastSim && !all.some((r) => r.nowISO === lastSim.nowISO)) all.unshift(lastSim);
    return all;
  }, [history, lastSim]);

  const [runIndex, setRunIndex] = useState(0);

  const selectedRun = runs[runIndex] ?? null;

  // Step 5: search + filter
  const [q, setQ] = useState('');
  const [status, setStatus] = useState<'all' | 'sent' | 'blocked' | 'failed' | 'queued'>('all');

  // Step 6: row-click drawer selection
  const [selectedAttempt, setSelectedAttempt] = useState<OutreachAttempt | null>(null);

  const attempts = selectedRun?.attempts ?? [];

  const filteredAttempts = useMemo(() => {
    const qq = q.trim().toLowerCase();

    return attempts.filter((a) => {
      const c = a.customerSnapshot;

      const matchesQ =
        !qq ||
        (c?.name ?? '').toLowerCase().includes(qq) ||
        (c?.email ?? '').toLowerCase().includes(qq) ||
        (c?.state ?? '').toLowerCase().includes(qq) ||
        (a.channel ?? '').toLowerCase().includes(qq) ||
        (a.status ?? '').toLowerCase().includes(qq) ||
        (a.guardrailFlags ?? []).join(' ').toLowerCase().includes(qq) ||
        (a.complianceReasons ?? []).join(' ').toLowerCase().includes(qq);

      const matchesStatus =
        status === 'all'
          ? true
          : status === 'blocked'
            ? !a.allowed
            : a.status === status;

      return matchesQ && matchesStatus;
    });
  }, [attempts, q, status]);

  const metrics = selectedRun?.metrics;

  return (
    <div className="space-y-4">
      {/* Header + exports */}
      <div className="bg-white rounded-2xl shadow-soft p-6 border border-slate-200">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <div className="text-sm font-semibold">Audit Logs</div>
            <div className="text-xs text-slate-500">
              Review past runs, filter attempts, and export evidence-ready logs.
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm hover:bg-slate-50"
              type="button"
              onClick={() => {
                const blob = { lastRun: lastSim, history };
                downloadText('outreach_audit_logs.json', JSON.stringify(blob, null, 2), 'application/json');
              }}
            >
              <Download className="h-4 w-4" /> Export JSON
            </button>

            <button
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm hover:bg-slate-50"
              type="button"
              onClick={() => {
                const base = (selectedRun?.attempts ?? []).map((a) => ({
                  id: a.id,
                  customerId: a.customerId,
                  name: a.customerSnapshot.name,
                  email: a.customerSnapshot.email ?? '',
                  state: a.customerSnapshot.state ?? '',
                  overdueDays: a.customerSnapshot.overdueDays ?? '',
                  balance: a.customerSnapshot.balance ?? '',
                  channel: a.channel ?? '',
                  status: a.status ?? '',
                  allowed: a.allowed,
                  flags: (a.guardrailFlags ?? []).join('|'),
                  reasons: (a.complianceReasons ?? []).join('|'),
                  createdAt: a.createdAt,
                }));
                downloadText('outreach_selected_run.csv', toCSV(base), 'text/csv');
              }}
              disabled={!selectedRun}
              title={!selectedRun ? 'No run selected' : 'Export selected run'}
            >
              <Download className="h-4 w-4" /> Export CSV (selected run)
            </button>

            <button
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm hover:bg-slate-50"
              type="button"
              onClick={() => {
                clearHistory();
                setRunIndex(0);
                setSelectedAttempt(null);
              }}
              title="Clears local saved runs"
            >
              <Trash2 className="h-4 w-4" /> Clear
            </button>
          </div>
        </div>

        {/* Run selector + summary chips */}
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <div className="md:col-span-2">
            <label className="text-xs text-slate-500">Select run</label>
            <select
              value={runIndex}
              onChange={(e) => {
                setRunIndex(parseInt(e.target.value, 10));
                setSelectedAttempt(null);
              }}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
              disabled={runs.length === 0}
            >
              {runs.length === 0 ? (
                <option value={0}>No runs yet</option>
              ) : (
                runs.map((r, idx) => (
                  <option key={`${r.nowISO}-${idx}`} value={idx}>
                    {new Date(r.nowISO).toLocaleString()} — Total {r.metrics.total}, Sent {r.metrics.sent}, Blocked {r.metrics.blocked}
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="text-xs text-slate-500">Run summary</div>
            {metrics ? (
              <div className="mt-2 flex flex-wrap gap-2 text-xs">
                <span className="rounded-full bg-white px-2 py-1 border border-slate-200">Total: {metrics.total}</span>
                <span className="rounded-full bg-white px-2 py-1 border border-slate-200">Sent: {metrics.sent}</span>
                <span className="rounded-full bg-white px-2 py-1 border border-slate-200">Queued: {metrics.queued}</span>
                <span className="rounded-full bg-white px-2 py-1 border border-slate-200">Failed: {metrics.failed}</span>
                <span className="rounded-full bg-white px-2 py-1 border border-slate-200">Blocked: {metrics.blocked}</span>
              </div>
            ) : (
              <div className="mt-2 text-sm text-slate-600">No run selected.</div>
            )}
          </div>
        </div>
      </div>

      {/* Attempts (Step 5 + Step 7) */}
      {selectedRun ? (
        <div className="bg-white rounded-2xl shadow-soft p-6 border border-slate-200">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="text-sm font-semibold">Attempts</div>
              <div className="mt-1 text-xs text-slate-500">
                Filter by name/email/state/status/channel/flags/reasons. Click a row to inspect details.
              </div>
            </div>

            {/* Search + Status filter */}
            <div className="flex flex-col md:flex-row gap-2 md:items-center">
              <input
                className="w-full md:w-80 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                placeholder="Search (name, email, state, flags)…"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
              <div className="flex gap-2 flex-wrap">
                {(['all', 'sent', 'blocked', 'failed', 'queued'] as const).map((s) => (
                  <button
                    key={s}
                    onClick={() => setStatus(s)}
                    type="button"
                    className={`rounded-xl px-3 py-2 text-sm border ${
                      status === s
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {s.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Small badge summary */}
          <div className="mt-4 flex flex-wrap gap-2">
            <Badge tone="neutral">Showing {filteredAttempts.length} of {attempts.length}</Badge>
            {metrics && <Badge tone="good">Sent {metrics.sent}</Badge>}
            {metrics && <Badge tone="bad">Blocked {metrics.blocked}</Badge>}
            {metrics && <Badge tone="bad">Failed {metrics.failed}</Badge>}
            {metrics && <Badge tone="warn">Queued {metrics.queued}</Badge>}
          </div>

          <div className="mt-4">
            {/* Pass onSelect to satisfy TS and enable drawer */}
            <AttemptsTable attempts={filteredAttempts} onSelect={setSelectedAttempt} />
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-soft p-6 border border-slate-200 text-sm text-slate-600">
          No run yet. Go to <span className="font-semibold">Simulate Outreach</span> to generate an audit log.
        </div>
      )}

      {/* Step 6: Details drawer */}
      {selectedAttempt && (
        <div className="fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/30" onClick={() => setSelectedAttempt(null)} />

          <div className="absolute right-0 top-0 h-full w-full max-w-lg bg-white shadow-xl p-5 overflow-auto">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-lg font-semibold">{selectedAttempt.customerSnapshot?.name ?? 'Customer'}</div>
                <div className="text-sm text-slate-600">
                  {selectedAttempt.customerSnapshot?.email ?? '—'} • {selectedAttempt.customerSnapshot?.state ?? '—'}
                </div>
              </div>
              <button
                className="rounded-lg px-2 py-1 text-slate-500 hover:text-slate-900 hover:bg-slate-100"
                onClick={() => setSelectedAttempt(null)}
                type="button"
              >
                ✕
              </button>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <Badge tone={statusTone(selectedAttempt)}>{statusLabel(selectedAttempt)}</Badge>
              <Badge tone="neutral">Channel: {selectedAttempt.channel ?? '—'}</Badge>
              <Badge tone="neutral">Overdue: {selectedAttempt.customerSnapshot?.overdueDays ?? '—'}</Badge>
              <Badge tone="neutral">Balance: {selectedAttempt.customerSnapshot?.balance ?? '—'}</Badge>
            </div>

            <div className="mt-5 space-y-4">
              <div className="rounded-2xl border border-slate-200 p-4">
                <div className="text-xs text-slate-500">Compliance reasons</div>
                {selectedAttempt.complianceReasons?.length ? (
                  <ul className="mt-2 list-disc pl-5 text-sm text-slate-700">
                    {selectedAttempt.complianceReasons.map((r, i) => (
                      <li key={i}>{r}</li>
                    ))}
                  </ul>
                ) : (
                  <div className="mt-2 text-sm text-slate-600">—</div>
                )}
              </div>

              <div className="rounded-2xl border border-slate-200 p-4">
                <div className="text-xs text-slate-500">Guardrail flags</div>
                {selectedAttempt.guardrailFlags?.length ? (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {selectedAttempt.guardrailFlags.map((f, i) => (
                      <span key={i} className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-700">
                        {f}
                      </span>
                    ))}
                  </div>
                ) : (
                  <div className="mt-2 text-sm text-slate-600">—</div>
                )}
              </div>

              <div className="rounded-2xl border border-slate-200 p-4">
                <div className="text-xs text-slate-500">Generated message</div>
                <pre className="mt-2 whitespace-pre-wrap text-sm text-slate-900">
                  {selectedAttempt.message ?? '—'}
                </pre>
              </div>

              <div className="rounded-2xl border border-slate-200 p-4">
                <div className="text-xs text-slate-500">Raw metadata</div>
                <pre className="mt-2 whitespace-pre-wrap text-xs text-slate-700">
                  {JSON.stringify(
                    {
                      id: selectedAttempt.id,
                      customerId: selectedAttempt.customerId,
                      status: selectedAttempt.status,
                      statusDetail: selectedAttempt.statusDetail,
                      createdAt: selectedAttempt.createdAt,
                    },
                    null,
                    2
                  )}
                </pre>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
