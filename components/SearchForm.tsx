'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { SearchBar } from './SearchBar';

interface SearchFormProps {
  initialQuery?: string;
  placeholder?: string;
}

export function SearchForm({ initialQuery = '', placeholder }: SearchFormProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  // Reset loading when server response arrives (initialQuery updates with the resolved page)
  useEffect(() => {
    setIsLoading(false);
  }, [initialQuery]);

  const handleSearch = (query: string) => {
    setIsLoading(true);
    router.push(query ? `/?q=${encodeURIComponent(query)}` : '/');
  };

  return (
    <div className="w-full">
      {/* key forces a full remount on query change so SearchBar's internal value resets
          to the new initialValue — avoids a controlled/uncontrolled state conflict */}
      <SearchBar
        key={initialQuery}
        initialValue={initialQuery}
        onSearch={handleSearch}
        isLoading={isLoading}
        placeholder={placeholder}
      />
    </div>
  );
}
