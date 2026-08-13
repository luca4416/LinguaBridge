'use client';

import { ChevronDown } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import type { Language } from '@/lib/languages';

interface Props {
  value: string;
  options: Language[];
  onChange: (code: string) => void;
  align?: 'left' | 'right';
}

export default function LanguageSelector({ value, options, onChange, align = 'left' }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = options.find((o) => o.code === value);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="focus-ring flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-ink-700 transition-colors hover:bg-paper-200 dark:text-paper-200 dark:hover:bg-ink-800"
      >
        {current?.label ?? value}
        <ChevronDown size={14} className={cn('transition-transform', open && 'rotate-180')} />
      </button>
      {open && (
        <div
          className={cn(
            'absolute z-20 mt-1 max-h-72 w-48 overflow-y-auto scrollbar-thin rounded-xl border border-ink-200/10 bg-paper-50 p-1 shadow-xl animate-fade-up dark:border-ink-700 dark:bg-ink-800',
            align === 'right' ? 'right-0' : 'left-0'
          )}
        >
          {options.map((opt) => (
            <button
              key={opt.code}
              onClick={() => {
                onChange(opt.code);
                setOpen(false);
              }}
              className={cn(
                'flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-signal-500/10',
                opt.code === value
                  ? 'text-signal-500 font-semibold'
                  : 'text-ink-700 dark:text-paper-200'
              )}
            >
              {opt.label}
              <span className="font-mono text-[10px] text-ink-600/60 dark:text-paper-300/50">
                {opt.code}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
