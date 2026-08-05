import React from 'react';
import Link from 'next/link';
import { NormalizedMedicine, SafetyLevel } from '@/types/medicine';
import { toSlug } from '@/lib/utils';

interface MedicineCardProps {
  medicine: NormalizedMedicine;
}

function worstSafetyLevel(medicine: NormalizedMedicine): SafetyLevel {
  const levels = [
    medicine.safety.pregnancy.level,
    medicine.safety.alcohol.level,
    medicine.safety.driving.level,
    medicine.safety.kidneyLiver.level,
  ];
  if (levels.includes('Unsafe')) return 'Unsafe';
  if (levels.includes('Caution')) return 'Caution';
  if (levels.includes('Safe')) return 'Safe';
  return 'Not specified on label';
}

const SAFETY_CONFIG = {
  Unsafe:                  { bg: '#FEF2F2', icon: '#DC2626', label: 'Review warnings', labelColor: 'text-red-600 bg-red-50 border-red-200' },
  Caution:                 { bg: '#FFFBEB', icon: '#D97706', label: 'Use with caution', labelColor: 'text-amber-700 bg-amber-50 border-amber-200' },
  Safe:                    { bg: '#F0FDF4', icon: '#16A34A', label: 'Generally safe',   labelColor: 'text-green-700 bg-green-50 border-green-200' },
  'Not specified on label':{ bg: '#F8FAFC', icon: '#94A3B8', label: 'Info available',   labelColor: 'text-gray-500 bg-gray-50 border-gray-200' },
};

function PillBadge({ safety }: { safety: SafetyLevel }) {
  const cfg = SAFETY_CONFIG[safety] ?? SAFETY_CONFIG['Not specified on label'];
  return (
    <div
      className="shrink-0 w-11 h-11 rounded-2xl flex items-center justify-center"
      style={{ backgroundColor: cfg.bg }}
      aria-hidden="true"
    >
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M4.5 12.75l7.5-7.5 7.5 7.5M4.5 12.75v6.75a.75.75 0 00.75.75h4.5a.75.75 0 00.75-.75v-4.5h3v4.5a.75.75 0 00.75.75h4.5a.75.75 0 00.75-.75v-6.75"
          stroke={cfg.icon}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

export function MedicineCard({ medicine }: MedicineCardProps) {
  const { brandName, genericName, indianAlternatives, isSingleIngredient, purpose } = medicine;

  const slug = toSlug(brandName);
  const href = `/medicine/${encodeURIComponent(slug)}?id=${medicine.id}`;
  const safetyLevel = worstSafetyLevel(medicine);
  const cfg = SAFETY_CONFIG[safetyLevel] ?? SAFETY_CONFIG['Not specified on label'];

  const purposeShort = (() => {
    if (!purpose[0] || purpose[0] === 'Not listed on label') return null;
    const first = purpose[0].split(/[.,;]/)[0].trim();
    return first.length < 45 ? first : null;
  })();

  const indianBrand = isSingleIngredient && indianAlternatives.length > 0 ? indianAlternatives[0] : null;

  return (
    <Link
      href={href}
      className="group flex items-center gap-4 bg-white border border-gray-100 rounded-2xl px-5 py-4 hover:border-green-200 shadow-sm hover:shadow-md transition-all duration-200"
      id={`med-card-${medicine.id}`}
    >
      <PillBadge safety={safetyLevel} />

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <h3 className="text-[15px] font-semibold text-gray-900 leading-snug truncate group-hover:text-green-700 transition-colors duration-150">
            {brandName}
          </h3>
        </div>
        <p className="text-sm text-gray-400 truncate leading-snug">
          {genericName !== 'Not listed on label' ? genericName : 'Generic name not listed'}
        </p>
        {(purposeShort || indianBrand) && (
          <div className="flex flex-wrap items-center gap-1.5 mt-2">
            {purposeShort && (
              <span className="text-[11px] font-medium px-2 py-0.5 bg-gray-50 text-gray-600 rounded-full border border-gray-200">
                {purposeShort}
              </span>
            )}
            {indianBrand && (
              <span className="text-[11px] font-medium px-2 py-0.5 bg-green-50 text-green-700 rounded-full border border-green-200">
                {indianBrand}
              </span>
            )}
          </div>
        )}
      </div>

      <div className="flex flex-col items-end gap-2 shrink-0">
        <span className={`hidden sm:inline-flex text-[10px] font-semibold px-2 py-0.5 rounded-full border ${cfg.labelColor}`}>
          {cfg.label}
        </span>
        <svg className="w-4 h-4 text-gray-300 group-hover:text-green-500 transition-colors duration-150" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
        </svg>
      </div>
    </Link>
  );
}
