'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Message } from '@/types/message';
import { ExtractionResult } from '@/types/shipment';
import { storage } from '@/lib/utils/storage';

export interface HistoryEntry {
  message: Message;
  extraction: ExtractionResult;
}

interface HistoryContextType {
  history: HistoryEntry[];
  addToHistory: (message: Message, extraction: ExtractionResult) => void;
  clearHistory: () => void;
}

const HistoryContext = createContext<HistoryContextType | undefined>(undefined);

export function HistoryProvider({ children }: { children: React.ReactNode }) {
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  // Load from storage on mount
  useEffect(() => {
    const saved = storage.get<HistoryEntry[]>('logiquote_history', []);
    setHistory(saved);
  }, []);

  const addToHistory = (message: Message, extraction: ExtractionResult) => {
    setHistory(prev => {
      // Avoid duplicate entries for the same message extraction
      const filtered = prev.filter(item => item.message.id !== message.id);
      const updated = [{ message, extraction }, ...filtered].slice(0, 50); // Keep max 50 entries
      storage.set('logiquote_history', updated);
      return updated;
    });
  };

  const clearHistory = () => {
    setHistory([]);
    storage.remove('logiquote_history');
  };

  return (
    <HistoryContext.Provider value={{ history, addToHistory, clearHistory }}>
      {children}
    </HistoryContext.Provider>
  );
}

export function useHistory() {
  const context = useContext(HistoryContext);
  if (context === undefined) {
    throw new Error('useHistory must be used within a HistoryProvider');
  }
  return context;
}
