import { ProviderConfig, ProviderId } from '@/types/provider';

export const PROVIDER_DEFAULTS: Record<ProviderId, Omit<ProviderConfig, 'apiKey' | 'baseUrl' | 'status'>> = {
  groq: {
    id: 'groq',
    name: 'Groq Cloud',
    model: 'llama-3.1-70b-versatile',
    availableModels: [
      { id: 'llama-3.1-70b-versatile', name: 'Llama 3.1 70B (Versatile)', contextWindow: 131072, description: 'Highly accurate, recommended default' },
      { id: 'llama-3.1-8b-instant', name: 'Llama 3.1 8B (Instant)', contextWindow: 131072, description: 'Super fast, low latency' },
      { id: 'mixtral-8x7b-32768', name: 'Mixtral 8x7B Instruct', contextWindow: 32768, description: 'Excellent reasoning capabilities' }
    ],
    isLocal: false,
    icon: 'Zap',
    color: '#f55036'
  },
  ollama: {
    id: 'ollama',
    name: 'Ollama (Local)',
    model: 'llama3',
    availableModels: [
      { id: 'llama3', name: 'Llama 3', contextWindow: 8192, description: 'Local standard model' },
      { id: 'mistral', name: 'Mistral 7B', contextWindow: 8192, description: 'Great general purpose local model' },
      { id: 'phi3', name: 'Phi 3', contextWindow: 4096, description: 'Lightweight local model' }
    ],
    isLocal: true,
    icon: 'Cpu',
    color: '#ffffff'
  },
  nvidia: {
    id: 'nvidia',
    name: 'NVIDIA NIM',
    model: 'meta/llama-3.1-70b-instruct',
    availableModels: [
      { id: 'meta/llama-3.1-70b-instruct', name: 'Llama 3.1 70B Instruct', contextWindow: 131072, description: 'GPU accelerated enterprise model' },
      { id: 'meta/llama-3.1-8b-instruct', name: 'Llama 3.1 8B Instruct', contextWindow: 131072, description: 'Fast enterprise model' },
      { id: 'mistralai/mixtral-8x7b-instruct-v0.1', name: 'Mixtral 8x7B Instruct', contextWindow: 32768, description: 'High throughput MoE model' }
    ],
    isLocal: false,
    icon: 'Activity',
    color: '#76b900'
  },
  openai: {
    id: 'openai',
    name: 'OpenAI',
    model: 'gpt-4o-mini',
    availableModels: [
      { id: 'gpt-4o-mini', name: 'GPT-4o Mini', contextWindow: 128000, description: 'Cost-efficient, fast, highly intelligent' },
      { id: 'gpt-4o', name: 'GPT-4o', contextWindow: 128000, description: 'Flagship model, maximum intelligence' },
      { id: 'gpt-4-turbo', name: 'GPT-4 Turbo', contextWindow: 128000, description: 'Legacy reasoning model' },
      { id: 'gpt-3.5-turbo', name: 'GPT-3.5 Turbo', contextWindow: 16384, description: 'Legacy fast model' }
    ],
    isLocal: false,
    icon: 'Sparkles',
    color: '#10a37f'
  },
  anthropic: {
    id: 'anthropic',
    name: 'Anthropic Claude',
    model: 'claude-3-5-sonnet-20241022',
    availableModels: [
      { id: 'claude-3-5-sonnet-20241022', name: 'Claude 3.5 Sonnet', contextWindow: 200000, description: 'State-of-the-art logistics extraction' },
      { id: 'claude-3-5-haiku-20241022', name: 'Claude 3.5 Haiku', contextWindow: 200000, description: 'Fastest Claude model, highly capable' }
    ],
    isLocal: false,
    icon: 'Brain',
    color: '#d97706'
  },
  gemini: {
    id: 'gemini',
    name: 'Google Gemini',
    model: 'gemini-2.5-flash',
    availableModels: [
      { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash', contextWindow: 1048576, description: 'Next-gen multimodal, massive context' },
      { id: 'gemini-2.0-flash', name: 'Gemini 2.0 Flash', contextWindow: 1048576, description: 'Recommended default flash model' },
      { id: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro', contextWindow: 2097152, description: 'Deep logical reasoning model' },
      { id: 'gemini-1.5-flash', name: 'Gemini 1.5 Flash', contextWindow: 1048576, description: 'Fast general-purpose model' }
    ],
    isLocal: false,
    icon: 'Globe',
    color: '#4285f4'
  },
  custom: {
    id: 'custom',
    name: 'Custom OpenAI Endpoint',
    model: '',
    availableModels: [
      { id: 'custom-model', name: 'Custom Model (Specify below)', description: 'Connects to any OpenAI-compatible API' }
    ],
    isLocal: false,
    icon: 'Settings',
    color: '#8b5cf6'
  }
};

export const INITIAL_PROVIDERS: ProviderConfig[] = (Object.keys(PROVIDER_DEFAULTS) as ProviderId[]).map((key) => ({
  ...PROVIDER_DEFAULTS[key],
  apiKey: '',
  baseUrl: key === 'ollama' ? 'http://localhost:11434' : '',
  status: 'unconfigured'
}));
