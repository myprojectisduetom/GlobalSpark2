import { ShipmentData, QuotePricing, ChargeLine } from '@/types/shipment';

// Fixed conversion rates: 1 USD = 0.92 EUR = 83 INR
export const CONVERSION_RATES = {
  USD: 1,
  EUR: 0.92,
  INR: 83
};

export const CURRENCY_SYMBOLS = {
  USD: '$',
  EUR: '€',
  INR: '₹'
};

/**
 * Calculates volume in CBM (Cubic Meters)
 */
export function calculateVolume(
  packageType: string | null,
  quantity: number | null,
  dimensions: { length: number; width: number; height: number; unit: 'cm' | 'in' } | null
): number {
  const qty = quantity || 1;

  if (dimensions) {
    const { length, width, height, unit } = dimensions;
    const volumePerUnit = length * width * height;
    if (unit === 'in') {
      // 1 cubic inch = 0.0000163871 CBM
      return Number((volumePerUnit * 0.0000163871 * qty).toFixed(3));
    } else {
      // 1 cubic cm = 0.000001 CBM
      return Number((volumePerUnit * 0.000001 * qty).toFixed(3));
    }
  }

  // Fallback estimates per unit if dimensions are missing
  let estCbmPerUnit = 0.1;
  switch (packageType) {
    case 'pallets':
      estCbmPerUnit = 1.2;
      break;
    case 'cartons':
      estCbmPerUnit = 0.08;
      break;
    case 'drums':
      estCbmPerUnit = 0.25;
      break;
    case 'containers':
      estCbmPerUnit = 33.0; // 20ft equivalent
      break;
    case 'bags':
      estCbmPerUnit = 0.05;
      break;
    case 'loose':
      estCbmPerUnit = 0.5;
      break;
  }

  return Number((estCbmPerUnit * qty).toFixed(3));
}

/**
 * Estimates weight in kg if not provided
 */
export function estimateWeight(packageType: string | null, quantity: number | null): number {
  const qty = quantity || 1;
  switch (packageType) {
    case 'pallets': return qty * 250;
    case 'cartons': return qty * 15;
    case 'drums': return qty * 200;
    case 'containers': return qty * 10000;
    case 'bags': return qty * 25;
    default: return qty * 20;
  }
}

/**
 * Main pricing calculator
 */
