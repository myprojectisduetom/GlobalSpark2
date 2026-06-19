import { z } from 'zod';

export const LocationSchema = z.object({
  port: z.string(),
  code: z.string().nullable(),
  country: z.string()
}).nullable();

export const DimensionsSchema = z.object({
  length: z.number(),
  width: z.number(),
  height: z.number(),
  unit: z.enum(['cm', 'in'])
}).nullable();

export const WeightSchema = z.object({
  value: z.number(),
  unit: z.enum(['kg', 'lbs'])
}).nullable();

export const ShipmentDataSchema = z.object({
  origin: LocationSchema,
  destination: LocationSchema,
  commodity: z.string().nullable(),
  hsCode: z.string().nullable(),
  packageType: z.enum(['pallets', 'cartons', 'containers', 'drums', 'bags', 'loose']).nullable(),
  quantity: z.number().nullable(),
  dimensions: DimensionsSchema,
  grossWeight: WeightSchema,
  transportMode: z.enum(['sea-fcl', 'sea-lcl', 'air', 'road', 'rail', 'multimodal']).nullable(),
  containerType: z.string().nullable(),
  incoterms: z.string().nullable(),
  specialHandling: z.array(z.string()).default([]),
  insuranceRequired: z.boolean().nullable(),
  urgency: z.enum(['standard', 'express', 'urgent']).nullable(),
  readyDate: z.string().nullable(),
  senderName: z.string().nullable(),
  senderCompany: z.string().nullable(),
  contactEmail: z.string().nullable(),
  pricing: z.object({
    charges: z.array(z.object({
      name: z.string(),
      code: z.string(),
      rate: z.number(),
      basis: z.enum(['per-kg', 'per-cbm', 'flat', 'per-container', 'percent']),
      quantity: z.number(),
      amount: z.number(),
      payer: z.enum(['buyer', 'seller'])
    })),
    totalAmount: z.number(),
    currency: z.enum(['USD', 'EUR', 'INR'])
  }).nullable().optional()
});

export const ExtractionResultSchema = z.object({
  shipment: ShipmentDataSchema,
  overallConfidence: z.number().min(0).max(1),
  fieldConfidences: z.record(z.number()),
  fieldSources: z.record(z.string()),
  processingTimeMs: z.number().optional()
});
