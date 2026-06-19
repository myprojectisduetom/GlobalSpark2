'use client';

import { useState } from 'react';
import { ProviderConfig, ModelOption } from '@/types/provider';
import { useProvider } from '@/context/ProviderContext';
import { Card, CardHeader, CardContent, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Zap, Cpu, Activity, Sparkles, Brain, Globe, Settings, 
  Eye, EyeOff, CheckCircle2, XCircle, AlertCircle, RefreshCw, Star 
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const PROVIDER_ICONS: Record<string, any> = {
  Zap, Cpu, Activity, Sparkles, Brain, Globe, Settings
};

interface ProviderConfigCardProps {
  provider: ProviderConfig;
  isExpanded: boolean;
  onToggleExpand: () => void;
}

export function ProviderConfigCard({ provider, isExpanded, onToggleExpand }: ProviderConfigCardProps) {
  const { activeProviderId, setActiveProviderId, updateProviderConfig } = useProvider();

  const [apiKey, setApiKey] = useState(provider.apiKey);
  const [baseUrl, setBaseUrl] = useState(provider.baseUrl || '');
  const [selectedModel, setSelectedModel] = useState(provider.model);
  const [showKey, setShowKey] = useState(false);
  
  const [isTesting, setIsTesting] = useState(false);
  const [testStatus, setTestStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [testError, setTestError] = useState<string | null>(null);
  const [latency, setLatency] = useState<number | null>(null);
  
  const [isDetectingModels, setIsDetectingModels] = useState(false);
  const [detectedModels, setDetectedModels] = useState<ModelOption[]>(provider.availableModels);

  const isActive = activeProviderId === provider.id;
  const Icon = PROVIDER_ICONS[provider.icon] || Settings;

  // Ollama model auto-detection
  const handleDetectOllamaModels = async () => {
    setIsDetectingModels(true);
    try {
      const url = baseUrl ? `${baseUrl}/api/tags` : 'http://localhost:11434/api/tags';
      const response = await fetch(url).catch(() => null);
      
      if (response && response.ok) {
        const data = await response.json();
        const models: ModelOption[] = data.models.map((m: any) => ({
          id: m.name,
          name: m.name,
          description: `Size: ${(m.size / (1024 * 1024 * 1024)).toFixed(2)} GB`
        }));
        setDetectedModels(models);
        updateProviderConfig(provider.id, { availableModels: models });
        
        if (models.length > 0) {
          setSelectedModel(models[0].id);
          updateProviderConfig(provider.id, { model: models[0].id });
        }
        
        toast.success("Models Detected Successfully", {
          description: `Found ${models.length} local Ollama models.`,
        });
      } else {
        throw new Error("Could not connect to Ollama. Make sure Ollama is running local server at " + url);
      }
    } catch (err: any) {
      toast.error("Ollama Detection Failed", {
        description: err.message || "Is Ollama running locally?",
      });
    } finally {
      setIsDetectingModels(false);
    }
  };

  const handleSave = () => {
    updateProviderConfig(provider.id, {
      apiKey,
      baseUrl: provider.id === 'ollama' || provider.id === 'custom' || provider.id === 'nvidia' ? baseUrl : provider.baseUrl,
      model: selectedModel,
      status: apiKey || provider.isLocal ? 'configured' : 'unconfigured'
    });
    
    toast.success("Configuration Saved", {
      description: `${provider.name} settings updated successfully.`,
    });
  };

  const handleTestConnection = async () => {
    setIsTesting(true);
    setTestStatus('idle');
    setTestError(null);
    setLatency(null);
    
    try {
      const res = await fetch('/api/test-connection', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          providerConfig: {
            ...provider,
            apiKey,
            baseUrl: provider.id === 'ollama' || provider.id === 'custom' || provider.id === 'nvidia' ? baseUrl : provider.baseUrl,
            model: selectedModel
          }
        })
      });

      const data = await res.json();
      
      if (res.ok && data.success) {
        setTestStatus('success');
        setLatency(data.latencyMs);
        updateProviderConfig(provider.id, { status: 'connected' });
        toast.success("Connection Succeeded", {
          description: `Latency: ${data.latencyMs}ms. Provider is active and responding.`,
        });
      } else {
        throw new Error(data.error || 'Unknown connection error');
      }
    } catch (err: any) {
      setTestStatus('error');
      setTestError(err.message || 'API connection failed');
      updateProviderConfig(provider.id, { status: 'error' });
      toast.error("Connection Failed", {
        description: err.message || "Failed to reach provider endpoint.",
      });
    } finally {
      setIsTesting(false);
    }
  };

  const getStatusBadge = () => {
    const s = provider.status;
    if (s === 'connected') {
      return <span className="flex items-center gap-1 text-xs font-semibold text-green-500"><CheckCircle2 className="h-3.5 w-3.5" /> Connected</span>;
    }
    if (s === 'error') {
      return <span className="flex items-center gap-1 text-xs font-semibold text-red-500"><XCircle className="h-3.5 w-3.5" /> Error</span>;
    }
    if (s === 'configured') {
      return <span className="flex items-center gap-1 text-xs font-semibold text-blue-500"><AlertCircle className="h-3.5 w-3.5" /> Ready</span>;
    }
    return <span className="text-xs font-semibold text-text-secondary">Unconfigured</span>;
  };

  return (
    <Card className={cn(
      "glass border-glass transition-all duration-300 overflow-hidden",
      isActive ? "ring-2 ring-accent-primary shadow-xl scale-[1.01]" : "hover:border-glass-border/30",
      isExpanded ? "md:col-span-2 row-span-2" : ""
    )}>
      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-glass border border-glass" style={{ color: provider.color }}>
            <Icon className="h-5 w-5" />
          </div>
          <div>
            <CardTitle className="text-base font-bold text-text-primary flex items-center gap-2">
              {provider.name}
              {isActive && (
                <span className="flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-accent-primary/10 border border-accent-primary/20 text-[10px] font-bold text-accent-primary dark:text-accent-cyan">
                  <Star className="h-3 w-3 fill-current" /> Active
                </span>
              )}
            </CardTitle>
            <CardDescription className="text-xs text-text-secondary truncate max-w-xs mt-1">
              Model: {provider.model || 'None selected'}
            </CardDescription>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          {getStatusBadge()}
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={onToggleExpand}
            className="text-xs font-semibold glass-hover"
          >
            {isExpanded ? 'Collapse' : 'Configure'}
          </Button>
        </div>
      </CardHeader>

      {isExpanded && (
        <CardContent className="space-y-4 border-t border-glass pt-5 text-left text-text-primary">
          {/* Base URL */}
          {(provider.id === 'ollama' || provider.id === 'custom' || provider.id === 'nvidia') && (
            <div className="space-y-1.5">
              <Label htmlFor={`url-${provider.id}`} className="text-xs font-semibold">
                {provider.id === 'ollama' ? 'Local Server Base URL' : 'API Endpoint Base URL'}
              </Label>
              <Input
                id={`url-${provider.id}`}
                placeholder={provider.id === 'ollama' ? 'http://localhost:11434' : 'https://api.example.com/v1'}
                value={baseUrl}
                onChange={(e) => setBaseUrl(e.target.value)}
                className="glass border-glass focus:ring-accent-primary text-sm h-10"
              />
            </div>
          )}

          {/* API Key */}
          {!provider.isLocal && (
            <div className="space-y-1.5">
              <Label htmlFor={`key-${provider.id}`} className="text-xs font-semibold">
                API Key
              </Label>
              <div className="relative">
                <Input
                  id={`key-${provider.id}`}
                  type={showKey ? 'text' : 'password'}
                  placeholder={provider.apiKey ? '••••••••••••••••••••••••' : `Enter ${provider.name} API Key`}
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  className="glass border-glass focus:ring-accent-primary text-sm h-10 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowKey(!showKey)}
                  className="absolute right-3 top-3 text-text-secondary hover:text-text-primary"
                >
                  {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <p className="text-[10px] text-text-secondary">
                * Keys are saved only in your browser\'s localStorage and never sent anywhere else.
              </p>
            </div>
          )}

          {/* Model Selector */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-semibold">LLM Model</Label>
              {provider.id === 'ollama' && (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={handleDetectOllamaModels}
                  disabled={isDetectingModels}
                  className="h-6 text-[10px] px-2 font-bold bg-glass glass-border glass-hover"
                >
                  {isDetectingModels ? (
                    <RefreshCw className="h-3 w-3 animate-spin mr-1" />
                  ) : (
                    <RefreshCw className="h-3 w-3 mr-1" />
                  )}
                  Auto-Detect Models
                </Button>
              )}
            </div>
            
            <Select value={selectedModel} onValueChange={setSelectedModel}>
              <SelectTrigger className="glass border-glass text-sm h-10">
                <SelectValue placeholder="Select a model" />
              </SelectTrigger>
              <SelectContent className="glass border-glass text-text-primary">
                {detectedModels.map((m) => (
                  <SelectItem key={m.id} value={m.id} className="focus:bg-glass">
                    <div className="flex flex-col text-left">
                      <span className="font-semibold text-sm">{m.name}</span>
                      {m.description && <span className="text-[10px] text-text-secondary mt-0.5">{m.description}</span>}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Connection Test Results */}
          {testStatus !== 'idle' && (
            <div className={cn(
              "p-3 rounded-lg border text-xs flex items-start gap-2",
              testStatus === 'success' 
                ? "bg-green-500/10 border-green-500/20 text-green-400" 
                : "bg-red-500/10 border-red-500/20 text-red-400"
            )}>
              {testStatus === 'success' ? (
                <>
                  <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold">Test Connection Succeeded</p>
                    <p className="mt-1">Response Latency: {latency}ms. Connection validated.</p>
                  </div>
                </>
              ) : (
                <>
                  <XCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold">Test Connection Failed</p>
                    <p className="mt-1">{testError}</p>
                  </div>
                </>
              )}
            </div>
          )}
        </CardContent>
      )}

      {isExpanded && (
        <CardFooter className="flex justify-between border-t border-glass pt-4 pb-4">
          <div className="flex gap-2">
            <Button 
              size="sm" 
              onClick={handleSave}
              className="bg-accent-primary hover:bg-accent-primary/90 text-white text-xs font-bold px-4 h-9"
            >
              Save Configuration
            </Button>
            <Button 
              size="sm" 
              variant="outline" 
              onClick={handleTestConnection}
              disabled={isTesting || (!provider.isLocal && !apiKey)}
              className="glass glass-border glass-hover border-glass text-xs font-semibold px-4 h-9"
            >
              {isTesting ? (
                <>
                  <RefreshCw className="h-3.5 w-3.5 animate-spin mr-1.5" /> Testing...
                </>
              ) : (
                'Test Connection'
              )}
            </Button>
          </div>
          
          <Button
            size="sm"
            variant={isActive ? "secondary" : "default"}
            disabled={isActive}
            onClick={() => {
              setActiveProviderId(provider.id);
              toast.success("Active Provider Set", {
                description: `${provider.name} is now your default LLM extractor.`,
              });
            }}
            className={cn(
              "text-xs font-bold h-9 px-4",
              isActive 
                ? "bg-glass border border-glass text-text-secondary cursor-not-allowed" 
                : "bg-glass border border-glass glass-hover text-text-primary"
            )}
          >
            {isActive ? 'Active' : 'Set as Active'}
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}
