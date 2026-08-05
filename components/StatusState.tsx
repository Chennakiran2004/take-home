'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { POPULAR_TERMS } from '@/lib/constants';

interface StatusStateProps {
  type: 'empty' | 'error' | 'idle';
  message?: string;
  query?: string;
}

function PopularChips() {
  const router = useRouter();
  return (
    <div className="flex flex-wrap justify-center gap-2 mt-4">
      {POPULAR_TERMS.map((term) => (
        <button
          key={term}
          onClick={() => router.push(`/?q=${encodeURIComponent(term)}`)}
          className="px-4 py-1.5 bg-white border border-gray-200 hover:border-green-400 hover:bg-green-50 text-gray-700 hover:text-green-700 rounded-full text-sm font-medium transition-colors"
        >
          {term}
        </button>
      ))}
    </div>
  );
}

export function StatusState({ type, message, query }: StatusStateProps) {
  const router = useRouter();

  if (type === 'idle') {
    return (
      <div className="py-12 text-center" id="status-idle">
        <p className="text-sm font-medium text-gray-500 mb-3">Popular searches in India</p>
        <PopularChips />
      </div>
    );
  }

  if (type === 'empty') {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4 text-center max-w-sm mx-auto" id="status-empty">
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-5">
          <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">No Results Found</h2>
        <p className="text-sm text-gray-500 leading-relaxed mb-5">
          {message || `We couldn't find any results for "${query || 'that term'}". Try a different spelling or search term.`}
        </p>
        <p className="text-xs text-gray-400 mb-6">
          Tip: Search by generic ingredient name — try &ldquo;Ibuprofen&rdquo; instead of &ldquo;Brufen&rdquo;
        </p>
        <button
          onClick={() => router.push('/')}
          className="px-6 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-xl text-sm font-semibold transition-colors"
        >
          Try Again
        </button>
        <PopularChips />
      </div>
    );
  }

  // Error state
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center max-w-sm mx-auto" id="status-error">
      <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mb-5">
        <svg className="w-8 h-8 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M18.364 5.636a9 9 0 010 12.728M5.636 18.364a9 9 0 010-12.728M12 8v4m0 4h.01" />
        </svg>
      </div>
      <h2 className="text-xl font-bold text-gray-900 mb-2">Error / Timeout</h2>
      <p className="text-sm text-gray-500 leading-relaxed mb-6">
        {message || "Unable to load results. Please check your internet connection and try again."}
      </p>
      <button
        onClick={() => router.refresh()}
        className="px-6 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-xl text-sm font-semibold transition-colors"
      >
        Retry
      </button>
    </div>
  );
}
