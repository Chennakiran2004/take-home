import React from 'react';

interface DisclaimerProps {
  isDetailed?: boolean;
}

export function Disclaimer({ isDetailed = false }: DisclaimerProps) {
  return (
    <div
      id="medical-disclaimer"
      className="bg-amber-50 border-t border-amber-200 px-4 sm:px-6 py-3 flex items-start gap-2"
      role="region"
      aria-label="Medical Disclaimer"
    >
      <svg
        className="w-4 h-4 text-amber-600 mt-0.5 shrink-0"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
        />
      </svg>
      <p className="text-xs text-amber-800 leading-relaxed">
        <strong className="font-semibold">For information only.</strong> Always consult a registered doctor (MBBS/MD) before taking or changing any medicine. Data sourced from the U.S. FDA drug label database.
        {isDetailed && ' Brand names and approval status may differ between the US and India.'}
      </p>
    </div>
  );
}
