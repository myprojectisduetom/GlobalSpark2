import { createOpenAI } from '@ai-sdk/openai';
import { createAnthropic } from '@ai-sdk/anthropic';
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { createGroq } from '@ai-sdk/groq';
import { createOllama } from 'ollama-ai-provider';
import { ProviderConfig } from '@/types/provider';

export function createProviderModel(config: ProviderConfig) {
  if (!config.isLocal && !config.apiKey && typeof window !== 'undefined') {
    throw new Error(`API key is required for provider ${config.name}`);
  }

  // Use config's API key. If empty and on server side, let Vercel AI SDK look for default env vars.
  const apiKey = config.apiKey || undefined;

  switch (config.id) {
    case 'groq':
      return createGroq({ apiKey: apiKey })(config.model);
      
    case 'ollama':
      return createOllama({ baseURL: config.baseUrl || 'http://localhost:11434/api' })(config.model);
      
    case 'nvidia':
      // NVIDIA NIM API is fully OpenAI-compatible
      return createOpenAI({
        apiKey: apiKey,
        baseURL: config.baseUrl || 'https://integrate.api.nvidia.com/v1',
      })(config.model);
      
    case 'openai':
      return createOpenAI({ apiKey: apiKey })(config.model);
      
    case 'anthropic':
      return createAnthropic({ apiKey: apiKey })(config.model);
      
    case 'gemini':
      return createGoogleGenerativeAI({ apiKey: apiKey })(config.model);
      
    case 'custom':
      if (!config.baseUrl) {
        throw new Error('Base URL is required for Custom OpenAI-compatible provider');
      }
      return createOpenAI({
        apiKey: apiKey,
        baseURL: config.baseUrl,
      })(config.model);
      
    default:
      throw new Error(`Unsupported provider: ${(config as any).id}`);
  }
}
