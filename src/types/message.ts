import { ExtractionResult } from './shipment';

export type Channel = 'email' | 'whatsapp' | 'slack' | 'chat';

export interface MessageSender {
  name: string;
  avatar?: string;
  company?: string;
  email?: string;
}

export interface Message {
  id: string;
  channel: Channel;
  sender: MessageSender;
  subject?: string;                    // Email only
  body: string;
  timestamp: string;                   // Date ISO string
  status: 'unprocessed' | 'processing' | 'extracted' | 'error';
  extraction?: ExtractionResult;
}
