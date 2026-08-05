import React from 'react';
import { queryFDA } from '@/lib/openfda';
import { POPULAR_TERMS, SEARCH_RESULT_LIMIT } from '@/lib/constants';
import { SearchForm } from '@/components/SearchForm';
import { MedicineCard } from '@/components/MedicineCard';
import { StatusState } from '@/components/StatusState';
import { Disclaimer } from '@/components/Disclaimer';
import { AppHeader } from '@/components/AppHeader';
import { HeroSection } from '@/components/HeroSection';
import { NormalizedMedicine } from '@/types/medicine';

interface PageProps {
  searchParams: Promise<{ q?: string }>;
}

export default async function Home({ searchParams }: PageProps) {
  const resolvedParams = await searchParams;
  const q = resolvedParams.q?.trim() || '';

  let medicines: NormalizedMedicine[] = [];
  let errorMsg = '';
  const isSearchActive = q.length > 0;

  if (isSearchActive) {
    try {
      medicines = await queryFDA(`openfda.brand_name:"${q}"*`, SEARCH_RESULT_LIMIT);
    } catch (err: unknown) {
      errorMsg = err instanceof Error ? err.message : 'An error occurred while connecting to the database.';
    }
  }

  return (
    <div className="flex flex-col min-h-screen bg-slate-50" id="homepage-root">
      <AppHeader />

      <HeroSection>
        <SearchForm initialQuery={q} />
        {!isSearchActive && (
          <div className="flex flex-wrap items-center justify-center gap-2 mt-7">
            <span className="text-xs text-slate-400">Popular:</span>
            {POPULAR_TERMS.map((term) => (
              <a
                key={term}
                href={`/?q=${encodeURIComponent(term)}`}
                className="px-3.5 py-1.5 bg-slate-50 hover:bg-teal-50 border border-slate-200 hover:border-teal-200 text-slate-600 hover:text-teal-700 rounded-full text-xs transition-colors"
              >
                {term}
              </a>
            ))}
          </div>
        )}
      </HeroSection>

      {/* Results / Status — only this area loads per search */}
      <main className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 py-8">
        {errorMsg ? (
          <StatusState type="error" message={errorMsg} />
        ) : !isSearchActive ? (
          <StatusState type="idle" />
        ) : medicines.length === 0 ? (
          <StatusState type="empty" query={q} />
        ) : (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <p className="text-xs text-slate-400 uppercase tracking-wide">
                {medicines.length} result{medicines.length > 1 ? 's' : ''} for &ldquo;{q}&rdquo;
              </p>
              <span className="text-xs text-slate-400">Source: FDA Label API</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {medicines.map((med) => (
                <MedicineCard key={med.id} medicine={med} />
              ))}
            </div>
          </div>
        )}
      </main>

      <Disclaimer />

      <footer className="bg-slate-900 text-slate-500 py-6 px-4 text-center text-xs">
        <p>MedDirectory India uses the public openFDA API for educational purposes only.</p>
        <p className="mt-1 text-slate-600">© 2026 MedDirectory India. Not approved for clinical use.</p>
      </footer>
    </div>
  );
}
