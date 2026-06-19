'use client';

import React from 'react';
import { ExtractionResult } from '@/types/shipment';
import { PipelineVisualizer } from '../pipeline/PipelineVisualizer';
import { ConfidenceRing } from './ConfidenceRing';
import { ExtractedFields } from './ExtractedFields';
import { QuoteForm } from './QuoteForm';
import { JsonViewer } from './JsonViewer';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BrainCircuit, Table, Code, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AlertTriangle, Route } from 'lucide-react';

interface QuotePanelProps {
  extraction: ExtractionResult | null;
  isExtracting: boolean;
  pipelineStep: number;
  onHoverField: (fieldName: string | null) => void;
  hoveredField: string | null;
  onApprove: (data: any) => void;
  onReExtract: () => void;
}

export function QuotePanel({
  extraction,
  isExtracting,
  pipelineStep,
  onHoverField,
  hoveredField,
  onApprove,
  onReExtract
}: QuotePanelProps) {

  // State 1: Processing
  if (isExtracting) {
    return (
      <div className="flex flex-col gap-4 h-full min-h-[500px]">
        <div className="text-left">
          <h2 className="text-lg font-bold text-text-primary">Extraction Pipeline</h2>
          <p className="text-xs text-text-secondary">AI pipeline analyzing cargo properties and routing details.</p>
        </div>
        <PipelineVisualizer currentStep={pipelineStep} />
      </div>
    );
  }

  // State 2: Empty State
  if (!extraction) {
    return (
      <div className="flex flex-col items-center justify-center border border-glass rounded-xl glass p-12 text-center text-text-secondary gap-4 min-h-[500px]">
        {/* CSS Inbox Icon */}
        <div className="relative w-20 h-20 flex items-center justify-center rounded-2xl bg-glass border border-glass shadow-inner animate-float text-4xl">
          🤖
          <span className="absolute -top-1 -right-1 flex h-4 w-4">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent-cyan opacity-75"></span>
            <span className="relative inline-flex rounded-full h-4 w-4 bg-accent-cyan"></span>
          </span>
        </div>
        
        <div>
          <h3 className="font-extrabold text-base text-text-primary">No Active Extraction</h3>
          <p className="text-xs text-text-secondary max-w-sm mt-1 leading-relaxed">
            Select a customer message on the left panel and click <strong>Extract Quote</strong> to run the Named Entity Recognition pipeline.
          </p>
        </div>
      </div>
    );
  }

  // State 3: Results
  const { shipment, overallConfidence } = extraction;
  const [currency, setCurrency] = React.useState<'USD' | 'EUR' | 'INR'>('USD');

  return (
    <div className="flex flex-col gap-4 h-full text-text-primary min-h-[500px]">
      {/* Header Info */}
      <div className="flex items-center justify-between border-b border-glass pb-4 text-left">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold">Draft Quotation Generated</h2>
            {extraction.isCached && (
              <span className="px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/20 text-[10px] font-bold text-amber-500">
                📦 Cached Fallback
              </span>
            )}
          </div>
          <p className="text-xs text-text-secondary mt-0.5">
            Model: <strong>{extraction.modelUsed}</strong> ({extraction.providerUsed})
          </p>
        </div>
        
        {/* SVG confidence circle */}
        <ConfidenceRing confidence={overallConfidence} />
      </div>

      {/* Tabs */}
      <Tabs defaultValue="fields" className="w-full">
        <TabsList className="grid grid-cols-3 glass border-glass h-10 p-1 bg-glass/20 rounded-xl mb-4">
          <TabsTrigger 
            value="fields" 
            className="flex items-center justify-center gap-1.5 py-1.5 text-xs font-semibold rounded-lg focus:outline-none transition-all cursor-pointer select-none text-text-secondary data-[state=active]:bg-glass data-[state=active]:text-text-primary data-[state=active]:shadow-sm data-[state=active]:border-glass"
          >
            <BrainCircuit className="h-3.5 w-3.5 text-accent-violet" />
            <span>Extracted</span>
          </TabsTrigger>
          <TabsTrigger 
            value="form" 
            className="flex items-center justify-center gap-1.5 py-1.5 text-xs font-semibold rounded-lg focus:outline-none transition-all cursor-pointer select-none text-text-secondary data-[state=active]:bg-glass data-[state=active]:text-text-primary data-[state=active]:shadow-sm data-[state=active]:border-glass"
          >
            <Table className="h-3.5 w-3.5 text-accent-cyan" />
            <span>Draft Form</span>
          </TabsTrigger>
          <TabsTrigger 
            value="json" 
            className="flex items-center justify-center gap-1.5 py-1.5 text-xs font-semibold rounded-lg focus:outline-none transition-all cursor-pointer select-none text-text-secondary data-[state=active]:bg-glass data-[state=active]:text-text-primary data-[state=active]:shadow-sm data-[state=active]:border-glass"
          >
            <Code className="h-3.5 w-3.5 text-accent-blue" />
            <span>Raw JSON</span>
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: Visual Fields */}
        <TabsContent value="fields" className="space-y-4 outline-none">
          <ExtractedFields 
            extraction={extraction} 
            onHoverField={onHoverField} 
            hoveredField={hoveredField} 
            currency={currency}
            setCurrency={setCurrency}
          />
          
          {extraction.shipmentIntelligence && (
            <div className="glass border border-glass rounded-xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <AlertTriangle className="h-4 w-4 text-amber-500" />
                <h3 className="font-bold text-sm">
                  Shipment Intelligence
                </h3>
              </div>

              <div className="mb-3">
                <span className="text-xs text-text-secondary">
                  Risk Score
                </span>

                <div className="text-2xl font-bold text-amber-500">
                  {extraction.shipmentIntelligence.riskScore}
                </div>
              </div>

              <div className="space-y-2">
                {extraction.shipmentIntelligence.flags.map(
                  (flag, index) => (
                    <div
                      key={index}
                      className="border border-glass rounded-lg p-2"
                    >
                      <div className="font-semibold text-xs">
                        {flag.title}
                      </div>

                      <div className="text-xs text-text-secondary">
                        {flag.message}
                      </div>
                    </div>
                  )
                )}
              </div>
            </div>
          )}

          {extraction.routeRecommendations && (
            <div className="glass border border-glass rounded-xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <Route className="h-4 w-4 text-cyan-500" />
                <h3 className="font-bold text-sm">
                  Route Recommendations
                </h3>
              </div>

              <div className="grid gap-3">
                {extraction.routeRecommendations.map(
                  (route, index) => (
                    <div
                      key={index}
                      className="border border-glass rounded-lg p-3"
                    >
                      <div className="font-semibold">
                        {route.type}
                      </div>

                      <div className="text-xs text-text-secondary">
                        {route.description}
                      </div>

                      <div className="mt-2 flex justify-between text-sm">
                        <span>
                          {route.transitDays} days
                        </span>

                        <span className="font-bold">
                          ${route.estimatedCost}
                        </span>
                      </div>
                    </div>
                  )
                )}
              </div>
            </div>
          )}

          {extraction.similarQuotes && (
            <div className="glass border border-glass rounded-xl p-4">
                <h3 className="font-bold text-sm mb-3">
                  Historical Benchmark
                </h3>

                <div className="space-y-2 text-sm">

                  <div>
                    Similar Shipments:
                    <strong>
                      {' '}
                      {extraction.similarQuotes.similarCount}
                    </strong>
                  </div>

                  <div>
                    Average Historical Price:
                    <strong>
                      {' '}
                      {extraction.similarQuotes.averagePrice
                        ? `$${extraction.similarQuotes.averagePrice}`
                        : 'N/A'}
                    </strong>
                  </div>

                  <div className="text-text-secondary text-xs">
                    {
                      extraction.similarQuotes
                        .benchmarkMessage
                    }
                  </div>

                </div>

                <div className="mt-3 space-y-2">

                  {extraction.similarQuotes.matches.map(
                    (match, idx) => (
                      <div
                        key={idx}
                        className="border border-glass rounded-lg p-2"
                      >
                        <div className="font-semibold text-xs">
                          {match.origin} → {match.destination}
                        </div>

                        <div className="text-xs text-text-secondary">
                          {match.commodity}
                        </div>

                        <div className="flex justify-between mt-1 text-xs">
                          <span>
                            Similarity:
                            {(match.similarity * 10).toFixed(1)}
                          </span>

                          <span>
                            ${match.amount}
                          </span>
                        </div>
                      </div>
                    )
                  )}

                </div>
              </div>
          )}

          <div className="flex justify-between items-center bg-glass/10 border border-glass rounded-lg p-3 text-xs text-text-secondary">
            <span>💡 Hover over a card to highlight its source in the original message.</span>
            <button 
              onClick={onReExtract}
              className="text-accent-primary dark:text-accent-cyan font-bold hover:underline inline-flex items-center gap-1"
            >
              <RefreshCw className="h-3 w-3" /> Re-run extraction
            </button>
          </div>
        </TabsContent>

        {/* Tab 2: Draft editable Quote Form */}
        <TabsContent value="form" className="outline-none">
          <QuoteForm 
            initialData={shipment} 
            onApprove={onApprove} 
            currency={currency}
            setCurrency={setCurrency}
          />
        </TabsContent>

        {/* Tab 3: Raw JSON Viewer */}
        <TabsContent value="json" className="outline-none">
          <JsonViewer data={extraction} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
