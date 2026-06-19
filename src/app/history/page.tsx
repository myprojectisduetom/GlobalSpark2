'use client';

import { useHistory } from '@/context/HistoryContext';
import { Button } from '@/components/ui/button';
import { calculatePricing, CURRENCY_SYMBOLS } from '@/lib/extraction/pricing';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { 
  Trash2, Mail, MessageCircle, Hash, MessageSquare, 
  ArrowRight, Brain, AlertCircle, ChevronRight, Eye 
} from 'lucide-react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { ExtractedFields } from '@/components/quote/ExtractedFields';
import { JsonViewer } from '@/components/quote/JsonViewer';

export default function HistoryPage() {
  const { history, clearHistory } = useHistory();
  
  const [selectedEntry, setSelectedEntry] = useState<any | null>(null);
  const [modalTab, setModalTab] = useState<'fields' | 'json'>('fields');
  const [currency, setCurrency] = useState<'USD' | 'EUR' | 'INR'>('USD');

  const handleClear = () => {
    clearHistory();
    toast.success("History Cleared", {
      description: "Quotation extraction history logs deleted from local browser cache.",
    });
  };

  const getChannelIcon = (channel: string) => {
    switch (channel) {
      case 'email':
        return <Mail className="h-4 w-4 text-blue-500" />;
      case 'whatsapp':
        return <MessageCircle className="h-4 w-4 text-green-500" />;
      case 'slack':
        return <Hash className="h-4 w-4 text-purple-500" />;
      default:
        return <MessageSquare className="h-4 w-4 text-cyan-500" />;
    }
  };

  const getConfidenceBadge = (score: number) => {
    const scorePct = Math.round(score * 100);
    if (score >= 0.8) {
      return <Badge className="bg-green-500/10 hover:bg-green-500/10 text-green-500 border border-green-500/20 font-bold">{scorePct}%</Badge>;
    }
    if (score >= 0.5) {
      return <Badge className="bg-amber-500/10 hover:bg-amber-500/10 text-amber-500 border border-amber-500/20 font-bold">{scorePct}%</Badge>;
    }
    return <Badge className="bg-red-500/10 hover:bg-red-500/10 text-red-500 border border-red-500/20 font-bold">{scorePct}%</Badge>;
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 text-text-primary flex-grow text-left">
      {/* Title */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Quotation History</h1>
          <p className="mt-2 text-sm text-text-secondary">
            Logs of past shipping quotation requests analyzed by the Generative AI pipeline.
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          {/* Currency Toggle */}
          <div className="flex bg-glass/40 p-0.5 rounded-lg border border-glass font-sans select-none shrink-0">
            {(['USD', 'EUR', 'INR'] as const).map(curr => (
              <button
                key={curr}
                type="button"
                onClick={() => setCurrency(curr)}
                className={cn(
                  "px-2.5 py-1 rounded-md text-[10px] font-extrabold transition-all cursor-pointer",
                  currency === curr
                    ? "bg-accent-blue text-white shadow-sm"
                    : "text-text-secondary hover:text-text-primary"
                )}
              >
                {curr}
              </button>
            ))}
          </div>

          {history.length > 0 && (
            <Button 
              variant="destructive" 
              size="sm" 
              onClick={handleClear}
              className="gap-2 font-bold px-4 h-9"
            >
              <Trash2 className="h-4 w-4" />
              Clear History
            </Button>
          )}
        </div>
      </div>

      {history.length === 0 ? (
        <Card className="glass border-glass text-center p-12 flex flex-col items-center justify-center gap-4">
          <div className="w-16 h-16 rounded-full bg-glass border border-glass flex items-center justify-center text-2xl animate-float">
            📁
          </div>
          <div>
            <h3 className="font-extrabold text-lg text-text-primary">No Logs Recorded</h3>
            <p className="text-sm text-text-secondary max-w-xs mt-1">
              Run quotation extraction pipelines on the Live Demo workspace to populate history log records.
            </p>
          </div>
          <Button asChild className="bg-accent-primary hover:bg-accent-primary/90 text-white font-bold h-9 px-6 mt-2">
            <Link href="/demo" className="flex items-center gap-1.5">
              Go to Demo <ChevronRight className="h-4 w-4" />
            </Link>
          </Button>
        </Card>
      ) : (
        <div className="rounded-2xl border border-glass overflow-hidden glass shadow-lg">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-glass border-b border-glass text-text-secondary uppercase font-bold tracking-wider text-[10px] h-10">
                  <th className="px-5">Timestamp</th>
                  <th className="px-3">Channel</th>
                  <th className="px-5">Sender</th>
                  <th className="px-5">Commodity</th>
                  <th className="px-5">Route</th>
                  <th className="px-5 text-right">Est. Price</th>
                  <th className="px-3 text-center">Confidence</th>
                  <th className="px-5">AI Engine Used</th>
                  <th className="px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {history.map((entry, idx) => {
                  const dateStr = new Date(entry.extraction.timestamp).toLocaleString([], {
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  });
                  
                  const shipment = entry.extraction.shipment;
                  const origin = shipment.origin?.code || shipment.origin?.port || '?';
                  const dest = shipment.destination?.code || shipment.destination?.port || '?';
                  const pricing = calculatePricing(shipment, currency);
                  
                  return (
                    <tr 
                      key={idx} 
                      className="border-b border-glass hover:bg-glass/10 transition-colors h-14"
                    >
                      {/* Date */}
                      <td className="px-5 font-medium text-text-secondary">{dateStr}</td>
                      
                      {/* Channel */}
                      <td className="px-3">
                        <div className="p-1.5 rounded bg-glass border border-glass w-fit inline-block">
                          {getChannelIcon(entry.message.channel)}
                        </div>
                      </td>
                      
                      {/* Sender */}
                      <td className="px-5 overflow-hidden max-w-[150px]">
                        <div className="flex flex-col">
                          <span className="font-bold text-text-primary truncate">{entry.message.sender.name}</span>
                          {entry.message.sender.company && (
                            <span className="text-[10px] text-text-secondary truncate mt-0.5">{entry.message.sender.company}</span>
                          )}
                        </div>
                      </td>
                      
                      {/* Commodity */}
                      <td className="px-5 font-semibold text-text-primary capitalize truncate max-w-[120px]">
                        {shipment.commodity || 'Unknown'}
                      </td>
                      
                      {/* Route */}
                      <td className="px-5">
                        <div className="flex items-center gap-1.5 font-mono font-bold text-text-primary">
                          <span>{origin}</span>
                          <ArrowRight className="h-3.5 w-3.5 text-accent-cyan" />
                          <span>{dest}</span>
                        </div>
                      </td>
                      
                      {/* Price */}
                      <td className="px-5 text-right font-mono font-bold text-text-primary">
                        {CURRENCY_SYMBOLS[currency]}
                        {pricing.totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      
                      {/* Confidence */}
                      <td className="px-3 text-center">
                        {getConfidenceBadge(entry.extraction.overallConfidence)}
                      </td>
                      
                      {/* LLM Engine */}
                      <td className="px-5">
                        <div className="flex flex-col max-w-[150px]">
                          <span className="font-semibold text-text-primary truncate">{entry.extraction.providerUsed}</span>
                          <span className="text-[10px] text-text-secondary truncate mt-0.5">{entry.extraction.modelUsed}</span>
                        </div>
                      </td>
                      
                      {/* Action */}
                      <td className="px-5 text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setSelectedEntry(entry)}
                          className="gap-1.5 font-bold h-8 text-[11px] glass-hover text-accent-primary dark:text-accent-cyan"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View Output
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* View Output Detail Dialog */}
      {selectedEntry && (
        <Dialog open={!!selectedEntry} onOpenChange={(open) => !open && setSelectedEntry(null)}>
          <DialogContent className="glass border-glass text-text-primary max-w-2xl text-left">
            <DialogHeader>
              <DialogTitle className="text-lg font-bold">
                Extraction Details Log
              </DialogTitle>
              <DialogDescription className="text-xs text-text-secondary">
                Quotation request from {selectedEntry.message.sender.name} processed by {selectedEntry.extraction.providerUsed}.
              </DialogDescription>
            </DialogHeader>
            
            {/* Modal Tabs triggers */}
            <div className="flex gap-2 border-b border-glass pb-2.5">
              <Button
                variant="ghost"
                onClick={() => setModalTab('fields')}
                className={cn(
                  "text-xs font-semibold h-8",
                  modalTab === 'fields' ? "bg-glass border border-glass text-accent-primary dark:text-accent-cyan" : "text-text-secondary"
                )}
              >
                Extracted Fields
              </Button>
              <Button
                variant="ghost"
                onClick={() => setModalTab('json')}
                className={cn(
                  "text-xs font-semibold h-8",
                  modalTab === 'json' ? "bg-glass border border-glass text-accent-primary dark:text-accent-cyan" : "text-text-secondary"
                )}
              >
                Raw JSON Payload
              </Button>
            </div>

            {/* Modal Content */}
            <div className="mt-3 overflow-y-auto max-h-[350px] pr-1">
              {modalTab === 'fields' ? (
                <ExtractedFields 
                  extraction={selectedEntry.extraction} 
                  onHoverField={() => {}} 
                  hoveredField={null} 
                  currency={currency}
                  setCurrency={setCurrency}
                />
              ) : (
                <JsonViewer data={selectedEntry.extraction} />
              )}
            </div>
            
            <div className="mt-4 p-3 bg-glass/20 border border-glass rounded-lg text-xs leading-relaxed">
              <p className="font-bold text-text-secondary uppercase text-[10px] tracking-wider">Original Inbound Query</p>
              <p className="mt-1.5 text-text-primary whitespace-pre-wrap max-h-32 overflow-y-auto">{selectedEntry.message.body}</p>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </main>
  );
}
