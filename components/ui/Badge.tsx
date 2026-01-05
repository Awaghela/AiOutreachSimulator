import clsx from 'clsx';

export function Badge({
  children,
  tone = 'neutral',
}: {
  children: React.ReactNode;
  tone?: 'neutral' | 'good' | 'warn' | 'bad';
}) {
  return (
    <span
      className={clsx(
        'inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium border',
        tone === 'neutral' && 'bg-slate-50 border-slate-200 text-slate-700',
        tone === 'good' && 'bg-emerald-50 border-emerald-200 text-emerald-700',
        tone === 'warn' && 'bg-amber-50 border-amber-200 text-amber-700',
        tone === 'bad' && 'bg-red-50 border-red-200 text-red-700'
      )}
    >
      {children}
    </span>
  );
}
