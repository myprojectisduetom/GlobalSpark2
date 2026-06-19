'use client';

import React from 'react';
import { Message } from '@/types/message';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { 
  Mail, MessageCircle, Hash, MessageSquare, 
  Brain, RefreshCw, Clock, Tag, User, Building, AtSign 
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

interface MessageViewProps {
  message: Message | null;
  onExtract: () => void;
  isExtracting: boolean;
  activeProviderName: string;
  activeModelName: string;
  hoveredField: string | null;
}

export function MessageView({ 
  message, 
  onExtract, 
  isExtracting, 
  activeProviderName,
  activeModelName,
  hoveredField 
}: MessageViewProps) {
  if (!message) {
    return (
      <div className="flex-grow flex items-center justify-center border border-glass rounded-xl glass p-8 text-text-secondary text-sm">
        Select a message from the inbox to preview details
      </div>
    );
  }

  // Formatting timestamp
  const dateFormatted = new Date(message.timestamp).toLocaleDateString([], {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
  const timeFormatted = new Date(message.timestamp).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit'
  });

  const getChannelStyles = () => {
    switch (message.channel) {
      case 'whatsapp':
        return {
          icon: <MessageCircle className="h-4 w-4 text-green-500" />,
          accent: 'border-l-4 border-l-green-500',
          bg: 'bg-green-500/5',
          channelName: 'WhatsApp Broadcast'
        };
      case 'slack':
        return {
          icon: <Hash className="h-4 w-4 text-purple-500" />,
          accent: 'border-l-4 border-l-purple-500',
          bg: 'bg-purple-500/5',
          channelName: 'Slack Thread'
        };
      case 'chat':
        return {
          icon: <MessageSquare className="h-4 w-4 text-cyan-500" />,
          accent: 'border-l-4 border-l-cyan-500',
          bg: 'bg-cyan-500/5',
          channelName: 'Web Chat Session'
        };
      default:
        return {
          icon: <Mail className="h-4 w-4 text-blue-500" />,
          accent: 'border-l-4 border-l-blue-500',
          bg: 'bg-blue-500/5',
          channelName: 'Inbound Sales Email'
        };
    }
  };

  const channelStyles = getChannelStyles();

  // Highlights the hovered field snippet in the body text
  const renderBodyWithHighlights = () => {
    const bodyText = message.body;
    
    // If no extraction result or no hovered field has a source snippet, render raw text
    if (!message.extraction || !hoveredField) {
      return <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-text-primary">{bodyText}</pre>;
    }

    const fieldSources = message.extraction.fieldSources;
    const highlightSnippet = fieldSources[hoveredField];

    if (!highlightSnippet) {
      return <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-text-primary">{bodyText}</pre>;
    }

    // Find the snippet case-insensitively
    const escapeRegExp = (string: string) => string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(${escapeRegExp(highlightSnippet)})`, 'gi');
    const parts = bodyText.split(regex);

    return (
      <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-text-primary">
        {parts.map((part, index) => {
          if (part.toLowerCase() === highlightSnippet.toLowerCase()) {
            return (
              <mark 
                key={index} 
                className="bg-accent-violet/30 text-accent-violet dark:text-accent-cyan dark:bg-accent-cyan/20 border-b-2 border-accent-violet dark:border-accent-cyan px-0.5 rounded font-medium shadow-sm transition-all"
                title={`Source for: ${hoveredField}`}
              >
                {part}
              </mark>
            );
          }
          return part;
        })}
      </pre>
    );
  };

  return (
    <Card className={cn("glass border-glass overflow-hidden flex flex-col text-left text-text-primary flex-grow", channelStyles.accent)}>
      {/* Header */}
      <CardHeader className="p-4 border-b border-glass bg-glass flex flex-row items-start justify-between space-y-0">
        <div className="space-y-1 overflow-hidden">
          <div className="flex items-center gap-2 text-xs text-text-secondary">
            {channelStyles.icon}
            <span className="font-bold uppercase tracking-wider">{channelStyles.channelName}</span>
            <span>•</span>
            <span>{dateFormatted} at {timeFormatted}</span>
          </div>
          
          <h3 className="font-extrabold text-base text-text-primary truncate mt-1">
            {message.subject || `Inquiry from ${message.sender.name}`}
          </h3>
        </div>

        {/* Action Button */}
        <Button
          onClick={onExtract}
          disabled={isExtracting || message.status === 'processing'}
          className="bg-gradient-to-r from-accent-blue via-accent-cyan to-accent-violet text-white hover:opacity-95 font-bold shrink-0 text-xs px-4 h-9 gap-1.5 shadow-md transition-all duration-300"
        >
          {isExtracting ? (
            <>
              <RefreshCw className="h-4 w-4 animate-spin" />
              Processing...
            </>
          ) : message.status === 'extracted' ? (
            <>
              <Brain className="h-4 w-4" />
              Re-extract
            </>
          ) : (
            <>
              <Brain className="h-4 w-4 animate-pulse" />
              Extract Quote
            </>
          )}
        </Button>
      </CardHeader>

      {/* Expanded sender metadata */}
      <div className="px-5 py-3 bg-glass/20 border-b border-glass grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-text-secondary">
        <div className="flex items-center gap-1.5 truncate">
          <User className="h-3.5 w-3.5 text-text-secondary shrink-0" />
          <span className="font-bold text-text-primary">{message.sender.name}</span>
        </div>
        {message.sender.company && (
          <div className="flex items-center gap-1.5 truncate">
            <Building className="h-3.5 w-3.5 text-text-secondary shrink-0" />
            <span className="font-medium text-text-primary truncate">{message.sender.company}</span>
          </div>
        )}
        {message.sender.email && (
          <div className="flex items-center gap-1.5 truncate">
            <AtSign className="h-3.5 w-3.5 text-text-secondary shrink-0" />
            <span className="text-text-primary truncate">{message.sender.email}</span>
          </div>
        )}
      </div>

      {/* Message Body Content */}
      <CardContent className="p-5 flex-grow overflow-y-auto min-h-[150px] max-h-[300px]">
        {renderBodyWithHighlights()}
      </CardContent>

      {/* Bottom Status bar */}
      <div className="p-3 border-t border-glass bg-glass/20 flex items-center justify-between text-[10px] text-text-secondary">
        <div className="flex items-center gap-2">
          <Clock className="h-3.5 w-3.5" />
          <span>Active Provider: <strong>{activeProviderName}</strong> ({activeModelName})</span>
        </div>
        {message.status === 'extracted' && message.extraction && (
          <div className="flex items-center gap-1.5 text-green-500 font-bold bg-green-500/10 border border-green-500/20 px-2 py-0.5 rounded">
            <span>Latency: {message.extraction.processingTimeMs}ms</span>
            {message.extraction.isCached && <span>(Cached)</span>}
          </div>
        )}
      </div>
    </Card>
  );
}
