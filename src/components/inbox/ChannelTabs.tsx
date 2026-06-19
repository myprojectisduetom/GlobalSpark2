'use client';

import React from 'react';
import { Channel } from '@/types/message';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Mail, MessageCircle, Hash, MessageSquare, ListFilter } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ChannelTabsProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  counts: Record<string, number>;
}

export function ChannelTabs({ activeTab, onTabChange, counts }: ChannelTabsProps) {
  const tabs = [
    { id: 'all', label: 'All', icon: <ListFilter className="h-3.5 w-3.5" /> },
    { id: 'email', label: 'Emails', icon: <Mail className="h-3.5 w-3.5 text-blue-500" /> },
    { id: 'whatsapp', label: 'WhatsApp', icon: <MessageCircle className="h-3.5 w-3.5 text-green-500" /> },
    { id: 'slack', label: 'Slack', icon: <Hash className="h-3.5 w-3.5 text-purple-500" /> },
    { id: 'chat', label: 'Chat', icon: <MessageSquare className="h-3.5 w-3.5 text-cyan-500" /> }
  ];

  return (
    <Tabs value={activeTab} onValueChange={onTabChange} className="w-full">
      <TabsList className="grid grid-cols-5 glass border-glass h-11 p-1 bg-glass/20 rounded-xl">
        {tabs.map((tab) => (
          <TabsTrigger
            key={tab.id}
            value={tab.id}
            className="flex items-center gap-1 py-2 text-xs font-semibold rounded-lg focus:outline-none transition-all cursor-pointer select-none text-text-secondary data-[state=active]:bg-glass data-[state=active]:text-text-primary data-[state=active]:shadow-sm data-[state=active]:border-glass"
          >
            {tab.icon}
            <span className="hidden sm:inline">{tab.label}</span>
            {counts[tab.id] > 0 && (
              <span className={cn(
                "ml-1 flex h-4 min-w-4 items-center justify-center rounded-full text-[9px] font-extrabold text-white px-1",
                tab.id === 'whatsapp' && "bg-green-500",
                tab.id === 'slack' && "bg-purple-500",
                tab.id === 'chat' && "bg-cyan-500",
                tab.id === 'email' && "bg-blue-500",
                tab.id === 'all' && "bg-accent-primary"
              )}>
                {counts[tab.id]}
              </span>
            )}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
