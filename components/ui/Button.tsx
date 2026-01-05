'use client';

import clsx from 'clsx';
import type { ButtonHTMLAttributes } from 'react';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md';
};

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  ...props
}: Props) {
  return (
    <button
      {...props}
      className={clsx(
        'inline-flex items-center justify-center gap-2 rounded-xl font-medium transition',
        'focus:outline-none focus:ring-2 focus:ring-slate-300 disabled:opacity-50 disabled:cursor-not-allowed',
        size === 'sm' ? 'px-3 py-2 text-sm' : 'px-4 py-2 text-sm',
        variant === 'primary' && 'bg-slate-900 text-white hover:bg-slate-800',
        variant === 'secondary' && 'border border-slate-200 bg-white hover:bg-slate-50 text-slate-900',
        variant === 'ghost' && 'hover:bg-slate-100 text-slate-700',
        variant === 'danger' && 'bg-red-600 text-white hover:bg-red-700',
        className
      )}
    />
  );
}
