import { Message } from '@/types/message';

export const SAMPLE_MESSAGES: Message[] = [
  {
    id: 'msg-email-1',
    channel: 'email',
    sender: {
      name: 'Sarah Chen',
      company: 'TechFlow Electronics',
      email: 'sarah.chen@techflow.com'
    },
    subject: 'URGENT: Rate request for sensitive electronics - Shanghai to Hamburg',
    body: `Hi Team,

We urgently need a shipping quotation for a batch of sensitive electronics. 
Here are the shipment details:
- Commodity: Sensitive Electronics (high-value diagnostic modules)
- Quantity: 5 pallets
- Dimensions: 120x100x150cm each
- Gross Weight: roughly 500kg total
- Origin: Shanghai port (CNSHA)
- Destination: Hamburg port (DEHAM)
- Special Requirements: Strict temperature control is required throughout the journey (keep between 15°C and 25°C).

Please let us know your standard sea rates and estimated transit times as soon as possible. We are ready to ship by the end of the week.

Thanks,
Sarah Chen
Logistics Manager | TechFlow Electronics`,
    timestamp: new Date(Date.now() - 3600000 * 2).toISOString(), // 2 hours ago
    status: 'unprocessed'
  },
  {
    id: 'msg-email-2',
    channel: 'email',
    sender: {
      name: 'Rajesh Patel',
      company: 'IndoChem Industries',
      email: 'rajesh.patel@indochem.co.in'
    },
    subject: 'FCL Container Rate Inquiry - Mumbai to Rotterdam (HAZMAT)',
    body: `Dear Sales Team,

We have a cargo of hazardous chemical reagents ready for export next month. We need your best FCL ocean freight rates from Nhava Sheva (INNSA) to Rotterdam (NLRTM).

Shipment specifics:
- Commodity: Hazardous Chemical Reagents (IMO Class 3, Flammable Liquid, UN 1993)
- Volume: 2 x 20' General Purpose containers
- Total Gross Weight: 24,000 kg (12,000 kg per container)
- Incoterms: FOB Nhava Sheva
- Target Shipment Date: July 15th, 2026

Please note we require hazardous cargo approval. The MSDS sheet is attached for your review. Let us know if you require any additional certificates.

Kind regards,
Rajesh Patel
Export Division | IndoChem Industries`,
    timestamp: new Date(Date.now() - 3600000 * 4).toISOString(), // 4 hours ago
    status: 'unprocessed'
  },
  {
    id: 'msg-wa-1',
    channel: 'whatsapp',
    sender: {
      name: 'Mike Torres',
      company: 'Torres Auto Parts'
    },
    body: `Hey! Need a quick rate for 12 cartons of auto parts from Busan (KRPUS) to LA (USLAX). Gross weight is 180kg. Shipping FOB. Let me know what air and sea options look like. Cheers!`,
    timestamp: new Date(Date.now() - 600000 * 1.5).toISOString(), // 15 mins ago
    status: 'unprocessed'
  },
  {
    id: 'msg-wa-2',
    channel: 'whatsapp',
    sender: {
      name: 'Dr. Ananya Rao',
      company: 'BioPharm Solutions'
    },
    body: `Good morning. We need an urgent air rate for 2 pallets of pharmaceutical vaccines. Route is Singapore (SGSIN) to London Heathrow (LHR). Requires strict cold-chain maintenance at 2-8°C. Dimensions are 120x80x110cm per pallet, total weight 340kg. Needs to ship under CIP terms. Appreciate your prompt response.`,
    timestamp: new Date(Date.now() - 600000 * 3).toISOString(), // 30 mins ago
    status: 'unprocessed'
  },
  {
    id: 'msg-slack-1',
    channel: 'slack',
    sender: {
      name: 'Jessica (Ops)',
      company: 'LogiQuote Internal'
    },
    body: `[Forwarded from Client]
Hi Carlos, forwarding a client request here. They need a quote for a garment shipment.
- Origin: Delhi ICD (INDEL)
- Destination: New York (USNYC)
- Cargo: 45 cartons of apparel (shirts/jackets)
- Total weight: 680 kg
- Volume: 4.8 CBM
- Incoterms: CIF New York
- Target ship date: ASAP. Please advise on air freight options. Thanks!`,
    timestamp: new Date(Date.now() - 3600000 * 6).toISOString(), // 6 hours ago
    status: 'unprocessed'
  },
  {
    id: 'msg-slack-2',
    channel: 'slack',
    sender: {
      name: 'Carlos (Rates)',
      company: 'LogiQuote Internal'
    },
    body: `Hey team, client wants an ocean freight rate for an oversized piece of machinery. 
It's going from Santos (BRSSZ) to Jebel Ali (AEJEA). 
Specs: 1 crate, 4.5m x 2.4m x 2.6m, weight 8,500kg. 
Requires a 40ft Flat Rack container because of the height. 
Shipping terms EXW Santos. Can we check with Hapag or MSC for vessel space? Thanks.`,
    timestamp: new Date(Date.now() - 3600000 * 8).toISOString(), // 8 hours ago
    status: 'unprocessed'
  },
  {
    id: 'msg-chat-1',
    channel: 'chat',
    sender: {
      name: 'Visitor #4812',
      email: 'logistics@globex.com'
    },
    body: `Hello, I'm checking rates for shipping 8 drums of hazardous chemicals. It's Class 3 Flammable Liquid. It needs to go from Rotterdam to Chennai port. Total weight is 1600 kg. Do you handle hazardous cargo? What documentation do we need to submit?`,
    timestamp: new Date(Date.now() - 60000 * 5).toISOString(), // 5 mins ago
    status: 'unprocessed'
  },
  {
    id: 'msg-chat-2',
    channel: 'chat',
    sender: {
      name: 'Kenji Yamamoto',
      company: 'Kyoto Fresh Foods'
    },
    body: `Hi, we have a shipment of fresh peaches that needs to go from Melbourne, Australia (AUMEL) to Dubai (AEJEA). It requires a refrigerated reefer container because they are highly perishable. Total weight is about 15,000kg. Shipping next week. We would also like to add cargo insurance. Can you provide a rate under CIF Dubai? Thank you.`,
    timestamp: new Date(Date.now() - 60000 * 10).toISOString(), // 10 mins ago
    status: 'unprocessed'
  }
];
