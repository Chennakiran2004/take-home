import React from 'react';
import { queryFDA } from '@/lib/openfda';
import { POPULAR_TERMS, SEARCH_RESULT_LIMIT } from '@/lib/constants';
import { SearchForm } from '@/components/SearchForm';
import { MedicineCard } from '@/components/MedicineCard';
import { StatusState } from '@/components/StatusState';
import { AppHeader } from '@/components/AppHeader';
import { HeroSection } from '@/components/HeroSection';
import { TrustFeatures } from '@/components/TrustFeatures';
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
    <div className="flex flex-col min-h-screen bg-[#F7F8FA]">
      <AppHeader />

      <HeroSection>
        <SearchForm initialQuery={q} />
        {!isSearchActive && (
          <div className="flex flex-wrap items-center gap-2 mt-6">
            <span className="text-sm text-gray-400 font-medium shrink-0">Try:</span>
            {POPULAR_TERMS.map((term) => (
              <a
                key={term}
                href={`/?q=${encodeURIComponent(term)}`}
                className="px-3.5 py-1.5 bg-white border border-gray-200 hover:border-green-400 hover:bg-green-50 text-gray-600 hover:text-green-700 rounded-full text-sm font-medium transition-all duration-150 shadow-sm"
              >
                {term}
              </a>
            ))}
          </div>
        )}
      </HeroSection>

      {/* ── Results / Idle / Error ── */}
      <main className="flex-1 w-full bg-[#F7F8FA]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          {errorMsg ? (
            <StatusState type="error" message={errorMsg} />
          ) : !isSearchActive ? (
            <StatusState type="idle" />
          ) : medicines.length === 0 ? (
            <StatusState type="empty" query={q} />
          ) : (
            <div className="flex flex-col lg:flex-row gap-8">
              {/* Results list */}
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-400 mb-5">
                  <span className="font-semibold text-gray-900">{medicines.length}</span>{' '}
                  result{medicines.length > 1 ? 's' : ''} for{' '}
                  &ldquo;<span className="text-green-600 font-medium">{q}</span>&rdquo;
                </p>
                <div className="flex flex-col gap-3">
                  {medicines.map((med) => (
                    <MedicineCard key={med.id} medicine={med} />
                  ))}
                </div>
              </div>

              {/* Sidebar */}
              <aside className="w-full lg:w-64 xl:w-72 shrink-0 space-y-4">
                <div
                  className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm"
                >
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Popular Searches</p>
                  <div className="flex flex-wrap gap-2">
                    {POPULAR_TERMS.map((term) => (
                      <a
                        key={term}
                        href={`/?q=${encodeURIComponent(term)}`}
                        className="px-3 py-1 bg-green-50 text-green-700 border border-green-200 rounded-full text-xs font-medium hover:bg-green-100 transition-colors"
                      >
                        {term}
                      </a>
                    ))}
                  </div>
                </div>
                <div
                  className="bg-white rounded-2xl border border-blue-100 p-5 shadow-sm"
                >
                  <div className="w-8 h-8 bg-blue-50 rounded-xl flex items-center justify-center mb-3">
                    <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <p className="text-sm font-semibold text-gray-900 mb-1.5">Not sure which one?</p>
                  <p className="text-xs text-gray-500 leading-relaxed mb-3">
                    Different strengths and formulations exist. Always confirm with a pharmacist.
                  </p>
                  <a href="#health-info" className="text-xs font-semibold text-blue-600 hover:text-blue-700 transition-colors">
                    Read medicine guides ↓
                  </a>
                </div>
              </aside>
            </div>
          )}
        </div>
      </main>

      {/* ── About ── */}
      <section id="about" className="bg-white border-t border-gray-100 py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 items-center">
            <div>
              <span className="inline-block text-xs font-semibold text-green-700 bg-green-50 border border-green-200 rounded-full px-3 py-1 mb-5 uppercase tracking-wider">
                About MedDirectory
              </span>
              <h2 className="text-3xl font-bold text-gray-900 mb-5 leading-tight">
                Medicine information<br />built for India
              </h2>
              <p className="text-gray-500 leading-relaxed mb-4 text-[15px]">
                MedDirectory gives everyday Indians access to the same drug label information that pharmacists use — sourced directly from the U.S. FDA public database and presented in plain language.
              </p>
              <p className="text-gray-500 leading-relaxed mb-8 text-[15px]">
                We highlight common Indian brand names like Dolo 650, Crocin, and Sinarest alongside scientific generic names so you understand exactly what you&apos;re buying.
              </p>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { stat: '10,000+', label: 'Drug labels indexed' },
                  { stat: '100%',    label: 'Free to use' },
                  { stat: 'openFDA', label: 'Official data source' },
                  { stat: 'India',   label: 'Local brands shown' },
                ].map(({ stat, label }) => (
                  <div
                    key={label}
                    className="rounded-2xl p-4 border border-gray-100 bg-[#F7F8FA] shadow-sm"
                  >
                    <p className="text-xl font-bold text-green-600 mb-0.5">{stat}</p>
                    <p className="text-xs text-gray-500">{label}</p>
                  </div>
                ))}
              </div>
            </div>

            <div
              className="bg-white rounded-3xl border border-gray-100 p-8 space-y-5 shadow-md"
            >
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">How it works</p>
              {[
                {
                  step: '1',
                  color: 'bg-green-600',
                  title: 'Search by brand or generic name',
                  desc: 'Type "Paracetamol" or "Dolo 650" — we search across all name variations',
                },
                {
                  step: '2',
                  color: 'bg-green-600',
                  title: 'See official label information',
                  desc: 'Uses, dosage, ingredients and warnings from the FDA drug label',
                },
                {
                  step: '3',
                  color: 'bg-green-600',
                  title: 'Find Indian brand equivalents',
                  desc: 'Common Indian market names shown for single-ingredient medicines',
                },
                {
                  step: '4',
                  color: 'bg-amber-500',
                  title: 'Always consult a doctor',
                  desc: 'Our information is educational — confirm with a licensed MBBS/MD',
                },
              ].map(({ step, color, title, desc }) => (
                <div key={step} className="flex gap-4 items-start">
                  <span className={`w-7 h-7 rounded-full ${color} text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5`}>
                    {step}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-gray-800 leading-snug">{title}</p>
                    <p className="text-xs text-gray-400 mt-0.5 leading-relaxed">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Health Info ── */}
      <section id="health-info" className="bg-[#F7F8FA] border-t border-gray-100 py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <span className="inline-block text-xs font-semibold text-green-700 bg-green-50 border border-green-200 rounded-full px-3 py-1 mb-5 uppercase tracking-wider">
              Health Info
            </span>
            <h2 className="text-3xl font-bold text-gray-900 mb-3">Common medicines explained</h2>
            <p className="text-gray-400 max-w-md mx-auto text-sm leading-relaxed">
              Quick guides to medicines every Indian household should know about.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              {
                name: 'Paracetamol',
                brands: 'Dolo 650 · Crocin · Calpol',
                category: 'Fever & Pain',
                categoryColor: 'text-green-700 bg-green-50 border-green-200',
                iconBg: 'bg-green-50',
                iconColor: '#16A34A',
                desc: 'Most commonly used for fever and mild to moderate pain. Safe for adults and children at correct doses.',
                tip: 'Do not exceed 4g (4,000 mg) per day in adults.',
                tipColor: 'bg-amber-50 border-amber-200 text-amber-700',
              },
              {
                name: 'Cetirizine',
                brands: 'Zyrtec · Alerid · Cetzine',
                category: 'Allergy',
                categoryColor: 'text-blue-700 bg-blue-50 border-blue-200',
                iconBg: 'bg-blue-50',
                iconColor: '#2563EB',
                desc: 'Antihistamine for allergic rhinitis, hay fever, hives, and itching. Causes mild drowsiness in some.',
                tip: 'Best taken at night if drowsiness is a concern.',
                tipColor: 'bg-blue-50 border-blue-200 text-blue-700',
              },
              {
                name: 'Ibuprofen',
                brands: 'Brufen · Combiflam · Advil',
                category: 'Pain & Inflammation',
                categoryColor: 'text-orange-700 bg-orange-50 border-orange-200',
                iconBg: 'bg-orange-50',
                iconColor: '#EA580C',
                desc: 'NSAID for pain, fever, and inflammation. Found in combination products like Combiflam.',
                tip: 'Always take with food to protect the stomach.',
                tipColor: 'bg-orange-50 border-orange-200 text-orange-700',
              },
              {
                name: 'Amoxicillin',
                brands: 'Novamox · Mox · Amoxil',
                category: 'Antibiotic',
                categoryColor: 'text-red-700 bg-red-50 border-red-200',
                iconBg: 'bg-red-50',
                iconColor: '#DC2626',
                desc: 'Broad-spectrum antibiotic for bacterial infections. Requires a doctor\'s prescription in India.',
                tip: 'Complete the full course — never stop early.',
                tipColor: 'bg-red-50 border-red-200 text-red-700',
              },
              {
                name: 'Metformin',
                brands: 'Glycomet · Glucophage · Obimet',
                category: 'Diabetes',
                categoryColor: 'text-purple-700 bg-purple-50 border-purple-200',
                iconBg: 'bg-purple-50',
                iconColor: '#7C3AED',
                desc: 'First-line oral medication for Type 2 diabetes. Helps control blood sugar, taken with meals.',
                tip: 'Regular blood sugar monitoring is essential.',
                tipColor: 'bg-purple-50 border-purple-200 text-purple-700',
              },
              {
                name: 'Omeprazole',
                brands: 'Omez · Ocid · Prilosec',
                category: 'Acidity & GERD',
                categoryColor: 'text-teal-700 bg-teal-50 border-teal-200',
                iconBg: 'bg-teal-50',
                iconColor: '#0D9488',
                desc: 'Proton pump inhibitor (PPI) for acidity, GERD, and stomach ulcers. Very commonly prescribed.',
                tip: 'Best taken 30 minutes before a meal.',
                tipColor: 'bg-teal-50 border-teal-200 text-teal-700',
              },
            ].map(({ name, brands, category, categoryColor, iconBg, iconColor, desc, tip, tipColor }) => (
              <a
                key={name}
                href={`/?q=${encodeURIComponent(name)}`}
                className="group bg-white rounded-2xl border border-gray-100 p-6 flex flex-col shadow-sm hover:shadow-lg hover:-translate-y-1 hover:border-gray-200 transition-all duration-200 cursor-pointer"
              >
                {/* Icon + category row */}
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-10 h-10 ${iconBg} rounded-xl flex items-center justify-center`}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M9 3H5a2 2 0 00-2 2v4m6-6h10a2 2 0 012 2v4M9 3v18m0 0h10a2 2 0 002-2V9M9 21H5a2 2 0 01-2-2V9m0 0h18" stroke={iconColor} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                  <span className={`text-[10px] font-semibold px-2.5 py-1 rounded-full border ${categoryColor}`}>
                    {category}
                  </span>
                </div>

                {/* Name */}
                <h3 className="text-base font-bold text-gray-900 mb-0.5 group-hover:text-green-700 transition-colors duration-150">
                  {name}
                </h3>
                <p className="text-[11px] text-gray-400 mb-3 font-medium">{brands}</p>

                {/* Description */}
                <p className="text-xs text-gray-500 leading-relaxed flex-1 mb-4">{desc}</p>

                {/* Tip */}
                <div className={`rounded-xl px-3 py-2.5 border ${tipColor}`}>
                  <p className="text-[11px] leading-relaxed">
                    <span className="font-bold">Tip: </span>{tip}
                  </p>
                </div>

                {/* Search link */}
                <div className="flex items-center gap-1 mt-4 text-xs font-semibold text-gray-400 group-hover:text-green-600 transition-colors duration-150">
                  Search {name}
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* ── Disclaimer ── */}
      <section id="disclaimer" className="bg-white border-t border-gray-100 py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <span className="inline-block text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 rounded-full px-3 py-1 mb-5 uppercase tracking-wider">
              Disclaimer
            </span>
            <h2 className="text-3xl font-bold text-gray-900 mb-3">Important information</h2>
            <p className="text-gray-400 text-sm">Please read before using this service.</p>
          </div>

          <div className="space-y-3">
            {[
              {
                icon: (
                  <svg className="w-5 h-5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                ),
                iconBg: 'bg-amber-50',
                title: 'For educational purposes only',
                body: 'All information on MedDirectory is for general educational purposes only. It is not intended as medical advice, diagnosis, or treatment. Always consult a qualified healthcare professional (MBBS/MD) before taking, changing, or stopping any medication.',
              },
              {
                icon: (
                  <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                ),
                iconBg: 'bg-blue-50',
                title: 'U.S. FDA data — may differ from India',
                body: 'MedDirectory uses the U.S. FDA drug label database (openFDA). Drug formulations, approved uses, and dosage guidelines may differ between the United States and India. Indian equivalents shown are for reference only.',
              },
              {
                icon: (
                  <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                ),
                iconBg: 'bg-green-50',
                title: 'No liability for clinical decisions',
                body: 'MedDirectory India and its creators accept no liability for clinical decisions made based on information found here. Drug information can change — always verify with a licensed pharmacist or doctor.',
              },
              {
                icon: (
                  <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                ),
                iconBg: 'bg-red-50',
                title: 'Medical emergency — call for help',
                body: 'If someone is experiencing a medical emergency, call 112 (Emergency Services) or 1075 (National Health Helpline) immediately. Do not rely on this website in an emergency.',
              },
            ].map(({ icon, iconBg, title, body }) => (
              <div
                key={title}
                className="flex gap-4 bg-white rounded-2xl border border-gray-100 p-5 hover:border-gray-200 shadow-sm transition-colors"
              >
                <div className={`w-10 h-10 ${iconBg} rounded-xl flex items-center justify-center shrink-0`}>
                  {icon}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-gray-900 mb-1">{title}</p>
                  <p className="text-xs text-gray-500 leading-relaxed">{body}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Emergency strip */}
          <div
            className="mt-8 bg-red-50 border border-red-200 rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm"
          >
            <div>
              <p className="text-sm font-bold text-red-800 mb-1">Medical Emergency in India?</p>
              <p className="text-xs text-red-600">Call these numbers immediately — available 24/7</p>
            </div>
            <div className="flex gap-6">
              <div className="text-center">
                <p className="text-2xl font-black text-red-600 font-mono tracking-tight">112</p>
                <p className="text-[10px] text-red-500 font-medium">Emergency</p>
              </div>
              <div className="w-px bg-red-200" />
              <div className="text-center">
                <p className="text-2xl font-black text-red-600 font-mono tracking-tight">1075</p>
                <p className="text-[10px] text-red-500 font-medium">Health Helpline</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <TrustFeatures />

      <footer className="bg-gray-900 py-10 px-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-green-600 rounded-xl flex items-center justify-center">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect x="3" y="11" width="18" height="2" rx="1" fill="white" />
                <rect x="11" y="3" width="2" height="18" rx="1" fill="white" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-bold text-white">MedDirectory India</p>
              <p className="text-xs text-gray-500">Medicine information you can trust</p>
            </div>
          </div>
          <div className="flex gap-8 text-xs text-gray-500">
            <a href="#about" className="hover:text-white transition-colors">About</a>
            <a href="#health-info" className="hover:text-white transition-colors">Health Info</a>
            <a href="#disclaimer" className="hover:text-white transition-colors">Disclaimer</a>
          </div>
          <p className="text-xs text-gray-600 text-center">
            Data from openFDA · For education only<br />
            © 2026 MedDirectory India
          </p>
        </div>
      </footer>
    </div>
  );
}
