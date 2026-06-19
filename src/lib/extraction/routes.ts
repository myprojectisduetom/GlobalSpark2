import { ShipmentData } from '@/types/shipment';

export interface RouteOption {
  type: 'Economy' | 'Express' | 'Green';
  transitDays: number;
  estimatedCost: number;
  description: string;
}

export function generateRouteOptions(
  shipment: ShipmentData
): RouteOption[] {

  const base =
    shipment.pricing?.totalAmount || 2000;

  return [
    {
      type: 'Economy',
      transitDays: 24,
      estimatedCost: Math.round(base * 0.9),
      description: 'Cost-optimized ocean route'
    },
    {
      type: 'Express',
      transitDays: 5,
      estimatedCost: Math.round(base * 1.8),
      description: 'Fastest transit via air freight'
    },
    {
      type: 'Green',
      transitDays: 30,
      estimatedCost: Math.round(base * 1.1),
      description: 'Lower carbon multimodal route'
    }
  ];
}