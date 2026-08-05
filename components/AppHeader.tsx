import React from 'react';
import Link from 'next/link';

interface AppHeaderProps {
  /** When true, renders "Back to MedDirectory" variant used on the detail page */
  backLink?: boolean;
  /** Shown next to the ID badge on the detail page */
  medicineId?: string;
}

export function AppHeader({ backLink = false, medicineId }: AppHeaderProps) {
  return (
    <header className="bg-white border-b border-slate-200 px-4 sm:px-6 py-4 shrink-0">
      <div className="max-w-3xl mx-auto flex items-center justify-between">
        {backLink ? (
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-7 h-7 rounded-lg bg-teal-600 flex items-center justify-center text-white text-sm font-semibold">
              M
            </div>
            <div>
              <span className="text-[10px] text-slate-400 leading-none block">Back to</span>
              <span className="text-sm font-semibold text-slate-700 group-hover:text-teal-600 transition-colors leading-none">
                MedDirectory
              </span>
            </div>
          </Link>
        ) : (
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-teal-600 flex items-center justify-center text-white text-sm font-semibold">
              M
            </div>
            <div>
              <span className="text-sm font-semibold text-slate-900 leading-none block">MedDirectory</span>
              <span className="text-[10px] text-slate-400 leading-none">India Edition</span>
            </div>
          </div>
        )}

        {medicineId ? (
          <span className="text-[10px] text-slate-400 font-mono bg-slate-100 px-2 py-1 rounded">
            ID: {medicineId.slice(0, 8)}
          </span>
        ) : (
          <span className="flex items-center gap-1.5 text-xs text-slate-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            FDA Live
          </span>
        )}
      </div>
    </header>
  );
}
