import React from 'react';
import Link from 'next/link';

interface AppHeaderProps {
  backLink?: boolean;
}

function PillIcon() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#16A34A" />
      <path d="M10 16C10 12.686 12.686 10 16 10C19.314 10 22 12.686 22 16C22 19.314 19.314 22 16 22C12.686 22 10 19.314 10 16Z" fill="white" fillOpacity="0.2" />
      <rect x="9" y="14.5" width="14" height="3" rx="1.5" fill="white" />
      <path d="M16 9V23" stroke="white" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function AppHeader({ backLink = false }: AppHeaderProps) {
  return (
    <header className="bg-white border-b border-gray-200 px-4 sm:px-6 lg:px-8 py-3 shrink-0 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
          <PillIcon />
          <div className="hidden sm:block">
            <span className="text-base font-bold text-gray-900 leading-none block group-hover:text-green-700 transition-colors">
              MedDirectory
            </span>
            <span className="text-[11px] text-gray-500 leading-none">Medicine Information you can trust</span>
          </div>
          <span className="sm:hidden text-base font-bold text-gray-900">MedDirectory</span>
        </Link>

        {/* Nav — desktop */}
        <nav className="hidden md:flex items-center gap-6" aria-label="Main navigation">
          <Link href="/" className="text-sm text-gray-600 hover:text-green-700 transition-colors font-medium">Home</Link>
          <Link href="/#about" className="text-sm text-gray-600 hover:text-green-700 transition-colors font-medium">About</Link>
          <Link href="/#health-info" className="text-sm text-gray-600 hover:text-green-700 transition-colors font-medium">Health Info</Link>
          <Link href="/#disclaimer" className="text-sm text-gray-600 hover:text-green-700 transition-colors font-medium">Disclaimer</Link>
        </nav>

        {/* Right: search icon or back */}
        {backLink ? (
          <Link
            href="/"
            className="flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-green-700 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to results
          </Link>
        ) : (
          <form action="/" method="get" className="hidden lg:flex items-center gap-2 bg-gray-50 border border-gray-200 hover:border-green-300 focus-within:border-green-400 focus-within:ring-2 focus-within:ring-green-100 rounded-xl px-3 py-2 w-52 transition-colors">
            <svg className="w-4 h-4 text-gray-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              name="q"
              placeholder="Search medicine..."
              className="text-sm text-gray-700 placeholder-gray-400 flex-1 bg-transparent outline-none"
              aria-label="Quick medicine search"
            />
          </form>
        )}
      </div>
    </header>
  );
}
