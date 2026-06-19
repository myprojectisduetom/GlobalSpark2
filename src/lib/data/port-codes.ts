import { PortCode } from '@/types/shipment';

export const PORT_CODES: PortCode[] = [
  { code: 'CNSHA', name: 'Shanghai', country: 'China', aliases: ['shanghai port', 'shanghai airport', 'pvg', 'sha'] },
  { code: 'DEHAM', name: 'Hamburg', country: 'Germany', aliases: ['hamburg port', 'hamburg airport', 'ham'] },
  { code: 'INNSA', name: 'Nhava Sheva', country: 'India', aliases: ['jnpt', 'mumbai sea', 'nhava sheva port'] },
  { code: 'INBOM', name: 'Mumbai Airport', country: 'India', aliases: ['mumbai airport', 'bom', 'csia'] },
  { code: 'SGSIN', name: 'Singapore', country: 'Singapore', aliases: ['singapore port', 'changi', 'sin'] },
  { code: 'NLRTM', name: 'Rotterdam', country: 'Netherlands', aliases: ['rotterdam port', 'rtm'] },
  { code: 'USLAX', name: 'Los Angeles', country: 'USA', aliases: ['los angeles port', 'lax', 'la port'] },
  { code: 'USNYC', name: 'New York', country: 'USA', aliases: ['new york port', 'jfk', 'jfk airport', 'nyc'] },
  { code: 'AEJEA', name: 'Jebel Ali', country: 'UAE', aliases: ['jebel ali port', 'dxb', 'dubai port'] },
  { code: 'GBFXT', name: 'Felixstowe', country: 'UK', aliases: ['felixstowe port', 'fxt'] },
  { code: 'GBLGP', name: 'London Gateway', country: 'UK', aliases: ['london gateway port', 'lhr', 'heathrow'] },
  { code: 'KRPUS', name: 'Busan', country: 'South Korea', aliases: ['busan port', 'pusan', 'pus'] },
  { code: 'INDEL', name: 'Delhi', country: 'India', aliases: ['delhi airport', 'del', 'icd tuglakabad'] },
  { code: 'INMAA', name: 'Chennai', country: 'India', aliases: ['chennai port', 'madras', 'maa'] },
  { code: 'BRSSZ', name: 'Santos', country: 'Brazil', aliases: ['santos port', 'ssz'] },
  { code: 'AUMEL', name: 'Melbourne', country: 'Australia', aliases: ['melbourne port', 'mel'] }
];
