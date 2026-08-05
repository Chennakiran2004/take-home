import React from 'react';
import { NormalizedMedicine, SafetyLevel } from '@/types/medicine';
import { getSafetyColors, formatProductType } from '@/lib/utils';

interface QuickFactsSidebarProps {
  medicine: NormalizedMedicine;
}

function safetyLabel(level: SafetyLevel) {
  return level === 'Not specified on label' ? 'Not specified' : level;
}

export function QuickFactsSidebar({ medicine }: QuickFactsSidebarProps) {
  const facts = [
    { label: 'Form', value: medicine.route !== 'Not listed on label' ? medicine.route : '—' },
    { label: 'Brand', value: medicine.brandName },
    { label: 'Company', value: medicine.manufacturer !== 'Not listed on label' ? medicine.manufacturer : '—' },
    { label: 'Type', value: medicine.productType !== 'Not listed on label' ? formatProductType(medicine.productType) : '—' },
  ];

  return (
    <div className="space-y-4">
      {/* Quick facts */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5">
        <h3 className="text-sm font-semibold text-gray-900 mb-4 uppercase tracking-wide">Quick Facts</h3>
        <div className="space-y-3">
          {facts.map(({ label, value }) => (
            <div key={label} className="flex items-start justify-between gap-3">
              <span className="text-xs text-gray-500 shrink-0">{label}</span>
              <span className="text-xs font-medium text-gray-800 text-right line-clamp-2">{value}</span>
            </div>
          ))}
          <div className="flex items-center justify-between gap-3 pt-1 border-t border-gray-100">
            <span className="text-xs text-gray-500">Source</span>
            <span className="text-xs font-medium text-blue-600 flex items-center gap-1">
              openFDA
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </span>
          </div>
        </div>
      </div>

      {/* Safety summary */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5">
        <h3 className="text-sm font-semibold text-gray-900 mb-4 uppercase tracking-wide">Safety</h3>
        <div className="space-y-2.5">
          {[
            { label: 'Pregnancy', status: medicine.safety.pregnancy },
            { label: 'Alcohol', status: medicine.safety.alcohol },
            { label: 'Driving', status: medicine.safety.driving },
            { label: 'Kidney & Liver', status: medicine.safety.kidneyLiver },
          ].map(({ label, status }) => {
            const c = getSafetyColors(status.level);
            return (
              <div key={label} className="flex items-center justify-between gap-2">
                <span className="text-xs text-gray-600">{label}</span>
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${c.badge}`}>
                  {safetyLabel(status.level)}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Emergency */}
      <div className="bg-red-50 border border-red-200 rounded-2xl p-5">
        <p className="text-xs font-semibold text-red-700 uppercase tracking-wide mb-3">Emergency — India</p>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-red-700">Health Helpline</span>
            <span className="text-lg font-bold text-red-600 font-mono">1075</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs text-red-700">Emergency</span>
            <span className="text-lg font-bold text-red-600 font-mono">112</span>
          </div>
        </div>
      </div>
    </div>
  );
}
