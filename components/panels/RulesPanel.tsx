'use client';

import React, { useMemo, useState } from 'react';
import { ShieldCheck, Braces, Sliders } from 'lucide-react';
import type { ComplianceRules } from '@/lib/types';
import type { DashboardCtx } from '@/lib/uiContext';
export function RulesPanel({ ctx }: { ctx: DashboardCtx }) {
  const { rules, setRules: onChange } = ctx;
  const [mode, setMode] = useState<'form' | 'json'>('form');
  const [json, setJson] = useState(() => JSON.stringify(rules, null, 2));

  const normalized = useMemo(() => {
    const start = rules.contactWindowLocal.start || '09:00';
    const end = rules.contactWindowLocal.end || '20:00';
    return { start, end };
  }, [rules.contactWindowLocal.end, rules.contactWindowLocal.start]);

  const applyJSON = () => {
    try {
      const parsed = JSON.parse(json);
      onChange(parsed);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5" />
          <h2 className="text-lg font-semibold">Compliance Rules</h2>
        </div>
        <div className="flex rounded-xl bg-white shadow-soft overflow-hidden">
          <button
            className={`px-3 py-2 text-sm flex items-center gap-2 ${mode === 'form' ? 'bg-slate-900 text-white' : 'text-slate-700'}`}
            onClick={() => setMode('form')}
          >
            <Sliders className="h-4 w-4" /> Form
          </button>
          <button
            className={`px-3 py-2 text-sm flex items-center gap-2 ${mode === 'json' ? 'bg-slate-900 text-white' : 'text-slate-700'}`}
            onClick={() => setMode('json')}
          >
            <Braces className="h-4 w-4" /> JSON
          </button>
        </div>
      </div>

      {mode === 'form' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-white shadow-soft rounded-2xl p-4">
            <h3 className="font-semibold">Contact policy</h3>
            <p className="text-sm text-slate-600 mt-1">Guardrails that block outreach and enforce outreach windows.</p>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <label className="text-sm">
                Window start
                <input
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                  type="time"
                  value={normalized.start}
                  onChange={(e) => onChange({ ...rules, contactWindowLocal: { ...rules.contactWindowLocal, start: e.target.value } })}
                />
              </label>
              <label className="text-sm">
                Window end
                <input
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                  type="time"
                  value={normalized.end}
                  onChange={(e) => onChange({ ...rules, contactWindowLocal: { ...rules.contactWindowLocal, end: e.target.value } })}
                />
              </label>
            </div>

            <div className="mt-3">
              <label className="text-sm">
                Max touches per day
                <input
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                  type="number"
                  min={0}
                  value={rules.maxTouchesPerDay}
                  onChange={(e) => onChange({ ...rules, maxTouchesPerDay: Number(e.target.value) })}
                />
              </label>
            </div>

            <div className="mt-3">
              <label className="text-sm">
                Do-not-contact states (comma separated)
                <input
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                  value={rules.doNotContactStates.join(', ')}
                  onChange={(e) => onChange({ ...rules, doNotContactStates: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) })}
                />
              </label>
            </div>
          </div>

          <div className="bg-white shadow-soft rounded-2xl p-4">
            <h3 className="font-semibold">Channels & disclosures</h3>
            <p className="text-sm text-slate-600 mt-1">Enable channels and enforce required disclosures and opt-out language.</p>

            <div className="mt-4 grid grid-cols-1 gap-2">
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={rules.allowVoice} onChange={(e) => onChange({ ...rules, allowVoice: e.target.checked })} />
                Voice calls
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={rules.allowSms} onChange={(e) => onChange({ ...rules, allowSms: e.target.checked })} />
                SMS
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={rules.allowEmail} onChange={(e) => onChange({ ...rules, allowEmail: e.target.checked })} />
                Email
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={rules.requireOptOutLineForSMS}
                  onChange={(e) => onChange({ ...rules, requireOptOutLineForSMS: e.target.checked })}
                />
                Require STOP opt-out line for SMS
              </label>
            </div>

            <div className="mt-3">
              <label className="text-sm">
                Escalate when overdue days ≥
                <input
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                  type="number"
                  min={0}
                  value={rules.escalateIfOverdueDaysAtLeast}
                  onChange={(e) => onChange({ ...rules, escalateIfOverdueDaysAtLeast: Number(e.target.value) })}
                />
              </label>
            </div>

            <div className="mt-3">
              <label className="text-sm">
                Required disclosure
                <textarea
                  className="mt-1 w-full min-h-[90px] rounded-xl border border-slate-200 px-3 py-2"
                  value={rules.requiredDisclosure}
                  onChange={(e) => onChange({ ...rules, requiredDisclosure: e.target.value })}
                />
              </label>
            </div>
          </div>

          <div className="bg-white shadow-soft rounded-2xl p-4 lg:col-span-2">
            <h3 className="font-semibold">Forbidden phrases</h3>
            <p className="text-sm text-slate-600 mt-1">If a generated message contains any of these, the simulator flags it.</p>
            <input
              className="mt-3 w-full rounded-xl border border-slate-200 px-3 py-2"
              value={rules.forbiddenPhrases.join(', ')}
              onChange={(e) => onChange({ ...rules, forbiddenPhrases: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) })}
              placeholder="lawsuit, arrest, threaten ..."
            />
          </div>
        </div>
      ) : (
        <div className="bg-white shadow-soft rounded-2xl p-4">
          <p className="text-sm text-slate-600">Edit rules as JSON (advanced).</p>
          <textarea
            className="mt-3 w-full min-h-[360px] font-mono text-sm rounded-xl border border-slate-200 px-3 py-2"
            value={json}
            onChange={(e) => setJson(e.target.value)}
          />
          <div className="mt-3 flex items-center gap-2">
            <button className="rounded-xl bg-slate-900 text-white px-4 py-2" onClick={applyJSON}>
              Apply JSON
            </button>
            <button className="rounded-xl bg-white border border-slate-200 px-4 py-2" onClick={() => setJson(JSON.stringify(rules, null, 2))}>
              Reset
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
