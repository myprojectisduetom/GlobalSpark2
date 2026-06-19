'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Copy, Check } from 'lucide-react';
import { toast } from 'sonner';

interface JsonViewerProps {
  data: any;
}

export function JsonViewer({ data }: JsonViewerProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(JSON.stringify(data, null, 2));
    setCopied(true);
    toast.success("Copied to Clipboard", {
      description: "JSON payload copied for integration inspection.",
    });
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative w-full rounded-xl border border-glass glass bg-black/40 overflow-hidden text-left">
      {/* Top Header bar */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-glass bg-glass/20">
        <span className="text-[10px] uppercase font-bold tracking-wider text-text-secondary">
          ERP Structured JSON Payload
        </span>
        <Button
          variant="ghost"
          size="icon"
          onClick={handleCopy}
          className="h-7 w-7 text-text-secondary hover:text-text-primary hover:bg-glass"
          title="Copy JSON to clipboard"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
        </Button>
      </div>

      {/* Code body block */}
      <pre className="p-4 overflow-x-auto text-[11px] font-mono leading-relaxed text-cyan-400 dark:text-cyan-300 max-h-[300px]">
        <code>{JSON.stringify(data, null, 2)}</code>
      </pre>
    </div>
  );
}
