import React from 'react';

interface SkeletonLoaderProps {
  type: 'list' | 'detail';
  count?: number;
}

function Pulse({ className }: { className: string }) {
  return <div className={`animate-pulse bg-gray-100 rounded-lg ${className}`} />;
}

export function SkeletonLoader({ type, count = 5 }: SkeletonLoaderProps) {
  if (type === 'list') {
    return (
      <div className="flex flex-col gap-3 w-full" id="skeleton-list">
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="bg-white border border-gray-200 rounded-2xl px-5 py-4 flex items-center gap-4">
            <Pulse className="w-10 h-10 rounded-xl shrink-0" />
            <div className="flex-1 min-w-0 space-y-2">
              <Pulse className="h-4 w-2/5" />
              <Pulse className="h-3 w-1/3" />
              <div className="flex gap-2 pt-1">
                <Pulse className="h-5 w-20 rounded-full" />
                <Pulse className="h-5 w-16 rounded-full" />
              </div>
            </div>
            <Pulse className="h-5 w-5 rounded shrink-0" />
          </div>
        ))}
      </div>
    );
  }

  // Detail page skeleton
  return (
    <div className="flex flex-col lg:flex-row gap-8 w-full" id="skeleton-detail">
      {/* Main content */}
      <div className="flex-1 min-w-0 space-y-4">
        {/* Tab bar */}
        <div className="flex gap-6 border-b border-gray-200 pb-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Pulse key={i} className="h-4 w-16" />
          ))}
        </div>
        {/* Content sections */}
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="bg-white border border-gray-200 rounded-2xl p-6 space-y-3">
            <Pulse className="h-5 w-1/3" />
            <Pulse className="h-3 w-full" />
            <Pulse className="h-3 w-5/6" />
            <Pulse className="h-3 w-4/6" />
          </div>
        ))}
      </div>
      {/* Sidebar */}
      <div className="w-full lg:w-64 xl:w-72 shrink-0 space-y-4">
        <div className="bg-white border border-gray-200 rounded-2xl p-5 space-y-3">
          <Pulse className="h-4 w-1/2" />
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex justify-between gap-4">
              <Pulse className="h-3 w-1/3" />
              <Pulse className="h-3 w-1/2" />
            </div>
          ))}
        </div>
        <div className="bg-white border border-gray-200 rounded-2xl p-5 space-y-3">
          <Pulse className="h-4 w-1/2" />
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex justify-between gap-4">
              <Pulse className="h-3 w-1/3" />
              <Pulse className="h-5 w-20 rounded-full" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
