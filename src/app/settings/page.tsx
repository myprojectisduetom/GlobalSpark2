'use client';

import { ProviderGrid } from '@/components/settings/ProviderGrid';
import { ShieldAlert, Info, KeyRound } from 'lucide-react';

export default function SettingsPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 text-text-primary flex-grow">
      {/* Title */}
      <div className="mb-8 text-left">
        <h1 className="text-3xl font-extrabold tracking-tight">
          AI Provider Settings
        </h1>
        <p className="mt-2 text-sm text-text-secondary">
          Configure API credentials, endpoints, and default LLM models for shipment variable extraction.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Cards Grid */}
        <div className="lg:col-span-2">
          <ProviderGrid />
        </div>

        {/* Right: Info / Helper panel */}
        <div className="space-y-6 text-left">
          {/* Key security banner */}
          <div className="p-4 rounded-xl glass border border-glass bg-glass/20">
            <h3 className="text-sm font-bold flex items-center gap-2 mb-2">
              <KeyRound className="h-4 w-4 text-accent-blue" />
              API Key Security
            </h3>
            <p className="text-xs text-text-secondary leading-relaxed">
              Your API keys are stored entirely locally in your browser\'s <code>localStorage</code>. They are sent directly to the LLM providers via Next.js secure API endpoints. No database stores your credentials.
            </p>
          </div>

          {/* Ollama instructions */}
          <div className="p-4 rounded-xl glass border border-glass bg-glass/20">
            <h3 className="text-sm font-bold flex items-center gap-2 mb-2">
              <Info className="h-4 w-4 text-accent-cyan" />
              Running Ollama Locally
            </h3>
            <p className="text-xs text-text-secondary leading-relaxed mb-3">
              To use Ollama as a zero-cost local fallback:
            </p>
            <ol className="text-xs text-text-secondary list-decimal list-inside space-y-1.5 leading-relaxed">
              <li>Install Ollama from <a href="https://ollama.com" target="_blank" rel="noreferrer" className="text-accent-cyan underline">ollama.com</a></li>
              <li>Start your local server</li>
              <li>Pull a model, e.g. <code>ollama pull llama3</code></li>
              <li>Click <strong>Auto-Detect Models</strong> to link it.</li>
            </ol>
          </div>

          {/* NIM details */}
          <div className="p-4 rounded-xl glass border border-glass bg-glass/20">
            <h3 className="text-sm font-bold flex items-center gap-2 mb-2">
              <ShieldAlert className="h-4 w-4 text-green-500" />
              NVIDIA NIM Integration
            </h3>
            <p className="text-xs text-text-secondary leading-relaxed">
              NVIDIA NIM offers high-performance GPU-accelerated inference. Get a free developer key with 1000 credits from <a href="https://build.nvidia.com" target="_blank" rel="noreferrer" className="text-green-500 underline">build.nvidia.com</a> and use Llama 3.1 70B Instruct at ultra low latencies.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
