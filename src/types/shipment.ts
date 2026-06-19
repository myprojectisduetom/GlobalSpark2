export interface PortCode {
  code: string;
  name: string;
  country: string;
  aliases?: string[];
}

export interface ShipmentData {
  // Routing
  origin: { port: string; code: string | null; country: string } | null;
  destination: { port: string; code: string | null; country: string } | null;

  // Cargo
  commodity: string | null;
  hsCode: string | null;
  packageType: 'pallets' | 'cartons' | 'containers' | 'drums' | 'bags' | 'loose' | null;
  quantity: number | null;

  // Dimensions & Weight
  dimensions: { length: number; width: number; height: number; unit: 'cm' | 'in' } | null;
  grossWeight: { value: number; unit: 'kg' | 'lbs' } | null;

  // Service
  transportMode: 'sea-fcl' | 'sea-lcl' | 'air' | 'road' | 'rail' | 'multimodal' | null;
  containerType: string | null;
  incoterms: string | null;
  specialHandling: string[];
  insuranceRequired: boolean | null;

  // Timeline
  urgency: 'standard' | 'express' | 'urgent' | null;
  readyDate: string | null;

  senderName: string | null;
  senderCompany: string | null;
  contactEmail: string | null;
  pricing: QuotePricing | null;
}

export interface ChargeLine {
  name: string;
  code: string;
  rate: number;
  basis: 'per-kg' | 'per-cbm' | 'flat' | 'per-container' | 'percent';
  quantity: number;
  amount: number;
  payer: 'buyer' | 'seller';
}

export interface QuotePricing {
  charges: ChargeLine[];
  totalAmount: number;
  currency: 'USD' | 'EUR' | 'INR';
}

export interface IntelligenceFlag {
  severity: 'low' | 'medium' | 'high';
  title: string;
  message: string;
}

export interface ShipmentIntelligence {
  riskScore: number;
  flags: IntelligenceFlag[];
}

export interface RouteOption {
  type: 'Economy' | 'Express' | 'Green';
  transitDays: number;
  estimatedCost: number;
  description: string;
}

export interface SimilarShipment {
  origin: string;
  destination: string;
  commodity: string;
  amount: number;
  similarity: number;
}

export interface SimilarQuoteResult {
  averagePrice: number | null;
  similarCount: number;
  benchmarkMessage: string;
  matches: SimilarShipment[];
}

export interface ExtractionResult {
  shipment: ShipmentData;
  overallConfidence: number;           // 0–1
  fieldConfidences: Record<string, number>;
  fieldSources: Record<string, string>; // field → source text snippet
  shipmentIntelligence?: ShipmentIntelligence;
  routeRecommendations?: RouteOption[];
  similarQuotes?: SimilarQuoteResult;
  processingTimeMs: number;
  providerUsed: string;
  modelUsed: string;
  rawResponse: string;
  isCached: boolean;                   // true if using fallback result
  timestamp: string;                   // Date ISO string
}
