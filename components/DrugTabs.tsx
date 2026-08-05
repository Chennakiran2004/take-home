'use client';

import React, { useState } from 'react';
import { NormalizedMedicine } from '@/types/medicine';

interface DrugTabsProps {
  medicine: NormalizedMedicine;
}

const tabs = ['Overview', 'Uses', 'Ingredients', 'Dosage', 'Warnings'] as const;
type Tab = typeof tabs[number];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6">
      <h3 className="text-base font-semibold text-gray-900 mb-4">{title}</h3>
      {children}
    </div>
  );
}

function BulletList({ items }: { items: string[] }) {
  if (items[0] === 'Not listed on label') {
    return <p className="text-sm text-gray-400 italic">Information not available from the official source.</p>;
  }
  return (
    <ul className="space-y-2">
      {items.map((item, i) => (
        <li key={i} className="flex gap-3 text-sm text-gray-600 leading-relaxed">
          <span className="w-1.5 h-1.5 rounded-full bg-green-500 mt-2 shrink-0" />
          {item}
        </li>
      ))}
    </ul>
  );
}

function OverviewTab({ medicine }: { medicine: NormalizedMedicine }) {
  return (
    <div className="space-y-4">
      <Section title="What is it used for?">
        <BulletList items={medicine.indications} />
      </Section>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Section title="Active Ingredient">
          <p className="text-sm text-gray-700">
            {medicine.activeIngredients[0] === 'Not listed on label'
              ? 'Information not available from the official source.'
              : medicine.activeIngredients.join(', ')}
          </p>
        </Section>
        <Section title="Drug Type">
          <p className="text-sm text-gray-700">
            {medicine.purpose[0] === 'Not listed on label'
              ? 'Information not available from the official source.'
              : medicine.purpose.join(', ')}
          </p>
        </Section>
      </div>
      {/* Disclaimer cards */}
      <div className="bg-green-50 border border-green-200 rounded-2xl p-4">
        <div className="flex gap-3">
          <svg className="w-5 h-5 text-green-600 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div>
            <p className="text-sm font-semibold text-green-800 mb-1">Disclaimer</p>
            <p className="text-xs text-green-700 leading-relaxed">
              This information is for educational purposes only and not a substitute for professional medical advice, diagnosis, or treatment.
            </p>
          </div>
        </div>
      </div>
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4">
        <div className="flex gap-3">
          <svg className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <div>
            <p className="text-sm font-semibold text-amber-800 mb-1">Important</p>
            <p className="text-xs text-amber-700 leading-relaxed">
              If symptoms persist or worsen, consult a doctor. Always read the label before use.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function WarningsTab({ medicine }: { medicine: NormalizedMedicine }) {
  return (
    <div className="space-y-4">
      {medicine.warnings[0] !== 'Not listed on label' && (
        <Section title="General Warnings">
          <BulletList items={medicine.warnings} />
        </Section>
      )}
      {medicine.doNotUse.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-5">
          <p className="text-sm font-semibold text-red-700 uppercase tracking-wide mb-3">Do Not Use If</p>
          <ul className="space-y-2">
            {medicine.doNotUse.map((p, i) => (
              <li key={i} className="flex gap-3 text-sm text-red-800 leading-relaxed">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 mt-2 shrink-0" />
                {p}
              </li>
            ))}
          </ul>
        </div>
      )}
      {medicine.askDoctor.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5">
          <p className="text-sm font-semibold text-amber-700 uppercase tracking-wide mb-3">Ask a Doctor Before Use If</p>
          <ul className="space-y-2">
            {medicine.askDoctor.map((p, i) => (
              <li key={i} className="flex gap-3 text-sm text-amber-800 leading-relaxed">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-2 shrink-0" />
                {p}
              </li>
            ))}
          </ul>
        </div>
      )}
      {medicine.stopUse.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5">
          <p className="text-sm font-semibold text-amber-700 uppercase tracking-wide mb-3">Stop Use and See a Doctor If</p>
          <ul className="space-y-2">
            {medicine.stopUse.map((p, i) => (
              <li key={i} className="flex gap-3 text-sm text-amber-800 leading-relaxed">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-2 shrink-0" />
                {p}
              </li>
            ))}
          </ul>
        </div>
      )}
      {medicine.doNotUse.length === 0 && medicine.askDoctor.length === 0 && medicine.stopUse.length === 0 && (
        <Section title="Warnings">
          <BulletList items={medicine.warnings} />
        </Section>
      )}
    </div>
  );
}

export function DrugTabs({ medicine }: DrugTabsProps) {
  const [active, setActive] = useState<Tab>('Overview');

  return (
    <div>
      {/* Tab bar */}
      <div className="flex overflow-x-auto border-b border-gray-200 mb-6 gap-0 -mx-0 hide-scrollbar">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActive(tab)}
            className={`shrink-0 px-5 py-3 text-sm font-medium border-b-2 transition-colors ${
              active === tab
                ? 'border-green-600 text-green-700'
                : 'border-transparent text-gray-500 hover:text-gray-800'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {active === 'Overview' && <OverviewTab medicine={medicine} />}
      {active === 'Uses' && (
        <Section title={`What is ${medicine.brandName} used for?`}>
          <BulletList items={medicine.indications} />
        </Section>
      )}
      {active === 'Ingredients' && (
        <div className="space-y-4">
          <Section title="Active Ingredients">
            <BulletList items={medicine.activeIngredients} />
          </Section>
          <Section title="Inactive Ingredients">
            <BulletList items={medicine.inactiveIngredients} />
          </Section>
        </div>
      )}
      {active === 'Dosage' && (
        <Section title={`How to Take ${medicine.brandName}`}>
          <BulletList items={medicine.dosage} />
        </Section>
      )}
      {active === 'Warnings' && <WarningsTab medicine={medicine} />}
    </div>
  );
}
