import React from 'react';

function MedicineIllustration() {
  return (
    <svg viewBox="0 0 360 320" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full max-w-sm" aria-hidden="true">
      {/* Background circle */}
      <circle cx="180" cy="160" r="140" fill="#DCFCE7" opacity="0.6" />
      {/* Medicine bottle */}
      <rect x="130" y="80" width="100" height="140" rx="16" fill="white" stroke="#E5E7EB" strokeWidth="2" />
      <rect x="148" y="64" width="64" height="24" rx="8" fill="#16A34A" />
      <rect x="130" y="80" width="100" height="36" rx="0" fill="#16A34A" />
      <path d="M130 116h100" stroke="#E5E7EB" strokeWidth="1" />
      {/* Plus cross on bottle */}
      <rect x="172" y="90" width="16" height="16" rx="2" fill="white" opacity="0.9" />
      <rect x="178" y="84" width="4" height="28" rx="2" fill="white" />
      <rect x="165" y="96" width="30" height="4" rx="2" fill="white" />
      {/* Label lines */}
      <rect x="146" y="132" width="68" height="4" rx="2" fill="#E5E7EB" />
      <rect x="152" y="144" width="56" height="3" rx="1.5" fill="#F3F4F6" />
      <rect x="156" y="154" width="48" height="3" rx="1.5" fill="#F3F4F6" />
      {/* Pills scattered */}
      <ellipse cx="88" cy="190" rx="22" ry="10" rx2="10" fill="#BBF7D0" stroke="#16A34A" strokeWidth="1.5" transform="rotate(-30 88 190)" />
      <line x1="76" y1="180" x2="100" y2="200" stroke="#16A34A" strokeWidth="1.5" />
      <ellipse cx="272" cy="170" rx="22" ry="10" fill="#BBF7D0" stroke="#16A34A" strokeWidth="1.5" transform="rotate(20 272 170)" />
      <line x1="259" y1="164" x2="285" y2="176" stroke="#16A34A" strokeWidth="1.5" />
      <ellipse cx="100" cy="248" rx="16" ry="8" fill="#A7F3D0" stroke="#059669" strokeWidth="1.5" transform="rotate(15 100 248)" />
      <ellipse cx="265" cy="232" rx="18" ry="9" fill="#6EE7B7" stroke="#059669" strokeWidth="1.5" transform="rotate(-20 265 232)" />
      {/* Small dots */}
      <circle cx="316" cy="120" r="6" fill="#BBF7D0" />
      <circle cx="48" cy="140" r="4" fill="#BBF7D0" />
      <circle cx="300" cy="260" r="5" fill="#D1FAE5" />
    </svg>
  );
}

interface HeroSectionProps {
  children?: React.ReactNode;
}

export function HeroSection({ children }: HeroSectionProps) {
  return (
    <div className="bg-white border-b border-gray-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
        <div className="flex flex-col lg:flex-row items-center gap-10 lg:gap-16">
          {/* Left: text + search */}
          <div className="flex-1 w-full lg:max-w-2xl">
            {/* Trusted chip */}
            <div className="inline-flex items-center gap-1.5 bg-green-50 border border-green-200 text-green-700 text-xs font-semibold px-3 py-1.5 rounded-full mb-5">
              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              Trusted · Reliable · India First
            </div>

            <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 leading-tight mb-2">
              Search Medicines.
            </h1>
            <h2 className="text-4xl sm:text-5xl font-bold text-green-600 leading-tight mb-5">
              Get Trusted Information.
            </h2>
            <p className="text-base sm:text-lg text-gray-500 mb-8 leading-relaxed max-w-xl">
              Find uses, ingredients, warnings, dosage and more from official drug labels.
            </p>

            {/* Search — injected via children */}
            {children}
          </div>

          {/* Right: illustration */}
          <div className="hidden lg:flex flex-shrink-0 w-72 xl:w-80 items-center justify-center">
            <MedicineIllustration />
          </div>
        </div>
      </div>

      {/* Trust strip */}
      <div className="border-t border-gray-100 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-center gap-x-8 gap-y-2">
          {[
            'Official openFDA data',
            'Educational use only',
            'Updated information',
          ].map((item) => (
            <span key={item} className="flex items-center gap-1.5 text-xs text-gray-600 font-medium">
              <svg className="w-3.5 h-3.5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
              </svg>
              {item}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
