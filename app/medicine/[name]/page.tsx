import React, { cache } from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import { queryFDA } from '@/lib/openfda';
import { Disclaimer } from '@/components/Disclaimer';
import { AppHeader } from '@/components/AppHeader';
import { getSafetyColors, formatProductType } from '@/lib/utils';
import { SITE_URL, SEO_TITLE_MAX, SEO_DESC_MAX } from '@/lib/constants';
import { NormalizedMedicine, SafetyLevel } from '@/types/medicine';

interface PageProps {
  params: Promise<{ name: string }>;
  searchParams: Promise<{ id?: string }>;
}

// React.cache deduplicates calls within a single render tree — generateMetadata and the
// page component both call getMedicine, but only one FDA request is made per page load.
const getMedicine = cache(async (name: string, id?: string): Promise<NormalizedMedicine | null> => {
  const decodedName = decodeURIComponent(name).replace(/-/g, ' ');

  if (id) {
    try {
      const results = await queryFDA(`_id:"${id}"`, 1);
      if (results.length > 0) return results[0];
    } catch (e) {
      console.error('Error fetching by ID, falling back to name', e);
    }
  }

  try {
    const results = await queryFDA(`openfda.brand_name:"${decodedName}"`, 1);
    if (results.length > 0) return results[0];
  } catch (e) {
    console.error('Error fetching by brand name', e);
  }

  try {
    const results = await queryFDA(`openfda.generic_name:"${decodedName}"`, 1);
    if (results.length > 0) return results[0];
  } catch (e) {
    console.error('Error fetching by generic name', e);
  }

  return null;
});

export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;

  const medicine = await getMedicine(resolvedParams.name, resolvedSearchParams.id);
  if (!medicine) {
    return {
      title: 'Medicine Not Found',
      description: 'The requested medicine details could not be found in the directory.',
    };
  }

  const brand = medicine.brandName;
  const generic = medicine.genericName !== 'Not listed on label' ? medicine.genericName : '';
  const titleText = `${brand}${generic ? ` (${generic})` : ''} — Uses, Dosage & Warnings`;
  const truncatedTitle = titleText.length > SEO_TITLE_MAX ? titleText.slice(0, SEO_TITLE_MAX - 3) + '...' : titleText;

  const descText = `Learn about ${brand} — active ingredients, uses, dosage, safety precautions, and common Indian brand equivalents.`;
  const truncatedDesc = descText.length > SEO_DESC_MAX ? descText.slice(0, SEO_DESC_MAX - 3) + '...' : descText;

  const slug = resolvedParams.name;

  return {
    title: truncatedTitle,
    description: truncatedDesc,
    robots: { index: true, follow: true },
    alternates: { canonical: `/medicine/${slug}` },
    openGraph: { title: truncatedTitle, description: truncatedDesc, type: 'website' },
  };
}

function safetyLabel(level: SafetyLevel) {
  if (level === 'Not specified on label') return 'Not specified';
  return level;
}

