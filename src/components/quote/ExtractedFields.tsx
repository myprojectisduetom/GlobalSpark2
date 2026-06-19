'use client';

import { ExtractionResult } from '@/types/shipment';
import { calculatePricing, CURRENCY_SYMBOLS } from '@/lib/extraction/pricing';
import { 
  Anchor, MapPin, Box, Ruler, Scale, Ship, 
  Tag, Calendar, AlertTriangle, ShieldCheck, Coins, Info, ArrowRight
} from 'lucide-react';
import { cn } from '@/lib/utils';
import React, { useState } from 'react';

interface ExtractedFieldsProps {
  extraction: ExtractionResult;
  onHoverField: (fieldName: string | null) => void;
  hoveredField: string | null;
  currency: 'USD' | 'EUR' | 'INR';
  setCurrency: (currency: 'USD' | 'EUR' | 'INR') => void;
}

export function ExtractedFields({ 
  extraction, 
  onHoverField, 
  hoveredField,
  currency,
  setCurrency
}: ExtractedFieldsProps) {
  const { shipment, fieldConfidences } = extraction;
  const [showBreakdown, setShowBreakdown] = useState(true);

  // Compute pricing locally using active currency
  const pricing = calculatePricing(shipment, currency);

  // Calculate totals by payer
  const buyerTotal = pricing.charges
    .filter(c => c.payer === 'buyer')
    .reduce((sum, c) => sum + c.amount, 0);
  
  const sellerTotal = pricing.charges
    .filter(c => c.payer === 'seller')
    .reduce((sum, c) => sum + c.amount, 0);

  const getConfidenceColor = (score: number) => {
    if (score >= 0.8) return 'bg-green-500 text-green-500';
    if (score >= 0.5) return 'bg-amber-500 text-amber-500';
    return 'bg-red-500 text-red-500';
  };

  const renderFieldRow = (
    key: string, 
    label: string, 
    value: string | number | null | undefined, 
    Icon: any,
    formattedValue?: string
  ) => {
    const score = fieldConfidences[key] ?? 0.8;
    const isHovered = hoveredField === key;
    const colorClasses = getConfidenceColor(score);
    const scorePct = Math.round(score * 100);

    return (
      <div
        onMouseEnter={() => onHoverField(key)}
        onMouseLeave={() => onHoverField(null)}
        className={cn(
          "flex items-center justify-between p-3 rounded-lg border transition-all duration-150 cursor-help",
          isHovered 
            ? "border-accent-violet bg-accent-violet/5 dark:border-accent-cyan dark:bg-accent-cyan/5" 
            : "border-glass hover:bg-glass bg-glass/20"
        )}
      >
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="p-1.5 rounded bg-glass text-text-secondary">
            <Icon className="h-4 w-4 shrink-0" />
          </div>
          <div className="flex flex-col text-left overflow-hidden">
            <span className="text-[10px] uppercase font-bold text-text-secondary tracking-wider">{label}</span>
            <span className="text-xs font-bold font-mono text-text-primary truncate mt-0.5">
              {formattedValue || value || <span className="text-text-secondary/50 font-normal italic">Not detected</span>}
            </span>
          </div>
        </div>

        {/* Confidence metric indicator */}
        {value !== null && value !== undefined && (
          <div className="flex flex-col items-end gap-1 shrink-0">
            <span className="text-[9px] font-bold text-text-secondary">{scorePct}% conf</span>
            <div className="w-12 h-1 bg-glass rounded-full overflow-hidden">
              <div className={cn("h-full rounded-full", colorClasses.split(' ')[0])} style={{ width: `${scorePct}%` }} />
            </div>
          </div>
        )}
      </div>
    );
  };

  // Pre-formatting composite values for display
  const originStr = shipment.origin 
    ? `${shipment.origin.port} (${shipment.origin.code || '?'}), ${shipment.origin.country}` 
    : null;

  const destStr = shipment.destination 
    ? `${shipment.destination.port} (${shipment.destination.code || '?'}), ${shipment.destination.country}` 
    : null;

  const dimsStr = shipment.dimensions 
    ? `${shipment.dimensions.length} x ${shipment.dimensions.width} x ${shipment.dimensions.height} ${shipment.dimensions.unit}` 
    : null;

  const weightStr = shipment.grossWeight 
    ? `${shipment.grossWeight.value} ${shipment.grossWeight.unit}` 
    : null;

  const handlingStr = shipment.specialHandling.length > 0 
    ? shipment.specialHandling.join(', ') 
    : null;

  return (
    <div className="space-y-4 text-text-primary">
      {/* 💳 Section: Pricing Quote Card (Top priority) */}
      <div className="relative border border-glass rounded-xl bg-glass/10 backdrop-blur-md p-4 overflow-hidden text-left shadow-lg">
        {/* Glow effect */}
        <div className="absolute -right-20 -top-20 w-48 h-48 rounded-full bg-accent-blue/10 blur-3xl pointer-events-none" />
        <div className="absolute -left-20 -bottom-20 w-48 h-48 rounded-full bg-accent-violet/5 blur-3xl pointer-events-none" />

        {/* Card Header */}
        <div className="flex items-center justify-between border-b border-glass pb-3">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-accent-cyan/10 border border-accent-cyan/20 text-accent-cyan">
              <Coins className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-text-primary">Estimated Shipping Quotation</h3>
              <p className="text-[10px] text-text-secondary mt-0.5">Rates derived dynamically from cargo parameters</p>
            </div>
          </div>

          {/* Currency Toggle */}
          <div className="flex bg-glass/40 p-0.5 rounded-lg border border-glass shrink-0">
            {(['USD', 'EUR', 'INR'] as const).map(curr => (
              <button
                key={curr}
                onClick={() => setCurrency(curr)}
                className={cn(
                  "px-2.5 py-1 rounded-md text-[10px] font-extrabold transition-all cursor-pointer",
                  currency === curr
                    ? "bg-accent-blue text-white shadow-sm"
                    : "text-text-secondary hover:text-text-primary"
                )}
              >
                {curr}
              </button>
            ))}
          </div>
        </div>

        {/* Pricing Summary */}
        <div className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] uppercase font-bold text-text-secondary tracking-wider block">Estimated Grand Total</span>
            <div className="flex items-baseline gap-1.5 mt-1">
              <span className="text-3xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-accent-cyan via-accent-blue to-accent-violet">
                {CURRENCY_SYMBOLS[currency]}
                {pricing.totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
              <span className="text-xs font-bold text-text-secondary uppercase">{currency}</span>
            </div>

            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-2 text-[10px] font-bold text-text-secondary">
              <span className="px-1.5 py-0.5 rounded bg-glass border border-glass capitalize">
                Mode: {shipment.transportMode || 'sea-lcl'}
              </span>
              <ArrowRight className="h-3 w-3 inline text-text-secondary/40" />
              <span className="px-1.5 py-0.5 rounded bg-glass border border-glass">
                Incoterm: {shipment.incoterms || 'EXW'}
              </span>
            </div>
          </div>

          {/* Buyer/Seller Breakdown Summary */}
          <div className="grid grid-cols-2 gap-3 bg-glass/20 border border-glass rounded-lg p-2.5 text-xs min-w-[200px]">
            <div className="text-left border-r border-glass pr-3">
              <span className="text-[9px] uppercase font-bold text-text-secondary">Collect (Buyer)</span>
              <span className="block font-extrabold text-accent-cyan mt-0.5">
                {CURRENCY_SYMBOLS[currency]}{buyerTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
            <div className="text-left pl-1">
              <span className="text-[9px] uppercase font-bold text-text-secondary">Prepaid (Seller)</span>
              <span className="block font-extrabold text-text-secondary mt-0.5">
                {CURRENCY_SYMBOLS[currency]}{sellerTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
          </div>
        </div>

        {/* Collapsible Charge Lines */}
        <div className="border-t border-glass pt-3">
          <button
            onClick={() => setShowBreakdown(!showBreakdown)}
            className="flex items-center justify-between w-full text-[10px] font-extrabold uppercase text-text-secondary hover:text-text-primary transition-colors cursor-pointer select-none"
          >
            <span>📄 Detailed Charge Breakdown</span>
            <span>{showBreakdown ? 'Hide ▲' : 'Show ▼'}</span>
          </button>

          {showBreakdown && (
            <div className="mt-3 overflow-x-auto rounded-lg border border-glass bg-glass/5">
              <table className="w-full border-collapse text-[10.5px]">
                <thead>
                  <tr className="border-b border-glass bg-glass/20 text-text-secondary font-extrabold uppercase text-left">
                    <th className="p-2">Charge Item</th>
                    <th className="p-2">Rate & Basis</th>
                    <th className="p-2 text-center">Qty</th>
                    <th className="p-2 text-center">Payer</th>
                    <th className="p-2 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-glass/30 font-mono">
                  {pricing.charges.map((charge, idx) => (
                    <tr key={idx} className="hover:bg-glass/10">
                      <td className="p-2 font-sans font-bold text-text-primary max-w-[150px] truncate">
                        {charge.name}
                      </td>
                      <td className="p-2 text-text-secondary">
                        {charge.basis === 'percent' 
                          ? `${charge.rate}%` 
                          : `${CURRENCY_SYMBOLS[currency]}${charge.rate.toFixed(2)} / ${charge.basis.replace('per-', '')}`}
                      </td>
                      <td className="p-2 text-center text-text-secondary">
                        {charge.basis === 'percent' ? '-' : charge.quantity.toFixed(1)}
                      </td>
                      <td className="p-2 text-center font-sans">
                        <span className={cn(
                          "px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase tracking-wide",
                          charge.payer === 'buyer' 
                            ? "bg-accent-blue/10 text-accent-blue border border-accent-blue/20" 
                            : "bg-text-secondary/10 text-text-secondary border border-text-secondary/20"
                        )}>
                          {charge.payer}
                        </span>
                      </td>
                      <td className="p-2 text-right font-bold text-text-primary">
                        {CURRENCY_SYMBOLS[currency]}{charge.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Grid of Other Extracted Fields */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {renderFieldRow('origin', 'Origin Port', originStr, Anchor)}
        {renderFieldRow('destination', 'Destination Port', destStr, MapPin)}
        {renderFieldRow('commodity', 'Commodity', shipment.commodity, Box)}
        {renderFieldRow('hsCode', 'HS Code', shipment.hsCode, Tag)}
        {renderFieldRow('transportMode', 'Transport Mode', shipment.transportMode, Ship)}
        {renderFieldRow('incoterms', 'Incoterm', shipment.incoterms, ShieldCheck)}
        {renderFieldRow('grossWeight', 'Gross Weight', weightStr, Scale)}
        {renderFieldRow('dimensions', 'Dimensions (L x W x H)', dimsStr, Ruler)}
        {renderFieldRow('readyDate', 'Cargo Ready Date', shipment.readyDate, Calendar)}
        {renderFieldRow('specialHandling', 'Special Handling', handlingStr, AlertTriangle)}
      </div>
    </div>
  );
}
