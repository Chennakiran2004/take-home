import React from 'react';

interface HeroSectionProps {
  children?: React.ReactNode;
}

export function HeroSection({ children }: HeroSectionProps) {
  return (
    <div className="bg-white border-b border-slate-200">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <p className="text-xs font-medium text-teal-600 text-center mb-3 tracking-wide">
          अपनी दवाई खोजें
        </p>
        <h1 className="text-2xl sm:text-4xl font-semibold text-slate-900 text-center mb-3 leading-snug">
          Find any medicine in seconds
        </h1>
        <p className="text-sm sm:text-base text-slate-500 text-center mb-9">
          Uses, dosage, warnings — and where to find it in India
        </p>
        {children}
      </div>
    </div>
  );
}
