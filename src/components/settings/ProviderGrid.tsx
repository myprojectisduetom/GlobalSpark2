'use client';

import { useState } from 'react';
import { useProvider } from '@/context/ProviderContext';
import { ProviderConfigCard } from './ProviderConfigCard';

export function ProviderGrid() {
  const { providers } = useProvider();
  const [expandedCardId, setExpandedCardId] = useState<string | null>('groq'); // Default Groq expanded

  const handleToggleExpand = (id: string) => {
    setExpandedCardId(prev => (prev === id ? null : id));
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-5 auto-rows-max">
      {providers.map((provider) => (
        <ProviderConfigCard
          key={provider.id}
          provider={provider}
          isExpanded={expandedCardId === provider.id}
          onToggleExpand={() => handleToggleExpand(provider.id)}
        />
      ))}
    </div>
  );
}
