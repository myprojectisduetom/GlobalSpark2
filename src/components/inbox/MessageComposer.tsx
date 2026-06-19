'use client';

import { useState } from 'react';
import { Channel, Message } from '@/types/message';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Mail, MessageCircle, Hash, MessageSquare } from 'lucide-react';
import { toast } from 'sonner';

interface MessageComposerProps {
  onAddMessage: (message: Message) => void;
}

export function MessageComposer({ onAddMessage }: MessageComposerProps) {
  
  const [isOpen, setIsOpen] = useState(false);
  const [senderName, setSenderName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [channel, setChannel] = useState<Channel>('email');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!senderName || !body) {
      toast.error("Validation Error", {
        description: "Sender name and message body are required.",
      });
      return;
    }

    const newMessage: Message = {
      id: `msg-custom-${Date.now()}`,
      channel,
      sender: {
        name: senderName,
        company: company || undefined,
        email: email || undefined
      },
      subject: channel === 'email' ? (subject || 'Freight Quotation Rate Query') : undefined,
      body,
      timestamp: new Date().toISOString(),
      status: 'unprocessed'
    };

    onAddMessage(newMessage);
    
    // Reset form
    setSenderName('');
    setCompany('');
    setEmail('');
    setSubject('');
    setBody('');
    setIsOpen(false);

    toast.success("Message Added", {
      description: `New simulated ${channel} message added to your inbox!`,
    });
  };

  return (
    <div className="w-full border-t border-glass pt-4 mt-auto">
      {!isOpen ? (
        <Button 
          variant="outline" 
          onClick={() => setIsOpen(true)}
          className="w-full gap-2 glass glass-border glass-hover border-glass text-xs font-bold py-5"
        >
          <Plus className="h-4 w-4 text-accent-cyan" />
          Simulate Client Message
        </Button>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3 p-4 rounded-xl glass border border-glass text-left">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-text-secondary">
              Compose Simulated Message
            </h3>
            <Button 
              variant="ghost" 
              size="sm" 
              type="button"
              onClick={() => setIsOpen(false)}
              className="text-[10px] h-6 px-2 hover:bg-glass"
            >
              Cancel
            </Button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {/* Sender Name */}
            <div className="space-y-1">
              <Label htmlFor="composer-name" className="text-[10px] font-semibold">Sender Name</Label>
              <Input
                id="composer-name"
                placeholder="Sarah Chen"
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                className="glass border-glass text-xs h-8"
              />
            </div>
            
            {/* Channel Select */}
            <div className="space-y-1">
              <Label className="text-[10px] font-semibold">Channel</Label>
              <Select value={channel} onValueChange={(val) => setChannel(val as Channel)}>
                <SelectTrigger className="glass border-glass text-xs h-8">
                  <SelectValue placeholder="Select channel" />
                </SelectTrigger>
                <SelectContent className="glass border-glass text-text-primary">
                  <SelectItem value="email" className="focus:bg-glass flex items-center gap-1.5"><Mail className="h-3 w-3 inline mr-1 text-blue-500" /> Email</SelectItem>
                  <SelectItem value="whatsapp" className="focus:bg-glass flex items-center gap-1.5"><MessageCircle className="h-3 w-3 inline mr-1 text-green-500" /> WhatsApp</SelectItem>
                  <SelectItem value="slack" className="focus:bg-glass flex items-center gap-1.5"><Hash className="h-3 w-3 inline mr-1 text-purple-500" /> Slack</SelectItem>
                  <SelectItem value="chat" className="focus:bg-glass flex items-center gap-1.5"><MessageSquare className="h-3 w-3 inline mr-1 text-cyan-500" /> Live Chat</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {/* Company */}
            <div className="space-y-1">
              <Label htmlFor="composer-company" className="text-[10px] font-semibold">Company (Optional)</Label>
              <Input
                id="composer-company"
                placeholder="TechFlow Inc."
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="glass border-glass text-xs h-8"
              />
            </div>

            {/* Email */}
            <div className="space-y-1">
              <Label htmlFor="composer-email" className="text-[10px] font-semibold">Email (Optional)</Label>
              <Input
                id="composer-email"
                placeholder="client@tech.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="glass border-glass text-xs h-8"
              />
            </div>
          </div>

          {/* Subject (only for Email) */}
          {channel === 'email' && (
            <div className="space-y-1">
              <Label htmlFor="composer-subject" className="text-[10px] font-semibold">Subject</Label>
              <Input
                id="composer-subject"
                placeholder="Rate query..."
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="glass border-glass text-xs h-8"
              />
            </div>
          )}

          {/* Message Body */}
          <div className="space-y-1">
            <Label htmlFor="composer-body" className="text-[10px] font-semibold">Message Body</Label>
            <Textarea
              id="composer-body"
              placeholder={
                channel === 'whatsapp' 
                  ? "5 pallets of parts, CNSHA -> USLAX, 500kg, FOB" 
                  : "Hi, we need ocean freight rates for..."
              }
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="glass border-glass text-xs min-h-[80px]"
            />
          </div>

          <Button 
            type="submit" 
            className="w-full bg-accent-primary hover:bg-accent-primary/95 text-white text-xs font-bold py-2 h-9"
          >
            Inject Simulated Message
          </Button>
        </form>
      )}
    </div>
  );
}
