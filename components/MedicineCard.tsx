import React from 'react';
import Link from 'next/link';
import { NormalizedMedicine, SafetyLevel } from '@/types/medicine';
import { toSlug, getSafetyColors } from '@/lib/utils';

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
  // Priority: Unsafe > Caution > Safe > Not specified
  if (levels.includes('Unsafe')) return 'Unsafe';
  if (levels.includes('Caution')) return 'Caution';
  if (levels.includes('Safe')) return 'Safe';
  return 'Not specified on label';
}

function SafetyChip({ level }: { level: SafetyLevel }) {
  const { badge } = getSafetyColors(level);
  const label: Record<SafetyLevel, string> = {
    Safe: 'Safe',
    Caution: 'Caution',
    Unsafe: 'Unsafe',
    'Not specified on label': 'Unknown',
  };
  return (
    <span className={`text-xs font-medium px-2.5 py-1 rounded-full border shrink-0 ${badge}`}>
      {label[level]}
    </span>
  );
}

export function MedicineCard({ medicine }: MedicineCardProps) {
  const { brandName, genericName, indianAlternatives, isSingleIngredient, purpose } = medicine;

  const slug = toSlug(brandName);
  const href = `/medicine/${encodeURIComponent(slug)}?id=${medicine.id}`;
  const safetyLevel = worstSafetyLevel(medicine);

  const purposeText =
    purpose[0] && purpose[0] !== 'Not listed on label'
      ? purpose[0].length > 80
        ? purpose[0].slice(0, 77) + '…'
        : purpose[0]
      : null;

  return (
    <div
      className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col gap-4 hover:border-teal-200 hover:shadow-sm transition-all"
      id={`med-card-${medicine.id}`}
    >
      {/* Name + safety chip */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-lg font-semibold text-slate-900 leading-snug truncate">{brandName}</h3>
          <p className="text-xs text-slate-500 mt-0.5 truncate">
            Generic: <span className="text-slate-600">{genericName}</span>
          </p>
        </div>
        <SafetyChip level={safetyLevel} />
      </div>

      {/* What it treats */}
      {purposeText && (
        <p className="text-sm text-slate-600 leading-relaxed">{purposeText}</p>
      )}

      {/* Indian brands */}
      {isSingleIngredient && indianAlternatives.length > 0 ? (
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-slate-400 shrink-0">In India:</span>
          {indianAlternatives.map((brand) => (
            <span
              key={brand}
              className="text-xs font-medium px-2.5 py-1 bg-teal-50 text-teal-700 border border-teal-200 rounded-lg"
            >
              {brand}
            </span>
          ))}
        </div>
      ) : !isSingleIngredient ? (
        <p className="text-xs text-slate-400">Multi-ingredient — check with your pharmacist</p>
      ) : null}

      {/* Footer */}
      <div className="border-t border-slate-100 pt-4 mt-auto flex justify-end">
        <Link
          href={href}
          className="text-sm font-medium text-teal-700 hover:text-teal-800 flex items-center gap-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 rounded"
        >
          View details
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </Link>
      </div>
    </div>
  );
}
