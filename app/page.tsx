import { Dashboard } from '@/components/Dashboard';

export default function Page() {
  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-6">
        {/* your existing dashboard */}
        <Dashboard />
      </div>
    </div>
  );
}

