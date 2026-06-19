'use client';

import { useState } from 'react';
import { useProvider } from '@/context/ProviderContext';
import { useHistory } from '@/context/HistoryContext';
import { Message } from '@/types/message';
import { ExtractionResult } from '@/types/shipment';
import { getFallbackResult } from '@/lib/extraction/fallback-results';

export function useExtraction() {
  const { activeProvider } = useProvider();
  const { addToHistory } = useHistory();
  
  const [isExtracting, setIsExtracting] = useState(false);
  const [pipelineStep, setPipelineStep] = useState<number>(0);
  const [result, setResult] = useState<ExtractionResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const extract = async (message: Message) => {
    setIsExtracting(true);
    setError(null);
    setResult(null);
    setPipelineStep(1); // 1. Message Received

    const startTime = Date.now();

    // Run animation steps at predefined intervals to make the processing feel realistic
    // Total animation: ~2.5 seconds
    const animatePipeline = async () => {
      await new Promise(r => setTimeout(r, 400));
      setPipelineStep(2); // 2. NLP Parsing
      await new Promise(r => setTimeout(r, 800));
      setPipelineStep(3); // 3. Entity Extraction
      await new Promise(r => setTimeout(r, 600));
      setPipelineStep(4); // 4. Validation & Normalisation
      await new Promise(r => setTimeout(r, 400));
      setPipelineStep(5); // 5. Quote Ready
    };

    const apiCallPromise = (async () => {
      // If the provider has no API key configured and is not local, automatically fallback to cache
      if (!activeProvider.isLocal && !activeProvider.apiKey) {
        console.warn(`Provider ${activeProvider.name} is not configured. Using fallback cache.`);
        const fallback = getFallbackResult(message.id);
        if (fallback) {
          return { ...fallback, providerUsed: activeProvider.name, modelUsed: activeProvider.model };
        }
        throw new Error(`Please configure an API Key for ${activeProvider.name} in Settings.`);
      }

      try {
        const res = await fetch('/api/extract', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: message.body,
            channel: message.channel,
            providerConfig: activeProvider
          })
        });

        if (!res.ok) {
          const errData = await res.json();
          throw new Error(errData.error || `HTTP error! status: ${res.status}`);
        }

        const data: ExtractionResult = await res.json();
        return data;
      } catch (err: any) {
        console.error("API extraction failed, trying fallback cache:", err);
        // Fallback safety net
        const fallback = getFallbackResult(message.id);
        if (fallback) {
          return {
            ...fallback,
            isCached: true,
            providerUsed: activeProvider.name,
            modelUsed: activeProvider.model
          };
        }
        throw new Error(err.message || 'Failed to connect to extraction server.');
      }
    })();

    try {
      // Run both in parallel but ensure the animation takes at least its step timings
      const [apiResult] = await Promise.all([apiCallPromise, animatePipeline()]);
      
      const finalResult: ExtractionResult = {
        ...apiResult,
        processingTimeMs: Date.now() - startTime
      };
      
      console.log(finalResult);
      setResult(finalResult);
      addToHistory(message, finalResult);
      return finalResult;
    } catch (err: any) {
      setError(err.message);
      setPipelineStep(0);
      return null;
    } finally {
      setIsExtracting(false);
    }
  };

  return {
    extract,
    isExtracting,
    pipelineStep,
    result,
    error,
    setResult
  };
}
