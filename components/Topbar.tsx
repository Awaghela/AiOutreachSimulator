'use client';

import React from 'react';
import { Download, Sparkles } from 'lucide-react';

export function Topbar({ title, subtitle, onDownloadSample }: { title: string; subtitle: string; onDownloadSample: () => void }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5" />
          <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
        </div>
        <p className="text-sm text-slate-600 mt-1">{subtitle}</p>
      </div>
      <button
        onClick={onDownloadSample}
        className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-medium shadow-soft ring-1 ring-slate-200 hover:shadow">
        <Download className="h-4 w-4" />
        Download sample CSV + rules
      </button>
    </div>
  );
}
