import React from 'react';
import { AppHeader } from '@/components/AppHeader';
import { HeroSection } from '@/components/HeroSection';
import { SkeletonLoader } from '@/components/SkeletonLoader';

export default function Loading() {
  return (
    <div className="flex flex-col min-h-screen bg-[#FAFAFA]">
      <AppHeader />

      <HeroSection>
        <div className="w-full h-14 bg-gray-100 rounded-xl animate-pulse" />
      </HeroSection>

      <div className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          <div className="flex-1 min-w-0">
            <div className="h-4 w-40 bg-gray-100 rounded animate-pulse mb-4" />
            <SkeletonLoader type="list" count={5} />
          </div>
          <div className="w-full lg:w-64 xl:w-72 shrink-0 space-y-4">
            <div className="bg-white border border-gray-200 rounded-2xl p-5 h-40 animate-pulse" />
            <div className="bg-blue-50 border border-blue-200 rounded-2xl p-5 h-28 animate-pulse" />
          </div>
        </div>
      </div>
    </div>
  );
}
