import React from 'react';
import { AppHeader } from '@/components/AppHeader';
import { SkeletonLoader } from '@/components/SkeletonLoader';

export default function Loading() {
  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      <AppHeader backLink />
      <div className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 py-7">
        <SkeletonLoader type="detail" />
      </div>
    </div>
  );
}
