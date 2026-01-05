'use client';

import { useEffect, useMemo, useState } from 'react';
import Papa from 'papaparse';
import { Download, UploadCloud } from 'lucide-react';
import type { Customer } from '@/lib/types';
import type { DashboardCtx } from '@/lib/uiContext';
import { Button } from '@/components/ui/Button';


// If you still want uuid, keep it. Otherwise we use crypto.randomUUID() (recommended).
// import { v4 as uuidv4 } from 'uuid';

function makeId(): string {
  // Browser-safe UUID
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `id_${Math.random().toString(16).slice(2)}_${Date.now().toString(16)}`;
}

function toNumber(x: any): number | undefined {
  if (x == null || x === '') return undefined;
  const n = Number(x);
  return Number.isFinite(n) ? n : undefined;
}

function normalizeKey(k: string): string {
  return k.trim().toLowerCase().replace(/\s+/g, '');
}

function pick(r: Record<string, string>, ...keys: string[]): string | undefined {
  const map: Record<string, string> = {};
  for (const k of Object.keys(r)) map[normalizeKey(k)] = r[k];
  for (const k of keys) {
    const v = map[normalizeKey(k)];
    if (v != null) return v;
  }
  return undefined;
}

export function UploadPanel({ ctx }: { ctx: DashboardCtx }) {
  const [hydrated, setHydrated] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [raw, setRaw] = useState<string>('');

  const { customers, setCustomers } = ctx;

  useEffect(() => {
    setHydrated(true);
  }, []);

  const preview = useMemo(() => customers.slice(0, 8), [customers]);

  async function loadSample() {
    try {
      const res = await fetch('/sample_customers.csv');
      const text = await res.text();
      setRaw(text);
      setError(null);
    } catch {
      setError('Failed to load sample CSV.');
    }
  }

  function parseCSV(text: string) {
    setError(null);

    const parsed = Papa.parse<Record<string, string>>(text, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (h) => h.trim(),
    });

    if (parsed.errors?.length) {
      setError(parsed.errors[0].message);
      return;
    }

    const rows = (parsed.data ?? []).filter((r) => Object.keys(r || {}).length > 0);

    const out: Customer[] = rows.map((r, idx) => {
      const name = (pick(r, 'name', 'full_name', 'customer_name') ?? '').trim();

      const preferred = (pick(r, 'preferredChannel', 'preferred_channel', 'channel') ?? '').trim().toLowerCase();
      const preferredChannel =
        preferred === 'voice' || preferred === 'sms' || preferred === 'email'
          ? (preferred as any)
          : undefined;

      return {
        id: makeId(),
        name: name || `Customer ${idx + 1}`,
        email: (pick(r, 'email') ?? '').trim() || undefined,
        phone: (pick(r, 'phone', 'phone_number') ?? '').trim() || undefined,
        state: (pick(r, 'state') ?? '').trim() || undefined,
        accountType: (pick(r, 'accountType', 'account_type') ?? '').trim() || undefined,
        overdueDays: toNumber(pick(r, 'overdueDays', 'days_past_due', 'dayspastdue')),
        balance: toNumber(pick(r, 'balance', 'balance_usd', 'amount_due', 'amountdue')),
        preferredChannel,
      };
    });

    setCustomers(out);
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="rounded-2xl bg-white shadow-soft border border-slate-200 p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold">Customer dataset</h2>
            <p className="text-sm text-slate-600">
              Upload a CSV or paste rows. We’ll simulate outreach decisions per customer.
            </p>
          </div>
          <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={loadSample} type="button">
          <Download className="h-4 w-4" /> Sample
          </Button>
          </div>
        </div>

        <div className="mt-4">
          <label className="text-sm font-medium">Paste CSV (header required)</label>
          <textarea
            value={raw}
            onChange={(e) => setRaw(e.target.value)}
            placeholder="name,email,phone,state,accountType,overdueDays,balance,preferredChannel\n..."
            className="mt-2 w-full h-48 rounded-xl border border-slate-200 p-3 font-mono text-xs focus:outline-none focus:ring-2 focus:ring-slate-300"
          />
          <div className="mt-3 flex items-center gap-3">
          <Button onClick={() => parseCSV(raw)} type="button" disabled={!raw.trim()}>
           <UploadCloud className="h-4 w-4" /> Parse & load
          </Button>
            {error && <span className="text-sm text-red-600">{error}</span>}
          </div>

          <div className="mt-4 text-xs text-slate-600">
            Expected columns: <span className="font-mono">name</span> (required), plus optional{' '}
            <span className="font-mono">email, phone, state, accountType, overdueDays, balance, preferredChannel</span>.
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-white shadow-soft border border-slate-200 p-5">
        <h2 className="text-lg font-semibold">Loaded customers</h2>
        <p className="text-sm text-slate-600">
          Preview of your dataset (first {hydrated ? preview.length : 0} rows).
        </p>

        <div className="mt-4 overflow-auto rounded-xl border border-slate-200">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="text-left px-3 py-2">Name</th>
                <th className="text-left px-3 py-2">State</th>
                <th className="text-left px-3 py-2">Overdue</th>
                <th className="text-left px-3 py-2">Channel</th>
              </tr>
            </thead>
            <tbody>
              {(hydrated ? preview : []).map((c) => (
                <tr key={c.id} className="border-t border-slate-100">
                  <td className="px-3 py-2 font-medium">{c.name}</td>
                  <td className="px-3 py-2">{c.state ?? '—'}</td>
                  <td className="px-3 py-2">{c.overdueDays ?? '—'}</td>
                  <td className="px-3 py-2">{c.preferredChannel ?? 'auto'}</td>
                </tr>
              ))}

              {hydrated && customers.length === 0 && (
                <tr>
                  <td className="px-3 py-10 text-center text-slate-500" colSpan={4}>
                    No customers yet — load the sample or paste a CSV.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex items-center justify-between">
          <div className="text-sm text-slate-600">
            Total loaded:{' '}
            <span className="font-semibold text-slate-900">{hydrated ? customers.length : 0}</span>
          </div>
        <Button variant="secondary" onClick={() => setCustomers([])} type="button">
          Clear
        </Button>

        </div>
      </div>
    </div>
  );
}
