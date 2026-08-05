import React from 'react';
import { AppHeader } from '@/components/AppHeader';
import { SkeletonLoader } from '@/components/SkeletonLoader';

export default function Loading() {
  return (
    <div className="flex flex-col min-h-screen bg-[#FAFAFA]">
      <AppHeader backLink />

      {/* Hero shimmer */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-4">
          <div className="h-3 w-32 bg-gray-100 rounded animate-pulse" />
          <div className="h-8 w-2/5 bg-gray-100 rounded animate-pulse" />
          <div className="h-4 w-1/4 bg-gray-100 rounded animate-pulse" />
        </div>
      </div>

      <div className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <SkeletonLoader type="detail" />
      </div>
    </div>
  );
}
