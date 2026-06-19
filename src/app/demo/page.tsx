'use client';

import { useState, useEffect } from 'react';
import { SAMPLE_MESSAGES } from '@/lib/data/sample-messages';
import { Message } from '@/types/message';
import { InboxPanel } from '@/components/inbox/InboxPanel';
import { QuotePanel } from '@/components/quote/QuotePanel';
import { useExtraction } from '@/hooks/useExtraction';
import { useProvider } from '@/context/ProviderContext';
import { toast } from 'sonner';

export default function DemoPage() {
  const { activeProvider } = useProvider();
  const { extract, isExtracting, result, error, pipelineStep, setResult } = useExtraction();

  const [messages, setMessages] = useState<Message[]>([]);
  const [selectedMessageId, setSelectedMessageId] = useState<string | null>(null);
  const [hoveredField, setHoveredField] = useState<string | null>(null);

  // Initialize with sample messages
  useEffect(() => {
    setMessages(SAMPLE_MESSAGES);
    if (SAMPLE_MESSAGES.length > 0) {
      setSelectedMessageId(SAMPLE_MESSAGES[0].id);
    }
  }, []);

  const handleSelectMessage = (id: string) => {
    setSelectedMessageId(id);
    setHoveredField(null);
    
    // If the message was already extracted, restore the result in the panel
    const msg = messages.find(m => m.id === id);
    if (msg && msg.extraction) {
      setResult(msg.extraction);
    } else {
      setResult(null);
    }
  };

  const handleAddMessage = (newMessage: Message) => {
    setMessages(prev => [newMessage, ...prev]);
    setSelectedMessageId(newMessage.id);
    setResult(null);
  };

  const handleRunExtraction = async () => {
    const activeMsg = messages.find(m => m.id === selectedMessageId);
    if (!activeMsg) return;

    // Set message status to processing
    setMessages(prev => prev.map(m => m.id === selectedMessageId ? { ...m, status: 'processing' } : m));

    const extractionResult = await extract(activeMsg);

    if (extractionResult) {
      // Save extraction result in the message
      setMessages(prev => prev.map(m => 
        m.id === selectedMessageId 
          ? { ...m, status: 'extracted', extraction: extractionResult } 
          : m
      ));
      toast.success("Extraction Complete", {
        description: `Successfully extracted shipment data using ${activeProvider.model || activeProvider.name}.`,
      });
    } else {
      // Set message status to error
      setMessages(prev => prev.map(m => m.id === selectedMessageId ? { ...m, status: 'error' } : m));
    }
  };

  const handleApproveQuote = (updatedShipmentData: any) => {
    // Sync to simulated ERP (update the extraction results and message status)
    setMessages(prev => prev.map(m => {
      if (m.id === selectedMessageId && m.extraction) {
        return {
          ...m,
          extraction: {
            ...m.extraction,
            shipment: updatedShipmentData
          }
        };
      }
      return m;
    }));
  };

  const activeMsg = messages.find(m => m.id === selectedMessageId) || null;
  const activeExtraction = activeMsg?.extraction || result;

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 text-text-primary flex-grow w-full">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start h-full">
        {/* Left 45% (or 5 cols on lg screen): Inbound Inbox */}
        <div className="lg:col-span-5 h-full">
          <div className="glass border border-glass rounded-2xl p-5 shadow-lg flex flex-col h-full bg-glass/10 backdrop-blur-md">
            <InboxPanel
              messages={messages}
              selectedMessageId={selectedMessageId}
              onSelectMessage={handleSelectMessage}
              onAddMessage={handleAddMessage}
              onExtract={handleRunExtraction}
              isExtracting={isExtracting}
              activeProviderName={activeProvider.name}
              activeModelName={activeProvider.model}
              hoveredField={hoveredField}
            />
          </div>
        </div>

        {/* Right 55% (or 7 cols on lg screen): AI Quote Generation */}
        <div className="lg:col-span-7 h-full">
          <div className="glass border border-glass rounded-2xl p-5 shadow-lg flex flex-col h-full bg-glass/10 backdrop-blur-md">
            <div className="text-left mb-4">
              <h2 className="text-lg font-bold text-text-primary">ERP Quotation Generator</h2>
              <p className="text-xs text-text-secondary">Structures client emails into draft quotation variables.</p>
            </div>
            
            <QuotePanel
              extraction={activeExtraction}
              isExtracting={isExtracting}
              pipelineStep={pipelineStep}
              onHoverField={setHoveredField}
              hoveredField={hoveredField}
              onApprove={handleApproveQuote}
              onReExtract={handleRunExtraction}
            />
          </div>
        </div>
      </div>
    </main>
  );
}
