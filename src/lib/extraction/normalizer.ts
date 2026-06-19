import { PORT_CODES } from '../data/port-codes';
import { ShipmentData } from '@/types/shipment';

export function normalizeShipmentData(data: ShipmentData): ShipmentData {
  const normalized = { ...data };

  // 1. Normalize Origin Port
  if (normalized.origin && normalized.origin.port) {
    const portCode = findPortDetails(normalized.origin.port);
    if (portCode) {
      normalized.origin = {
        port: portCode.name,
        code: portCode.code,
        country: portCode.country
      };
    }
  }

  // 2. Normalize Destination Port
  if (normalized.destination && normalized.destination.port) {
    const portCode = findPortDetails(normalized.destination.port);
    if (portCode) {
      normalized.destination = {
        port: portCode.name,
        code: portCode.code,
        country: portCode.country
      };
    }
  }

  // 3. Normalize Incoterms (capitalise)
  if (normalized.incoterms) {
    normalized.incoterms = normalized.incoterms.toUpperCase().trim();
  }

  // 4. Normalize Transport Mode
  if (normalized.transportMode) {
    let mode = normalized.transportMode.toLowerCase().trim();
    if (mode.includes('sea') || mode.includes('ocean')) {
      mode = normalized.containerType || normalized.quantity && normalized.quantity > 1 ? 'sea-fcl' : 'sea-lcl';
    }
    normalized.transportMode = mode as any;
  }

  // 5. Deduplicate Special Handling array
  if (normalized.specialHandling) {
    normalized.specialHandling = Array.from(new Set(normalized.specialHandling.map(h => h.toLowerCase().trim())));
  }

  return normalized;
}

function findPortDetails(portNameOrCode: string) {
  const term = portNameOrCode.toLowerCase().trim();
  
  // Try direct UNLOCODE match first
  let port = PORT_CODES.find(p => p.code.toLowerCase() === term);
  if (port) return port;

  // Try exact name match
  port = PORT_CODES.find(p => p.name.toLowerCase() === term);
  if (port) return port;

  // Try alias matches
  port = PORT_CODES.find(p => p.aliases?.some(a => a.toLowerCase().includes(term) || term.includes(a.toLowerCase())));
  if (port) return port;

  // Fuzzy match on part of name
  port = PORT_CODES.find(p => p.name.toLowerCase().includes(term) || term.includes(p.name.toLowerCase()));
  if (port) return port;

  return null;
}
