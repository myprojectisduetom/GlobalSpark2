'use client';

import { useState } from 'react';
import { Message } from '@/types/message';
import { ChannelTabs } from './ChannelTabs';
import { MessageCard } from './MessageCard';
import { MessageView } from './MessageView';
import { MessageComposer } from './MessageComposer';

interface InboxPanelProps {
  messages: Message[];
  selectedMessageId: string | null;
  onSelectMessage: (id: string) => void;
  onAddMessage: (message: Message) => void;
  onExtract: () => void;
  isExtracting: boolean;
  activeProviderName: string;
  activeModelName: string;
  hoveredField: string | null;
}

export function InboxPanel({
  messages,
  selectedMessageId,
  onSelectMessage,
  onAddMessage,
  onExtract,
  isExtracting,
  activeProviderName,
  activeModelName,
  hoveredField
}: InboxPanelProps) {
  const [activeTab, setActiveTab] = useState<string>('all');

  // Filter messages by channel tab
  const filteredMessages = messages.filter((msg) => {
    if (activeTab === 'all') return true;
    return msg.channel === activeTab;
  });

  // Calculate counts for badges (unprocessed messages)
  const getCounts = () => {
    const counts = { all: 0, email: 0, whatsapp: 0, slack: 0, chat: 0 };
    messages.forEach((msg) => {
      if (msg.status === 'unprocessed') {
        counts.all++;
        counts[msg.channel]++;
      }
    });
    return counts;
  };

  const selectedMessage = messages.find(m => m.id === selectedMessageId) || null;

  return (
    <div className="flex flex-col gap-4 h-full min-h-[500px]">
      {/* Title */}
      <div className="text-left">
        <h2 className="text-lg font-bold text-text-primary">Simulated Sales Inbox</h2>
        <p className="text-xs text-text-secondary">Select an incoming conversational query to analyze and quote.</p>
      </div>

      {/* Channel Tabs */}
      <ChannelTabs 
        activeTab={activeTab} 
        onTabChange={setActiveTab} 
        counts={getCounts()} 
      />

      {/* Messages Scroll List */}
      <div className="flex-grow overflow-y-auto max-h-[350px] pr-1 flex flex-col gap-2">
        {filteredMessages.length === 0 ? (
          <div className="text-center py-12 glass border border-glass rounded-xl text-text-secondary text-xs">
            No messages found for this channel.
          </div>
        ) : (
          filteredMessages.map((message) => (
            <MessageCard
              key={message.id}
              message={message}
              isSelected={message.id === selectedMessageId}
              onClick={() => onSelectMessage(message.id)}
            />
          ))
        )}
      </div>

      {/* Message Viewer Details */}
      {selectedMessage && (
        <MessageView
          message={selectedMessage}
          onExtract={onExtract}
          isExtracting={isExtracting}
          activeProviderName={activeProviderName}
          activeModelName={activeModelName}
          hoveredField={hoveredField}
        />
      )}

      {/* Composer injection */}
      <MessageComposer onAddMessage={onAddMessage} />
    </div>
  );
}
