'use client';

import { Message } from '@/types/message';
import { Mail, MessageCircle, Hash, MessageSquare } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

interface MessageCardProps {
  message: Message;
  isSelected: boolean;
  onClick: () => void;
}

export function MessageCard({ message, isSelected, onClick }: MessageCardProps) {
  // Get time format
  const formattedTime = new Date(message.timestamp).toLocaleTimeString([], { 
    hour: '2-digit', 
    minute: '2-digit' 
  });

  const getChannelIcon = () => {
    switch (message.channel) {
      case 'email':
        return <Mail className="h-4 w-4 text-blue-500" />;
      case 'whatsapp':
        return <MessageCircle className="h-4 w-4 text-green-500" />;
      case 'slack':
        return <Hash className="h-4 w-4 text-purple-500" />;
      case 'chat':
        return <MessageSquare className="h-4 w-4 text-cyan-500" />;
    }
  };

  const getStatusBadge = () => {
    switch (message.status) {
      case 'extracted':
        return <Badge className="bg-green-500/10 hover:bg-green-500/10 text-green-500 border border-green-500/20 text-[10px] font-bold py-0.5">Extracted</Badge>;
      case 'processing':
        return <Badge className="bg-blue-500/10 hover:bg-blue-500/10 text-blue-500 border border-blue-500/20 text-[10px] font-bold py-0.5 animate-pulse">Processing</Badge>;
      case 'error':
        return <Badge className="bg-red-500/10 hover:bg-red-500/10 text-red-500 border border-red-500/20 text-[10px] font-bold py-0.5">Error</Badge>;
      default:
        return <Badge className="bg-glass hover:bg-glass border border-glass text-text-secondary text-[10px] font-bold py-0.5">Unread</Badge>;
    }
  };

  // Channel-specific styling
  const getCardStyle = () => {
    if (isSelected) {
      return "border-accent-primary ring-1 ring-accent-primary bg-accent-primary/5 dark:bg-accent-blue/5";
    }
    
    switch (message.channel) {
      case 'whatsapp':
        return "hover:border-green-500/30 hover:bg-green-500/5";
      case 'slack':
        return "hover:border-purple-500/30 hover:bg-purple-500/5";
      case 'chat':
        return "hover:border-cyan-500/30 hover:bg-cyan-500/5";
      default:
        return "hover:border-blue-500/30 hover:bg-blue-500/5";
    }
  };

  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full text-left p-4 rounded-xl border border-glass transition-all duration-200 cursor-pointer flex flex-col gap-2 relative overflow-hidden glass",
        getCardStyle()
      )}
    >
      {/* Top Header Row */}
      <div className="flex items-center justify-between w-full">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-glass border border-glass">
            {getChannelIcon()}
          </div>
          <span className="font-bold text-sm truncate max-w-[120px]">
            {message.sender.name}
          </span>
          {message.sender.company && (
            <span className="text-[10px] text-text-secondary truncate max-w-[80px] bg-glass border border-glass px-1.5 py-0.5 rounded">
              {message.sender.company}
            </span>
          )}
        </div>
        <span className="text-[10px] text-text-secondary">
          {formattedTime}
        </span>
      </div>

      {/* Subject line (Email only) */}
      {message.channel === 'email' && message.subject && (
        <h4 className="font-bold text-xs text-text-primary truncate">
          {message.subject}
        </h4>
      )}

      {/* Body preview */}
      <p className="text-xs text-text-secondary line-clamp-2 leading-relaxed">
        {message.body}
      </p>

      {/* Footer status row */}
      <div className="flex justify-between items-center w-full mt-1">
        <span className="text-[9px] uppercase tracking-wider text-text-secondary font-bold">
          {message.channel}
        </span>
        {getStatusBadge()}
      </div>

      {/* Hover left accent bar */}
      <span className={cn(
        "absolute left-0 top-0 bottom-0 w-1 transition-all duration-200",
        isSelected 
          ? "bg-accent-primary" 
          : "bg-transparent group-hover:bg-text-secondary"
      )} />
    </button>
  );
}
