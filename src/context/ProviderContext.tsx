'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { ProviderConfig, ProviderId } from '@/types/provider';
import { INITIAL_PROVIDERS } from '@/lib/llm/provider-registry';
import { storage } from '@/lib/utils/storage';

interface ProviderContextType {
  providers: ProviderConfig[];
  activeProviderId: ProviderId;
  activeProvider: ProviderConfig;
  setProviders: React.Dispatch<React.SetStateAction<ProviderConfig[]>>;
  setActiveProviderId: (id: ProviderId) => void;
  updateProviderConfig: (id: ProviderId, updates: Partial<ProviderConfig>) => void;
}

const ProviderContext = createContext<ProviderContextType | undefined>(undefined);

export function ProviderProvider({ children }: { children: React.ReactNode }) {
  const [providers, setProviders] = useState<ProviderConfig[]>([]);
  const [activeProviderId, setActiveProviderIdState] = useState<ProviderId>('groq');

  // Load from localStorage on mount
  useEffect(() => {
    const savedProviders = storage.get<ProviderConfig[]>('logiquote_providers', []);
    const savedActiveId = storage.get<ProviderId>('logiquote_active_provider_id', 'groq');

    if (savedProviders.length > 0) {
      // Merge saved configurations into default providers in case schema updated
      const merged = INITIAL_PROVIDERS.map(p => {
        const saved = savedProviders.find(s => s.id === p.id);
        if (saved) {
          return {
            ...p,
            apiKey: storage.decryptKey(saved.apiKey),
            baseUrl: saved.baseUrl ?? p.baseUrl,
            model: saved.model || p.model,
            status: saved.status ?? p.status
          };
        }
        return p;
      });
      setProviders(merged);
    } else {
      setProviders(INITIAL_PROVIDERS);
    }
    setActiveProviderIdState(savedActiveId);
  }, []);

  const setActiveProviderId = (id: ProviderId) => {
    setActiveProviderIdState(id);
    storage.set('logiquote_active_provider_id', id);
  };

  const updateProviderConfig = (id: ProviderId, updates: Partial<ProviderConfig>) => {
    setProviders(prev => {
      const next = prev.map(p => {
        if (p.id === id) {
          const updated = { ...p, ...updates };
          return updated;
        }
        return p;
      });
      
      // Save obfuscated keys to storage
      const storageFriendly = next.map(p => ({
        ...p,
        apiKey: storage.encryptKey(p.apiKey)
      }));
      storage.set('logiquote_providers', storageFriendly);
      
      return next;
    });
  };

  const activeProvider = providers.find(p => p.id === activeProviderId) || INITIAL_PROVIDERS[0];

  // While mount state is loading, use static initial defaults
  const contextValue: ProviderContextType = {
    providers: providers.length > 0 ? providers : INITIAL_PROVIDERS,
    activeProviderId,
    activeProvider,
    setProviders,
    setActiveProviderId,
    updateProviderConfig
  };

  return (
    <ProviderContext.Provider value={contextValue}>
      {children}
    </ProviderContext.Provider>
  );
}

export function useProvider() {
  const context = useContext(ProviderContext);
  if (context === undefined) {
    throw new Error('useProvider must be used within a ProviderProvider');
  }
  return context;
}
