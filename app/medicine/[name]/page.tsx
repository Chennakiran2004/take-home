import React, { cache } from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import { queryFDA } from '@/lib/openfda';
import { Disclaimer } from '@/components/Disclaimer';
import { AppHeader } from '@/components/AppHeader';
import { DrugTabs } from '@/components/DrugTabs';
import { QuickFactsSidebar } from '@/components/QuickFactsSidebar';
import { SITE_URL, SEO_TITLE_MAX, SEO_DESC_MAX } from '@/lib/constants';
import { NormalizedMedicine } from '@/types/medicine';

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

export default async function MedicinePage({ params, searchParams }: PageProps) {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;

  const medicine = await getMedicine(resolvedParams.name, resolvedSearchParams.id);

  if (!medicine) {
    return (
      <div className="flex flex-col min-h-screen bg-[#FAFAFA]">
        <AppHeader backLink />
        <main className="flex-1 flex flex-col items-center justify-center px-4 text-center gap-4">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center text-gray-400">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h1 className="text-xl font-semibold text-gray-900">Medicine not found</h1>
          <p className="text-sm text-gray-500 max-w-sm">This medicine couldn&apos;t be retrieved from the FDA database. Try searching again.</p>
          <Link href="/" className="mt-2 px-6 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-xl text-sm font-semibold transition-colors">
            Back to Search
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
    <div className="flex flex-col min-h-screen bg-[#FAFAFA]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />

      <AppHeader backLink />

      {/* Medicine hero */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-xs text-gray-400 mb-5" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-green-600 transition-colors">Home</Link>
            <span>/</span>
            <span className="text-gray-600 truncate">{medicine.brandName}</span>
          </nav>

          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-green-700 bg-green-50 border border-green-200 rounded-full px-3 py-1">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                  FDA Verified Data
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 leading-tight">{medicine.brandName}</h1>
              {medicine.genericName !== 'Not listed on label' && (
                <p className="text-sm text-gray-500 mt-1.5">
                  Generic name: <span className="text-gray-700 font-medium">{medicine.genericName}</span>
                </p>
              )}
            </div>
          </div>

          {/* Indian brands panel */}
          {medicine.isSingleIngredient && medicine.indianAlternatives.length > 0 && (
            <div className="mt-5 bg-green-50 border border-green-200 rounded-2xl p-4">
              <p className="text-xs font-semibold text-green-700 uppercase tracking-wide mb-2.5">
                Common names in India
              </p>
              <div className="flex flex-wrap gap-2 mb-2">
                {medicine.indianAlternatives.map((brand) => (
                  <span key={brand} className="px-3 py-1.5 bg-white text-green-700 text-sm font-medium border border-green-200 rounded-lg">
                    {brand}
                  </span>
                ))}
              </div>
              <p className="text-xs text-green-600">Also available as low-cost generics at PM Jan Aushadhi Kendras</p>
            </div>
          )}
          {!medicine.isSingleIngredient && (
            <div className="mt-5 bg-gray-50 border border-gray-200 rounded-2xl p-4">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Indian market</p>
              <p className="text-sm text-gray-600">This is a multi-ingredient combination drug. Ask your pharmacist for the generic equivalent to avoid prescription errors.</p>
            </div>
          )}
        </div>
      </div>

      {/* Main content: tabs + sidebar */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Tab content */}
          <div className="flex-1 min-w-0">
            <DrugTabs medicine={medicine} />
          </div>

          {/* Sidebar */}
          <aside className="w-full lg:w-64 xl:w-72 shrink-0">
            <QuickFactsSidebar medicine={medicine} />
          </aside>
        </div>
      </main>

      <Disclaimer isDetailed />

      <footer className="bg-gray-900 text-gray-400 py-6 px-4 text-center text-xs">
        <p>MedDirectory India displays U.S. FDA approved labeling information for education.</p>
        <p className="mt-1 text-gray-600">© 2026 MedDirectory India. Not approved for clinical use.</p>
      </footer>
    </div>
  );
}
