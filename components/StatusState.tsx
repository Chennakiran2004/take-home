'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { POPULAR_TERMS } from '@/lib/constants';

interface StatusStateProps {
  type: 'empty' | 'error' | 'idle';
  message?: string;
  query?: string;
}

export function StatusState({ type, message, query }: StatusStateProps) {
  const router = useRouter();

  const handleSelectPopular = (term: string) => {
    router.push(`/?q=${encodeURIComponent(term)}`);
  };

  if (type === 'idle') {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4 text-center" id="status-idle">
        <p className="text-sm text-slate-500 mb-6">Popular searches in India</p>
        <div className="flex flex-wrap justify-center gap-2">
          {POPULAR_TERMS.map((term) => (
            <button
              key={term}
              onClick={() => handleSelectPopular(term)}
              className="px-4 py-2 bg-white border border-slate-200 hover:border-teal-300 hover:bg-teal-50 text-slate-600 hover:text-teal-700 rounded-full text-sm transition-colors"
            >
              {term}
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (type === 'empty') {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4 text-center max-w-md mx-auto" id="status-empty">
        <div
          className="w-14 h-14 bg-slate-100 border border-slate-200 rounded-full flex items-center justify-center mb-5"
          aria-hidden="true"
        >
          <svg className="w-6 h-6 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <h2 className="text-base font-semibold text-slate-800 mb-2">No results found</h2>
        <p className="text-sm text-slate-500 leading-relaxed mb-6">
          {message ||
            `Try the generic ingredient name instead, e.g. "Ibuprofen" instead of "${query || 'Brufen'}"`}
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          {POPULAR_TERMS.map((term) => (
            <button
              key={term}
              onClick={() => handleSelectPopular(term)}
              className="px-4 py-2 bg-white border border-slate-200 hover:border-teal-300 hover:bg-teal-50 text-slate-600 hover:text-teal-700 rounded-full text-sm transition-colors"
            >
              {term}
            </button>
          ))}
        </div>
      </div>
    );
  }

  // Error state
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center max-w-md mx-auto" id="status-error">
      <div
        className="w-14 h-14 bg-red-50 border border-red-200 rounded-full flex items-center justify-center mb-5"
        aria-hidden="true"
      >
        <svg className="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636a9 9 0 010 12.728M5.636 18.364a9 9 0 010-12.728M12 8v4m0 4h.01" />
        </svg>
      </div>
      <h2 className="text-base font-semibold text-slate-800 mb-3">Connection problem</h2>
      <p className="text-sm text-slate-500 leading-relaxed mb-6">
        {message || "The FDA server didn't respond in time. Check your connection and try again."}
      </p>
      <button
        onClick={() => router.refresh()}
        className="px-5 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-full text-sm font-medium transition-colors"
      >
        Try again
      </button>
    </div>
  );
}
