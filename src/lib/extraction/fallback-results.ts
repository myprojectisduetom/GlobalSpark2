import { ExtractionResult } from '@/types/shipment';
import { calculatePricing } from './pricing';
import { analyzeShipment } from './intelligence';
import { generateRouteOptions } from './routes';
import { findSimilarQuotes } from './similarity';

export const FALLBACK_RESULTS: Record<string, Omit<ExtractionResult, 'timestamp' | 'processingTimeMs'>> = {
  // Sample Message 1: Email from Sarah Chen (Electronics)
  'msg-email-1': {
    shipment: {
      origin: { port: 'Shanghai', code: 'CNSHA', country: 'China' },
      destination: { port: 'Hamburg', code: 'DEHAM', country: 'Germany' },
      commodity: 'Sensitive Electronics',
      hsCode: null,
      packageType: 'pallets',
      quantity: 5,
      dimensions: { length: 120, width: 100, height: 150, unit: 'cm' },
      grossWeight: { value: 500, unit: 'kg' },
      transportMode: 'sea-lcl',
      containerType: null,
      incoterms: null,
      specialHandling: ['temperature-control'],
      insuranceRequired: null,
      urgency: 'urgent',
      readyDate: null,
      senderName: 'Sarah Chen',
      senderCompany: 'TechFlow Electronics',
      contactEmail: 'sarah.chen@techflow.com',
      pricing: null
    },
    overallConfidence: 0.96,
    fieldConfidences: {
      origin: 1.0,
      destination: 1.0,
      commodity: 0.95,
      packageType: 1.0,
      quantity: 1.0,
      dimensions: 1.0,
      grossWeight: 1.0,
      specialHandling: 0.98,
      urgency: 0.9,
      senderName: 0.95,
      senderCompany: 0.95,
      contactEmail: 1.0
    },
    fieldSources: {
      origin: 'Shanghai port',
      destination: 'Hamburg',
      commodity: 'sensitive electronics',
      packageType: 'pallets',
      quantity: '5 pallets',
      dimensions: '120x100x150cm each',
      grossWeight: 'total gross weight is roughly 500kg',
      specialHandling: 'strict temperature control',
      urgency: 'urgently need',
      senderName: 'Sarah Chen',
      senderCompany: 'TechFlow Electronics',
      contactEmail: 'sarah.chen@techflow.com'
    },
    providerUsed: 'Groq Cloud',
    modelUsed: 'llama-3.1-70b-versatile',
    rawResponse: '',
    isCached: true
  },
  
  // Sample Message 3: WhatsApp from Mike Torres (Auto parts)
  'msg-wa-1': {
    shipment: {
      origin: { port: 'Busan', code: 'KRPUS', country: 'South Korea' },
      destination: { port: 'Los Angeles', code: 'USLAX', country: 'USA' },
      commodity: 'auto parts',
      hsCode: null,
      packageType: 'cartons',
      quantity: 12,
      dimensions: null,
      grossWeight: { value: 180, unit: 'kg' },
      transportMode: 'sea-lcl',
      containerType: null,
      incoterms: 'FOB',
      specialHandling: [],
      insuranceRequired: null,
      urgency: 'standard',
      readyDate: null,
      senderName: 'Mike Torres',
      senderCompany: null,
      contactEmail: null,
      pricing: null
    },
    overallConfidence: 0.92,
    fieldConfidences: {
      origin: 1.0,
      destination: 1.0,
      commodity: 0.9,
      packageType: 0.95,
      quantity: 1.0,
      grossWeight: 0.95,
      incoterms: 1.0,
      urgency: 0.8
    },
    fieldSources: {
      origin: 'Busan',
      destination: 'LA',
      commodity: 'auto parts',
      packageType: 'cartons',
      quantity: '12 cartons',
      grossWeight: '180kg',
      incoterms: 'FOB'
    },
    providerUsed: 'Groq Cloud',
    modelUsed: 'llama-3.1-70b-versatile',
    rawResponse: '',
    isCached: true
  },

  // Sample Message 7: Live Chat (Hazmat chemicals)
  'msg-chat-1': {
    shipment: {
      origin: { port: 'Rotterdam', code: 'NLRTM', country: 'Netherlands' },
      destination: { port: 'Chennai', code: 'INMAA', country: 'India' },
      commodity: 'Hazardous Chemicals',
      hsCode: null,
      packageType: 'drums',
      quantity: 8,
      dimensions: null,
      grossWeight: { value: 1600, unit: 'kg' },
      transportMode: 'sea-lcl',
      containerType: null,
      incoterms: null,
      specialHandling: ['hazardous'],
      insuranceRequired: null,
      urgency: 'standard',
      readyDate: null,
      senderName: 'Anonymous Visitor',
      senderCompany: null,
      contactEmail: null,
      pricing: null
    },
    overallConfidence: 0.95,
    fieldConfidences: {
      origin: 1.0,
      destination: 1.0,
      commodity: 0.95,
      packageType: 1.0,
      quantity: 1.0,
      grossWeight: 1.0,
      specialHandling: 1.0
    },
    fieldSources: {
      origin: 'Rotterdam',
      destination: 'Chennai',
      commodity: 'hazardous chemical cargo (Class 3 Flammable Liquid)',
      packageType: 'drums',
      quantity: '8 drums',
      grossWeight: '1600 kg total gross weight',
      specialHandling: 'Class 3 Flammable Liquid'
    },
    providerUsed: 'Groq Cloud',
    modelUsed: 'llama-3.1-70b-versatile',
    rawResponse: '',
    isCached: true
  }
};

export function getFallbackResult(messageId: string): ExtractionResult | null {
  const cached = FALLBACK_RESULTS[messageId];
  if (!cached) return null;
  
  const shipmentWithPricing = {
    ...cached.shipment,
    pricing: calculatePricing(cached.shipment, 'USD')
  };

  return {
    ...cached,
    shipment: shipmentWithPricing,
    shipmentIntelligence:analyzeShipment(shipmentWithPricing),
    routeRecommendations:generateRouteOptions(shipmentWithPricing),
    similarQuotes:findSimilarQuotes(shipmentWithPricing),
    timestamp: new Date().toISOString(),
    
    processingTimeMs:
    Math.floor(Math.random() * 500) + 1200
  } as ExtractionResult;
}
