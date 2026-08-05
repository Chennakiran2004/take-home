import React from 'react';

interface SkeletonLoaderProps {
  type: 'list' | 'detail';
  count?: number;
}

function Pulse({ className }: { className: string }) {
  return <div className={`animate-pulse bg-slate-100 rounded-lg ${className}`} />;
}

export function SkeletonLoader({ type, count = 4 }: SkeletonLoaderProps) {
  if (type === 'list') {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 w-full" id="skeleton-list">
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col gap-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 space-y-2">
                <Pulse className="h-4 w-2/3" />
                <Pulse className="h-3 w-1/2" />
              </div>
              <Pulse className="h-6 w-16 rounded-full shrink-0" />
            </div>
            <Pulse className="h-4 w-full" />
            <Pulse className="h-4 w-3/4" />
            <div className="flex gap-2 pt-1">
              <Pulse className="h-6 w-16 rounded-full" />
              <Pulse className="h-6 w-16 rounded-full" />
            </div>
            <div className="border-t border-slate-100 pt-3 flex justify-end">
              <Pulse className="h-4 w-24" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  // Detail page skeleton — only the content area
  return (
    <div className="w-full space-y-4" id="skeleton-detail">
      {/* Hero card */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-2 flex-1">
            <Pulse className="h-7 w-1/2" />
            <Pulse className="h-4 w-1/3" />
          </div>
          <Pulse className="h-7 w-32 rounded-full shrink-0" />
        </div>
        {/* Indian brands panel */}
        <Pulse className="h-20 w-full rounded-xl" />
        {/* Quick facts */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="space-y-1.5">
              <Pulse className="h-3 w-1/2" />
              <Pulse className="h-4 w-3/4" />
            </div>
          ))}
        </div>
        {/* Safety chips */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Pulse key={i} className="h-20 rounded-xl" />
          ))}
        </div>
      </div>
      {/* Section cards */}
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <Pulse className="h-5 w-1/3" />
          <Pulse className="h-3 w-full" />
          <Pulse className="h-3 w-5/6" />
          <Pulse className="h-3 w-4/6" />
        </div>
      ))}
    </div>
  );
}
