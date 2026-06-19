import { ExtractionResultSchema } from './schema';
import { ExtractionResult } from '@/types/shipment';

export function parseLLMResponse(rawText: string, processingTimeMs: number, provider: string, model: string): ExtractionResult {
  let cleaned = rawText.trim();
  
  // Strip markdown code block wrappers if present (e.g. ```json ... ```)
  if (cleaned.startsWith('```')) {
    const lines = cleaned.split('\n');
    if (lines[0].includes('json') || lines[0] === '```') {
      lines.shift();
    }
    if (lines[lines.length - 1] === '```') {
      lines.pop();
    }
    cleaned = lines.join('\n').trim();
  }

  // Find first { and last } to isolate the JSON object if there's surrounding text
  const firstBraceIndex = cleaned.indexOf('{');
  const lastBraceIndex = cleaned.lastIndexOf('}');
  
  if (firstBraceIndex !== -1 && lastBraceIndex !== -1) {
    cleaned = cleaned.substring(firstBraceIndex, lastBraceIndex + 1);
  }

  let parsedJson: any;
  try {
    parsedJson = JSON.parse(cleaned);
  } catch (e) {
    console.error("JSON parsing failed, attempting fuzzy/regex extraction", e);
    // Try to construct a minimal skeleton if parsing fails completely
    parsedJson = fallbackRegexExtraction(rawText);
  }

  // Validate with Zod
  const validationResult = ExtractionResultSchema.safeParse(parsedJson);
  
  if (validationResult.success) {
    const data = validationResult.data;
    return {
      shipment: {
        ...data.shipment,
        pricing: data.shipment.pricing || null
      },
      overallConfidence: data.overallConfidence,
      fieldConfidences: data.fieldConfidences,
      fieldSources: data.fieldSources || {},
      processingTimeMs,
      providerUsed: provider,
      modelUsed: model,
      rawResponse: rawText,
      isCached: false,
      timestamp: new Date().toISOString()
    };
  } else {
    console.warn("Zod validation failed, using raw JSON parsed values with low confidence:", validationResult.error);
    // Return the parsed JSON but with downgraded confidence due to validation errors
    const parsedData = parsedJson?.shipment || {};
    return {
      shipment: {
        origin: parsedData.origin || null,
        destination: parsedData.destination || null,
        commodity: parsedData.commodity || null,
        hsCode: parsedData.hsCode || null,
        packageType: parsedData.packageType || null,
        quantity: parsedData.quantity || null,
        dimensions: parsedData.dimensions || null,
        grossWeight: parsedData.grossWeight || null,
        transportMode: parsedData.transportMode || null,
        containerType: parsedData.containerType || null,
        incoterms: parsedData.incoterms || null,
        specialHandling: parsedData.specialHandling || [],
        insuranceRequired: parsedData.insuranceRequired || null,
        urgency: parsedData.urgency || null,
        readyDate: parsedData.readyDate || null,
        senderName: parsedData.senderName || null,
        senderCompany: parsedData.senderCompany || null,
        contactEmail: parsedData.contactEmail || null,
        pricing: null
      },
      overallConfidence: Math.max((parsedJson?.overallConfidence || 0.4) - 0.2, 0.1),
      fieldConfidences: parsedJson?.fieldConfidences || {},
      fieldSources: parsedJson?.fieldSources || {},
      processingTimeMs,
      providerUsed: provider,
      modelUsed: model,
      rawResponse: rawText,
      isCached: false,
      timestamp: new Date().toISOString()
    };
  }
}

function fallbackRegexExtraction(text: string): any {
  // Regex extracts for safety fallback
  const originMatch = text.match(/(?:from|origin|at)\s+([A-Za-z\s]+?)(?:\s+to|airport|port|warehouse|\.|\,|$)/i);
  const destMatch = text.match(/(?:to|destination|going to|ship to)\s+([A-Za-z\s]+?)(?:\s+via|port|airport|by|for|\.|\,|$)/i);
  const emailMatch = text.match(/([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9_-]+)/);
  const weightMatch = text.match(/(\d+(?:\.\d+)?)\s*(kg|kilograms|lbs|pounds|tons|ton)/i);
  
  let weightValue = null;
  let weightUnit: 'kg' | 'lbs' = 'kg';
  if (weightMatch) {
    weightValue = parseFloat(weightMatch[1]);
    const unitStr = weightMatch[2].toLowerCase();
    if (unitStr.startsWith('lb')) {
      weightUnit = 'lbs';
    } else if (unitStr.startsWith('ton')) {
      weightValue = weightValue * 1000; // Normalise tons to kg
    }
  }

  return {
    shipment: {
      origin: originMatch ? { port: originMatch[1].trim(), code: null, country: '' } : null,
      destination: destMatch ? { port: destMatch[1].trim(), code: null, country: '' } : null,
      commodity: text.match(/(?:electronics|chemicals|garments|clothing|machinery|furniture|instruments)/i)?.[0] || null,
      hsCode: null,
      packageType: text.match(/(pallets|cartons|containers|drums|bags)/i)?.[0]?.toLowerCase() || null,
      quantity: parseInt(text.match(/(\d+)\s*(?:pallets|cartons|containers|drums|bags|pieces|pcs)/i)?.[1] || '') || null,
      dimensions: null,
      grossWeight: weightValue ? { value: weightValue, unit: weightUnit } : null,
      transportMode: text.match(/(air|sea|ocean|road|rail|truck)/i)?.[0]?.toLowerCase() || null,
      containerType: null,
      incoterms: text.match(/(FOB|CIF|EXW|DDP|DAP)/i)?.[0]?.toUpperCase() || null,
      specialHandling: text.match(/temp(erature)?\s*control|frozen|chilled/i) ? ['temperature-control'] : [],
      insuranceRequired: text.match(/insurance/i) ? true : null,
      urgency: text.match(/urgent|asap|emergency/i) ? 'urgent' : null,
      readyDate: null,
      senderName: null,
      senderCompany: null,
      contactEmail: emailMatch ? emailMatch[1] : null
    },
    overallConfidence: 0.3,
    fieldConfidences: {},
    fieldSources: {
      ...(originMatch ? { origin: originMatch[0] } : {}),
      ...(destMatch ? { destination: destMatch[0] } : {}),
      ...(weightMatch ? { grossWeight: weightMatch[0] } : {}),
      ...(emailMatch ? { contactEmail: emailMatch[0] } : {})
    }
  };
}
