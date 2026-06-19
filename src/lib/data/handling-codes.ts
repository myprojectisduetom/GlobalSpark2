export interface HandlingCode {
  id: string;
  name: string;
  description: string;
  iconName: string;
}

export const HANDLING_CODES: HandlingCode[] = [
  { id: 'temperature-control', name: 'Temperature Control', description: 'Requires strict temperature monitoring and cooling/heating.', iconName: 'Thermometer' },
  { id: 'hazardous', name: 'Hazardous (DG)', description: 'Dangerous goods requiring special documentation (MSDS) and placard tags.', iconName: 'AlertTriangle' },
  { id: 'fragile', name: 'Fragile Cargo', description: 'Breakable goods requiring extra cushioning and careful handling.', iconName: 'GlassWater' },
  { id: 'oversized', name: 'Oversized (OOG)', description: 'Out-Of-Gauge cargo requiring open-top, flat-rack containers or permits.', iconName: 'Maximize' },
  { id: 'perishable', name: 'Perishable Goods', description: 'Time-sensitive commodities that spoil easily, e.g., fresh foodstuffs.', iconName: 'Apple' },
  { id: 'high-value', name: 'High Value', description: 'Secured cargo requiring escort or tamper-evident seals.', iconName: 'ShieldAlert' },
  { id: 'non-stackable', name: 'Non-Stackable', description: 'Pallets that cannot have other cargo stacked on top of them.', iconName: 'Layers3' }
];
