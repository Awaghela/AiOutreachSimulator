'use client';

import React from 'react';
import { Building2, Mail, Phone, User } from 'lucide-react';
import type { DashboardCtx } from '@/lib/uiContext';

export function SettingsPanel({ ctx }: { ctx: DashboardCtx }) {
  const { company, setCompany } = ctx;

  return (
    <div className="grid gap-6">
      <div className="rounded-2xl bg-white shadow-soft p-6">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
          <Building2 className="h-4 w-4" /> Sender identity
        </div>
        <p className="mt-1 text-xs text-slate-500">
          These settings are used in the simulated messages (to mimic a customer-specific deployment).
        </p>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <label className="grid gap-1 text-sm">
            <span className="text-slate-600">Company name</span>
            <input
              value={company.company}
              onChange={(e) => setCompany({ ...company, company: e.target.value })}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 outline-none focus:border-slate-400"
              placeholder="Acme Financial"
            />
          </label>

          <label className="grid gap-1 text-sm">
            <span className="text-slate-600 flex items-center gap-2"><User className="h-4 w-4" /> Sender name</span>
            <input
              value={company.senderName}
              onChange={(e) => setCompany({ ...company, senderName: e.target.value })}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 outline-none focus:border-slate-400"
              placeholder="Customer Support"
            />
          </label>

          <label className="grid gap-1 text-sm">
            <span className="text-slate-600 flex items-center gap-2"><Phone className="h-4 w-4" /> Callback phone</span>
            <input
              value={company.phoneCallback}
              onChange={(e) => setCompany({ ...company, phoneCallback: e.target.value })}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 outline-none focus:border-slate-400"
              placeholder="+1 (800) 555-0100"
            />
          </label>

          <label className="grid gap-1 text-sm">
            <span className="text-slate-600 flex items-center gap-2"><Mail className="h-4 w-4" /> From email</span>
            <input
              value={company.emailFrom}
              onChange={(e) => setCompany({ ...company, emailFrom: e.target.value })}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 outline-none focus:border-slate-400"
              placeholder="support@company.com"
            />
          </label>
        </div>
      </div>

      <div className="rounded-2xl bg-white shadow-soft p-6">
        <div className="text-sm font-semibold text-slate-800">Demo tips</div>
        <ul className="mt-3 space-y-2 text-sm text-slate-600 list-disc pl-5">
          <li>Set do-not-contact states (e.g., NY) and watch attempts become <b>blocked</b>.</li>
          <li>Add forbidden phrases (e.g., “lawsuit”) and see <b>guardrail flags</b> trigger.</li>
          <li>Increase touches-so-far-today to exceed max touches/day and create policy failures.</li>
        </ul>
      </div>
    </div>
  );
}
