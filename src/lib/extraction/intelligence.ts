import { ShipmentData } from '@/types/shipment';

export interface IntelligenceFlag {
  severity: 'low' | 'medium' | 'high';
  title: string;
  message: string;
}

export interface ShipmentIntelligence {
  riskScore: number;
  flags: IntelligenceFlag[];
}

export function analyzeShipment(
  shipment: ShipmentData
): ShipmentIntelligence {

  const flags: IntelligenceFlag[] = [];
  let riskScore = 0;

  const commodity =
    shipment.commodity?.toLowerCase() || '';

  const handling =
    shipment.specialHandling || [];

  // Dangerous goods
  if (
    commodity.includes('chemical') ||
    commodity.includes('battery') ||
    commodity.includes('hazardous')
  ) {
    flags.push({
      severity: 'high',
      title: 'Dangerous Goods',
      message: 'Requires DG compliance and documentation.'
    });

    riskScore += 35;
  }

  // Temperature controlled
  if (
    handling.includes('temperature-control')
  ) {
    flags.push({
      severity: 'medium',
      title: 'Cold Chain Cargo',
      message: 'Temperature monitoring required.'
    });

    riskScore += 15;
  }

  // Oversized
  if (
    handling.includes('oversized')
  ) {
    flags.push({
      severity: 'medium',
      title: 'Oversized Cargo',
      message: 'May require special equipment.'
    });

    riskScore += 15;
  }

  // High value
  if (
    handling.includes('high-value')
  ) {
    flags.push({
      severity: 'medium',
      title: 'High Value Shipment',
      message: 'Insurance strongly recommended.'
    });

    riskScore += 10;
  }

  // Missing Incoterm
  if (!shipment.incoterms) {
    flags.push({
      severity: 'low',
      title: 'Missing Incoterm',
      message: 'Quotation may be incomplete.'
    });

    riskScore += 5;
  }

  return {
    riskScore,
    flags
  };
}