export function calculatePricing(
  shipment: Omit<ShipmentData, 'pricing'>,
  targetCurrency: 'USD' | 'EUR' | 'INR' = 'USD'
): QuotePricing {
  const charges: ChargeLine[] = [];
  const currencyRate = CONVERSION_RATES[targetCurrency];

  // 1. Resolve weight and dimensions
  const qty = shipment.quantity || 1;
  let weightKg = 0;
  if (shipment.grossWeight) {
    weightKg = shipment.grossWeight.unit === 'lbs'
      ? shipment.grossWeight.value * 0.453592
      : shipment.grossWeight.value;
  } else {
    weightKg = estimateWeight(shipment.packageType, qty);
  }

  const cbm = calculateVolume(shipment.packageType, qty, shipment.dimensions);

  // 2. Volumetric chargeable weight
  const mode = shipment.transportMode || 'sea-lcl';
  let chargeableWeight = weightKg;
  if (mode === 'air') {
    // Air ratio: 1 CBM = 167 kg
    chargeableWeight = Math.max(weightKg, cbm * 167);
  } else if (mode === 'sea-lcl') {
    // Sea LCL ratio: 1 CBM = 1000 kg
    chargeableWeight = Math.max(weightKg, cbm * 1000);
  } else {
    chargeableWeight = Math.max(weightKg, cbm * 333); // road/rail
  }

  // 3. Resolve base rates by port pair
  const originCode = shipment.origin?.code || '';
  const destCode = shipment.destination?.code || '';

  let baseOceanFcl = 1400; // per container
  let baseOceanLcl = 50;   // per CBM
  let baseAir = 4.0;       // per kg
  let baseInland = 100;    // per CBM / flat

  // Special routes
  if (originCode === 'CNSHA' && destCode === 'DEHAM') {
    // China to Germany
    baseOceanFcl = 1500;
    baseOceanLcl = 45;
    baseAir = 3.8;
    baseInland = 110;
  } else if (originCode === 'KRPUS' && destCode === 'USLAX') {
    // Korea to US
    baseOceanFcl = 1800;
    baseOceanLcl = 55;
    baseAir = 4.2;
    baseInland = 90;
  } else if (originCode === 'NLRTM' && destCode === 'INMAA') {
    // Netherlands to India
    baseOceanFcl = 1200;
    baseOceanLcl = 40;
    baseAir = 3.5;
    baseInland = 80;
  }

  // 4. Calculate Main Carriage Freight
  let freightCostUsd = 0;
  if (mode === 'sea-fcl') {
    const containersQty = shipment.packageType === 'containers' ? qty : 1;
    freightCostUsd = baseOceanFcl * containersQty;
    charges.push({
      name: 'Ocean Freight (FCL)',
      code: 'FRT',
      rate: baseOceanFcl,
      basis: 'per-container',
      quantity: containersQty,
      amount: freightCostUsd,
      payer: 'buyer' // Default assignments, adjusted by Incoterm later
    });
  } else if (mode === 'air') {
    const billingWeight = Math.max(45, Math.ceil(chargeableWeight));
    freightCostUsd = baseAir * billingWeight;
    charges.push({
      name: 'Air Carriage Freight',
      code: 'FRT',
      rate: baseAir,
      basis: 'per-kg',
      quantity: billingWeight,
      amount: freightCostUsd,
      payer: 'buyer'
    });
  } else if (mode === 'sea-lcl') {
    const billingCbm = Math.max(1, Number(cbm.toFixed(2)));
    freightCostUsd = baseOceanLcl * billingCbm;
    charges.push({
      name: 'Ocean Freight (LCL)',
      code: 'FRT',
      rate: baseOceanLcl,
      basis: 'per-cbm',
      quantity: billingCbm,
      amount: freightCostUsd,
      payer: 'buyer'
    });
  } else {
    // road, rail, multimodal
    const billingCbm = Math.max(1, Number(cbm.toFixed(2)));
    freightCostUsd = baseInland * billingCbm;
    charges.push({
      name: 'Inland Transport Freight',
      code: 'FRT',
      rate: baseInland,
      basis: 'per-cbm',
      quantity: billingCbm,
      amount: freightCostUsd,
      payer: 'buyer'
    });
  }

  // 5. Fuel Surcharge (FSC)
  let fscUsd = 0;
  if (mode === 'air') {
    const rate = 0.75;
    fscUsd = Math.max(50, rate * Math.ceil(chargeableWeight));
    charges.push({
      name: 'Fuel Surcharge (FSC)',
      code: 'FSC',
      rate: rate,
      basis: 'per-kg',
      quantity: Math.ceil(chargeableWeight),
      amount: fscUsd,
      payer: 'buyer'
    });
  } else if (mode === 'sea-fcl') {
    const containersQty = shipment.packageType === 'containers' ? qty : 1;
    const rate = 180;
    fscUsd = rate * containersQty;
    charges.push({
      name: 'Bunker Adjustment / Fuel (BAF)',
      code: 'FSC',
      rate: rate,
      basis: 'per-container',
      quantity: containersQty,
      amount: fscUsd,
      payer: 'buyer'
    });
  } else {
    // LCL / Road / Rail
    const pct = 0.15; // 15% of freight
    fscUsd = freightCostUsd * pct;
    charges.push({
      name: 'Fuel Surcharge (FSC)',
      code: 'FSC',
      rate: pct * 100,
      basis: 'percent',
      quantity: freightCostUsd,
      amount: fscUsd,
      payer: 'buyer'
    });
  }

  // 6. Terminal Handling Charges (THC)
  if (mode === 'sea-fcl') {
    const containersQty = shipment.packageType === 'containers' ? qty : 1;
    const rate = 220;
    charges.push({
      name: 'Terminal Handling Charge (Origin)',
      code: 'THC-O',
      rate: rate,
      basis: 'per-container',
      quantity: containersQty,
      amount: rate * containersQty,
      payer: 'seller'
    });
    charges.push({
      name: 'Terminal Handling Charge (Destination)',
      code: 'THC-D',
      rate: rate + 30, // slightly higher at dest
      basis: 'per-container',
      quantity: containersQty,
      amount: (rate + 30) * containersQty,
      payer: 'buyer'
    });
  } else if (mode === 'sea-lcl') {
    const billingCbm = Math.max(1, Number(cbm.toFixed(2)));
    charges.push({
      name: 'Origin Port Handling Fee',
      code: 'THC-O',
      rate: 25,
      basis: 'per-cbm',
      quantity: billingCbm,
      amount: Math.max(50, 25 * billingCbm),
      payer: 'seller'
    });
    charges.push({
      name: 'Destination Port Handling Fee',
      code: 'THC-D',
      rate: 35,
      basis: 'per-cbm',
      quantity: billingCbm,
      amount: Math.max(70, 35 * billingCbm),
      payer: 'buyer'
    });
  } else if (mode === 'air') {
    const wt = Math.ceil(chargeableWeight);
    charges.push({
      name: 'Origin Air Terminal Charge',
      code: 'THC-O',
      rate: 0.12,
      basis: 'per-kg',
      quantity: wt,
      amount: Math.max(40, 0.12 * wt),
      payer: 'seller'
    });
    charges.push({
      name: 'Destination Air Terminal Charge',
      code: 'THC-D',
      rate: 0.15,
      basis: 'per-kg',
      quantity: wt,
      amount: Math.max(50, 0.15 * wt),
      payer: 'buyer'
    });
  } else {
    charges.push({
      name: 'Origin Loading & Handling',
      code: 'THC-O',
      rate: 50,
      basis: 'flat',
      quantity: 1,
      amount: 50,
      payer: 'seller'
    });
    charges.push({
      name: 'Destination Handling Fee',
      code: 'THC-D',
      rate: 65,
      basis: 'flat',
      quantity: 1,
      amount: 65,
      payer: 'buyer'
    });
  }

  // 7. Customs Clearance (Origin and Destination)
  charges.push({
    name: 'Export Customs Clearance',
    code: 'CUST-O',
    rate: 110,
    basis: 'flat',
    quantity: 1,
    amount: 110,
    payer: 'seller'
  });
  charges.push({
    name: 'Import Customs Entry',
    code: 'CUST-D',
    rate: 125,
    basis: 'flat',
    quantity: 1,
    amount: 125,
    payer: 'buyer'
  });

  // 8. Special Handling Surcharges
  const isHazardous = shipment.specialHandling.some(h => 
    h.toLowerCase().includes('haz') || 
    h.toLowerCase().includes('class') || 
    h.toLowerCase().includes('imo') || 
    h.toLowerCase().includes('flammable')
  );

  const isTempControlled = shipment.specialHandling.some(h => 
    h.toLowerCase().includes('temp') || 
    h.toLowerCase().includes('cool') || 
    h.toLowerCase().includes('reefer') || 
    h.toLowerCase().includes('perish')
  );

  if (isHazardous) {
    const flatFee = mode === 'sea-fcl' ? 350 : mode === 'air' ? 250 : 150;
    charges.push({
      name: 'Hazardous Cargo Fee (Hazmat)',
      code: 'SP-HAZ',
      rate: flatFee,
      basis: 'flat',
      quantity: 1,
      amount: flatFee,
      payer: 'buyer'
    });
  }

  if (isTempControlled) {
    const flatFee = mode === 'sea-fcl' ? 450 : mode === 'air' ? 300 : 200;
    charges.push({
      name: 'Refrigerated Cargo Fee (Reefer)',
      code: 'SP-TEMP',
      rate: flatFee,
      basis: 'flat',
      quantity: 1,
      amount: flatFee,
      payer: 'buyer'
    });
  }

  if (shipment.insuranceRequired) {
    charges.push({
      name: 'Cargo Insurance (Standard)',
      code: 'INS',
      rate: 85,
      basis: 'flat',
      quantity: 1,
      amount: 85,
      payer: 'buyer'
    });
  }

  // 9. Recalculate Payer roles based on Incoterm (2020 Rules)
  const incoterm = (shipment.incoterms || 'EXW').toUpperCase();
  
  charges.forEach(charge => {
    switch (incoterm) {
      case 'EXW':
        // EXW: Buyer pays everything from origin door
        charge.payer = 'buyer';
        break;
      
      case 'FOB':
      case 'FCA':
      case 'FAS':
        // FOB/FCA: Seller pays origin expenses (Origin THC, Export Customs). Buyer pays main carriage and beyond.
        if (charge.code.endsWith('-O') || charge.code === 'CUST-O') {
          charge.payer = 'seller';
        } else {
          charge.payer = 'buyer';
        }
        break;
      
      case 'CFR':
      case 'CIF':
      case 'CPT':
      case 'CIP':
        // C-Terms: Seller pays origin THC, Export Customs, AND Main Carriage Freight + Fuel. Buyer pays Destination charges (THC-D, Import Customs).
        if (charge.code.endsWith('-O') || charge.code === 'CUST-O' || charge.code === 'FRT' || charge.code === 'FSC') {
          charge.payer = 'seller';
        } else {
          charge.payer = 'buyer';
        }
        // Note: For CIF/CIP, seller is obligated to buy Insurance. Let's make insurance payer = seller
        if (charge.code === 'INS' && (incoterm === 'CIF' || incoterm === 'CIP')) {
          charge.payer = 'seller';
        }
        break;
      
      case 'DDP':
        // DDP: Seller pays EVERYTHING, including destination duties and import customs clearance.
        charge.payer = 'seller';
        break;
        
      case 'DAP':
      case 'DPU':
        // D-Terms (except DDP): Seller pays everything up to destination terminal/door, EXCEPT import customs clearance.
        if (charge.code === 'CUST-D') {
          charge.payer = 'buyer';
        } else {
          charge.payer = 'seller';
        }
        break;
        
      default:
        // Default fallback (treat like EXW where buyer pays, or FOB as baseline)
        if (charge.code.endsWith('-O')) {
          charge.payer = 'seller';
        } else {
          charge.payer = 'buyer';
        }
        break;
    }
  });

  // 10. Perform currency conversion and round
  const convertedCharges = charges.map(c => {
    const roundedRate = Number((c.rate * currencyRate).toFixed(c.basis === 'percent' ? 1 : 2));
    const roundedAmount = Number((c.amount * currencyRate).toFixed(2));
    return {
      ...c,
      rate: roundedRate,
      amount: roundedAmount
    };
  });

  const totalAmount = Number(
    convertedCharges
      .reduce((sum, c) => sum + c.amount, 0)
      .toFixed(2)
  );

  return {
    charges: convertedCharges,
    totalAmount,
    currency: targetCurrency
  };
}
