import { SafetyLevel } from '@/types/medicine';

export function toSlug(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

export function formatProductType(raw: string): string {
  return raw.toLowerCase().replace(/_/g, ' ');
}

export function getSafetyColors(level: SafetyLevel) {
  switch (level) {
    case 'Safe':
      return {
        card: 'bg-emerald-50 border-emerald-200',
        label: 'text-emerald-700',
        chip: 'bg-emerald-100 text-emerald-800 border-emerald-200',
        badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      };
    case 'Caution':
      return {
        card: 'bg-amber-50 border-amber-200',
        label: 'text-amber-700',
        chip: 'bg-amber-100 text-amber-800 border-amber-200',
        badge: 'bg-amber-50 text-amber-700 border-amber-200',
      };
    case 'Unsafe':
      return {
        card: 'bg-red-50 border-red-200',
        label: 'text-red-700',
        chip: 'bg-red-100 text-red-800 border-red-200',
        badge: 'bg-red-50 text-red-700 border-red-200',
      };
    default:
      return {
        card: 'bg-slate-50 border-slate-200',
        label: 'text-slate-500',
        chip: 'bg-slate-100 text-slate-600 border-slate-200',
        badge: 'bg-slate-50 text-slate-500 border-slate-200',
      };
  }
}
