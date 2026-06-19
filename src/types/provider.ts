export type ProviderId = 'groq' | 'ollama' | 'nvidia' | 'openai' | 'anthropic' | 'gemini' | 'custom';

export interface ModelOption {
  id: string;
  name: string;
  contextWindow?: number;
  description?: string;
}

export interface ProviderConfig {
  id: ProviderId;
  name: string;
  apiKey: string;
  baseUrl?: string;
  model: string;
  availableModels: ModelOption[];
  isLocal: boolean;                    // No API key needed (e.g. Ollama)
  icon: string;                        // Lucide icon name
  color: string;                       // Brand color (hex)
  status: 'unconfigured' | 'configured' | 'testing' | 'connected' | 'error';
}
