import React from 'react';
import { AppHeader } from '@/components/AppHeader';
import { HeroSection } from '@/components/HeroSection';
import { SkeletonLoader } from '@/components/SkeletonLoader';

export default function Loading() {
  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      <AppHeader />

      <HeroSection>
        {/* Search bar shimmer — stands in for <SearchForm> while page loads */}
        <div className="w-full h-12 bg-slate-100 rounded-full animate-pulse" />
      </HeroSection>

      {/* Only the results area shimmers */}
      <div className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex items-center justify-between mb-5">
          <div className="h-3 w-32 bg-slate-100 rounded animate-pulse" />
          <div className="h-3 w-24 bg-slate-100 rounded animate-pulse" />
        </div>
        <SkeletonLoader type="list" count={4} />
      </div>
    </div>
  );
}