export default async function MedicinePage({ params, searchParams }: PageProps) {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;

  const medicine = await getMedicine(resolvedParams.name, resolvedSearchParams.id);

  if (!medicine) {
    return (
      <div className="flex flex-col min-h-screen bg-slate-50">
        <AppHeader backLink />
        <main className="flex-1 flex flex-col items-center justify-center px-4 text-center gap-4">
          <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center text-slate-400">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h1 className="text-lg font-semibold text-slate-800">Medicine not found</h1>
          <p className="text-sm text-slate-500 max-w-sm">This medicine couldn&apos;t be retrieved from the FDA database. Try searching again.</p>
          <Link href="/" className="mt-2 px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-full text-sm font-medium transition-colors">
            Back to search
          </Link>
        </main>
      </div>
    );
  }

  const slug = resolvedParams.name;

  const jsonLd = Object.fromEntries(
    Object.entries({
      '@context': 'https://schema.org',
      '@type': 'Drug',
      name: medicine.brandName,
      nonProprietaryName: medicine.genericName !== 'Not listed on label' ? medicine.genericName : undefined,
      manufacturer: medicine.manufacturer !== 'Not listed on label' ? { '@type': 'Organization', name: medicine.manufacturer } : undefined,
      administrationRoute: medicine.route !== 'Not listed on label' ? medicine.route : undefined,
      activeIngredient: medicine.activeIngredients.filter((x) => x !== 'Not listed on label').join(', '),
      clinicalOverview: medicine.indications.filter((x) => x !== 'Not listed on label').join(' '),
    }).filter(([, v]) => v !== undefined)
  );

  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Directory', item: `${SITE_URL}/` },
      { '@type': 'ListItem', position: 2, name: medicine.brandName, item: `${SITE_URL}/medicine/${slug}` },
    ],
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />

      <AppHeader backLink medicineId={medicine.id} />

      <main className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 py-7 space-y-5">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-slate-400" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-teal-600 transition-colors">Directory</Link>
          <span>/</span>
          <span className="text-slate-600 truncate">{medicine.brandName}</span>
        </nav>

        {/* Hero card */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
          {/* Name + FDA badge */}
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 leading-tight">{medicine.brandName}</h1>
              <p className="text-sm text-slate-500 mt-1">Generic: <span className="text-slate-700 font-medium">{medicine.genericName}</span></p>
            </div>
            <div className="text-right shrink-0">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-700 bg-teal-50 border border-teal-200 rounded-full px-3 py-1">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
                FDA Label Data
              </span>
              <p className="text-[11px] text-slate-400 mt-1">Same data pharmacists use</p>
            </div>
          </div>

          {/* Indian brands panel — prominent */}
          {medicine.isSingleIngredient && medicine.indianAlternatives.length > 0 ? (
            <div className="bg-teal-50 border border-teal-200 rounded-xl p-4">
              <p className="text-xs font-medium text-teal-600 uppercase tracking-wide mb-2.5">
                Common names in India
              </p>
              <div className="flex flex-wrap gap-2 mb-2">
                {medicine.indianAlternatives.map((brand) => (
                  <span key={brand} className="px-3 py-1.5 bg-white text-teal-700 text-sm font-medium border border-teal-200 rounded-lg">
                    {brand}
                  </span>
                ))}
              </div>
              <p className="text-xs text-teal-600">Also available as low-cost generics at PM Jan Aushadhi Kendras</p>
            </div>
          ) : !medicine.isSingleIngredient ? (
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-1">Indian market</p>
              <p className="text-sm text-slate-600">This is a multi-ingredient combination drug. Direct Indian equivalents aren&apos;t listed to avoid prescription errors — ask your pharmacist for the generic equivalent.</p>
            </div>
          ) : null}

          {/* Quick facts */}
          <div>
            <p className="text-xs text-slate-400 uppercase tracking-wide mb-3">Quick facts</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: 'Route', value: medicine.route },
                { label: 'Manufacturer', value: medicine.manufacturer },
                { label: 'Active substance', value: medicine.activeIngredients.join(', ') },
                { label: 'Type', value: formatProductType(medicine.productType) },
              ].map(({ label, value }) => (
                <div key={label} className="bg-slate-50 border border-slate-200 rounded-lg p-3">
                  <p className="text-[10px] text-slate-400 uppercase tracking-wide mb-1">{label}</p>
                  <p className="text-sm font-medium text-slate-800 line-clamp-2">{value}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Safety at a glance */}
          <div>
            <p className="text-xs text-slate-400 uppercase tracking-wide mb-3">Safety at a glance</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: 'Pregnancy', status: medicine.safety.pregnancy },
                { label: 'Alcohol', status: medicine.safety.alcohol },
                { label: 'Driving', status: medicine.safety.driving },
                { label: 'Kidney & Liver', status: medicine.safety.kidneyLiver },
              ].map(({ label, status }) => {
                const c = getSafetyColors(status.level);
                return (
                  <div key={label} className={`border rounded-xl p-3 ${c.card} flex flex-col gap-2 min-h-[90px]`}>
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs text-slate-500 font-medium">{label}</span>
                      <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${c.chip}`}>
                        {safetyLabel(status.level)}
                      </span>
                    </div>
                    <p className={`text-xs leading-relaxed ${c.label}`}>{status.text}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Uses */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
          <h2 className="text-base font-semibold text-slate-900 mb-5">What is {medicine.brandName} used for?</h2>
          {medicine.indications[0] === 'Not listed on label' ? (
            <p className="text-sm text-slate-400 italic">Not listed on this label.</p>
          ) : (
            <ul className="space-y-2">
              {medicine.indications.map((point, i) => (
                <li key={i} className="flex gap-3 text-sm text-slate-600 leading-relaxed">
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-500 mt-2 shrink-0" />
                  {point}
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Dosage */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
          <h2 className="text-base font-semibold text-slate-900 mb-5">How to take {medicine.brandName}</h2>
          {medicine.dosage[0] === 'Not listed on label' ? (
            <p className="text-sm text-slate-400 italic">Dosage not listed on this label.</p>
          ) : (
            <ul className="space-y-2">
              {medicine.dosage.map((point, i) => (
                <li key={i} className="flex gap-3 text-sm text-slate-600 leading-relaxed">
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-500 mt-2 shrink-0" />
                  {point}
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Warnings */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5">
          <h2 className="text-base font-semibold text-slate-900">Warnings for {medicine.brandName}</h2>

          {medicine.warnings[0] !== 'Not listed on label' && (
            <ul className="space-y-2">
              {medicine.warnings.map((point, i) => (
                <li key={i} className="flex gap-3 text-sm text-slate-600 leading-relaxed">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-2 shrink-0" />
                  {point}
                </li>
              ))}
            </ul>
          )}

          {medicine.doNotUse.length > 0 && (
            <div className="bg-red-50 border-l-2 border-red-400 rounded-r-lg p-4">
              <p className="text-xs font-semibold text-red-700 uppercase tracking-wide mb-2">Do not use if</p>
              <ul className="space-y-1.5">
                {medicine.doNotUse.map((point, i) => (
                  <li key={i} className="text-sm text-red-800 leading-relaxed">{point}</li>
                ))}
              </ul>
            </div>
          )}

          {medicine.askDoctor.length > 0 && (
            <div className="bg-amber-50 border-l-2 border-amber-400 rounded-r-lg p-4">
              <p className="text-xs font-semibold text-amber-700 uppercase tracking-wide mb-2">Ask a doctor before use if</p>
              <ul className="space-y-1.5">
                {medicine.askDoctor.map((point, i) => (
                  <li key={i} className="text-sm text-amber-800 leading-relaxed">{point}</li>
                ))}
              </ul>
            </div>
          )}

          {medicine.stopUse.length > 0 && (
            <div className="bg-amber-50 border-l-2 border-amber-300 rounded-r-lg p-4">
              <p className="text-xs font-semibold text-amber-700 uppercase tracking-wide mb-2">Stop use and see a doctor if</p>
              <ul className="space-y-1.5">
                {medicine.stopUse.map((point, i) => (
                  <li key={i} className="text-sm text-amber-800 leading-relaxed">{point}</li>
                ))}
              </ul>
            </div>
          )}
        </section>

        {/* Emergency helplines */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-5">Emergency helplines — India</p>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-600">National Health Helpline</span>
              <span className="text-xl font-semibold text-red-600 font-mono tracking-wide">1075</span>
            </div>
            <div className="border-t border-slate-100 pt-3 flex items-center justify-between">
              <span className="text-sm text-slate-600">Emergency Services</span>
              <span className="text-xl font-semibold text-red-600 font-mono tracking-wide">112</span>
            </div>
          </div>
        </div>
      </main>

      <Disclaimer isDetailed />

      <footer className="bg-slate-900 text-slate-500 py-6 px-4 text-center text-xs">
        <p>MedDirectory India displays U.S. FDA approved labeling information for education.</p>
        <p className="mt-1 text-slate-600">© 2026 MedDirectory India.</p>
      </footer>
    </div>
  );
}
