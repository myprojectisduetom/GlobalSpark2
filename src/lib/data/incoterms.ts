export interface Incoterm {
  code: string;
  name: string;
  description: string;
  modes: string;
}

export const INCOTERMS: Incoterm[] = [
  { code: 'EXW', name: 'Ex Works', description: 'Buyer bears all costs and risks from the seller\'s premises.', modes: 'Any mode' },
  { code: 'FCA', name: 'Free Carrier', description: 'Seller delivers goods to the carrier nominated by the buyer.', modes: 'Any mode' },
  { code: 'CPT', name: 'Carriage Paid To', description: 'Seller pays for carriage to the named place of destination.', modes: 'Any mode' },
  { code: 'CIP', name: 'Carriage and Insurance Paid To', description: 'CPT + seller pays for minimum insurance coverage.', modes: 'Any mode' },
  { code: 'DAP', name: 'Delivered at Place', description: 'Seller delivers when goods are placed at buyer\'s disposal, not unloaded.', modes: 'Any mode' },
  { code: 'DPU', name: 'Delivered at Place Unloaded', description: 'Seller delivers and unloads goods at destination.', modes: 'Any mode' },
  { code: 'DDP', name: 'Delivered Duty Paid', description: 'Seller bears all costs/duties and delivers cleared goods.', modes: 'Any mode' },
  { code: 'FAS', name: 'Free Alongside Ship', description: 'Seller delivers goods alongside the vessel at the named port.', modes: 'Sea/Inland waterways' },
  { code: 'FOB', name: 'Free on Board', description: 'Seller delivers goods on board the vessel nominated by the buyer.', modes: 'Sea/Inland waterways' },
  { code: 'CFR', name: 'Cost and Freight', description: 'Seller pays cost and freight to bring goods to destination port.', modes: 'Sea/Inland waterways' },
  { code: 'CIF', name: 'Cost, Insurance and Freight', description: 'CFR + seller pays for minimum marine insurance coverage.', modes: 'Sea/Inland waterways' }
];
