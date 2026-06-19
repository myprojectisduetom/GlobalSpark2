'use client';

import React, { useState, useEffect } from 'react';
import { ShipmentData } from '@/types/shipment';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { X, Send, Save, Check, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { PORT_CODES } from '@/lib/data/port-codes';
import { INCOTERMS } from '@/lib/data/incoterms';
import { HANDLING_CODES } from '@/lib/data/handling-codes';

import { calculatePricing, CURRENCY_SYMBOLS } from '@/lib/extraction/pricing';
import { cn } from '@/lib/utils';

interface QuoteFormProps {
  initialData: ShipmentData;
  onApprove: (data: ShipmentData) => void;
  currency: 'USD' | 'EUR' | 'INR';
  setCurrency: (currency: 'USD' | 'EUR' | 'INR') => void;
}

export function QuoteForm({ initialData, onApprove, currency, setCurrency }: QuoteFormProps) {
  const [formData, setFormData] = useState<ShipmentData>(initialData);
  const [newHandlingTag, setNewHandlingTag] = useState('');
  const [isApproving, setIsApproving] = useState(false);

  useEffect(() => {
    setFormData(initialData);
  }, [initialData]);

  const handleFieldChange = (key: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleNestedFieldChange = (parentKey: string, key: string, value: any) => {
    setFormData(prev => {
      const parent = (prev as any)[parentKey] || {};
      return {
        ...prev,
        [parentKey]: {
          ...parent,
          [key]: value
        }
      };
    });
  };

  const handleRemoveHandlingTag = (tag: string) => {
    setFormData(prev => ({
      ...prev,
      specialHandling: prev.specialHandling.filter(t => t !== tag)
    }));
  };

  const handleAddHandlingTag = () => {
    if (!newHandlingTag) return;
    if (formData.specialHandling.includes(newHandlingTag)) return;
    
    setFormData(prev => ({
      ...prev,
      specialHandling: [...prev.specialHandling, newHandlingTag]
    }));
    setNewHandlingTag('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsApproving(true);
    
    // Simulate API push
    // Recalculate price in final form data before sync
    const finalPricing = calculatePricing(formData, currency);
    const finalData = { ...formData, pricing: finalPricing };
    
    setTimeout(() => {
      onApprove(finalData);
      setIsApproving(false);
      toast.success("Draft Quotation Approved", {
        description: `Shipment from ${formData.origin?.port} to ${formData.destination?.port} synced to ERP CRM module.`,
      });
    }, 1500);
  };

  const pricing = calculatePricing(formData, currency);
  
  const buyerTotal = pricing.charges
    .filter(c => c.payer === 'buyer')
    .reduce((sum, c) => sum + c.amount, 0);
  
  const sellerTotal = pricing.charges
    .filter(c => c.payer === 'seller')
    .reduce((sum, c) => sum + c.amount, 0);

  return (
    <form onSubmit={handleSubmit} className="space-y-5 text-left text-text-primary">
      {/* 📍 Section 1: Routing */}
      <div className="space-y-3">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-accent-cyan border-b border-glass pb-1.5">
          📍 Routing & Transport
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {/* Origin Port */}
          <div className="space-y-1">
            <Label className="text-xs">Origin Port</Label>
            <Input
              value={formData.origin?.port || ''}
              onChange={(e) => handleNestedFieldChange('origin', 'port', e.target.value)}
              placeholder="e.g. Shanghai"
              className="glass border-glass text-xs h-9"
            />
          </div>
          
          {/* Destination Port */}
          <div className="space-y-1">
            <Label className="text-xs">Destination Port</Label>
            <Input
              value={formData.destination?.port || ''}
              onChange={(e) => handleNestedFieldChange('destination', 'port', e.target.value)}
              placeholder="e.g. Hamburg"
              className="glass border-glass text-xs h-9"
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {/* Origin Code */}
          <div className="space-y-1">
            <Label className="text-[10px] uppercase font-bold text-text-secondary">Origin Code</Label>
            <Input
              value={formData.origin?.code || ''}
              onChange={(e) => handleNestedFieldChange('origin', 'code', e.target.value.toUpperCase())}
              placeholder="CNSHA"
              className="glass border-glass text-xs h-9 font-mono uppercase"
            />
          </div>
          
          {/* Destination Code */}
          <div className="space-y-1">
            <Label className="text-[10px] uppercase font-bold text-text-secondary">Destination Code</Label>
            <Input
              value={formData.destination?.code || ''}
              onChange={(e) => handleNestedFieldChange('destination', 'code', e.target.value.toUpperCase())}
              placeholder="DEHAM"
              className="glass border-glass text-xs h-9 font-mono uppercase"
            />
          </div>

          {/* Transport Mode */}
          <div className="space-y-1">
            <Label className="text-xs">Transport Mode</Label>
            <Select 
              value={formData.transportMode || 'sea-lcl'} 
              onValueChange={(val) => handleFieldChange('transportMode', val)}
            >
              <SelectTrigger className="glass border-glass text-xs h-9">
                <SelectValue placeholder="Mode" />
              </SelectTrigger>
              <SelectContent className="glass border-glass text-text-primary">
                <SelectItem value="sea-fcl" className="focus:bg-glass">Ocean FCL</SelectItem>
                <SelectItem value="sea-lcl" className="focus:bg-glass">Ocean LCL</SelectItem>
                <SelectItem value="air" className="focus:bg-glass">Air Freight</SelectItem>
                <SelectItem value="road" className="focus:bg-glass">Road Freight</SelectItem>
                <SelectItem value="rail" className="focus:bg-glass">Rail Freight</SelectItem>
                <SelectItem value="multimodal" className="focus:bg-glass">Multimodal</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* 📦 Section 2: Cargo Details */}
      <div className="space-y-3">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-accent-cyan border-b border-glass pb-1.5">
          📦 Cargo & Packaging
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* Commodity */}
          <div className="space-y-1 md:col-span-2">
            <Label className="text-xs">Commodity Description</Label>
            <Input
              value={formData.commodity || ''}
              onChange={(e) => handleFieldChange('commodity', e.target.value)}
              placeholder="e.g. Diagnostic Electronics"
              className="glass border-glass text-xs h-9"
            />
          </div>
          
          {/* HS Code */}
          <div className="space-y-1">
            <Label className="text-xs">HS Code</Label>
            <Input
              value={formData.hsCode || ''}
              onChange={(e) => handleFieldChange('hsCode', e.target.value)}
              placeholder="e.g. 8543.70"
              className="glass border-glass text-xs h-9 font-mono"
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {/* Pack Type */}
          <div className="space-y-1">
            <Label className="text-xs">Package Type</Label>
            <Select 
              value={formData.packageType || 'pallets'} 
              onValueChange={(val) => handleFieldChange('packageType', val)}
            >
              <SelectTrigger className="glass border-glass text-xs h-9">
                <SelectValue placeholder="Package" />
              </SelectTrigger>
              <SelectContent className="glass border-glass text-text-primary">
                <SelectItem value="pallets" className="focus:bg-glass">Pallets</SelectItem>
                <SelectItem value="cartons" className="focus:bg-glass">Cartons</SelectItem>
                <SelectItem value="containers" className="focus:bg-glass">Containers</SelectItem>
                <SelectItem value="drums" className="focus:bg-glass">Drums</SelectItem>
                <SelectItem value="bags" className="focus:bg-glass">Bags</SelectItem>
                <SelectItem value="loose" className="focus:bg-glass">Loose Cargo</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Quantity */}
          <div className="space-y-1">
            <Label className="text-xs">Quantity</Label>
            <Input
              type="number"
              value={formData.quantity || ''}
              onChange={(e) => handleFieldChange('quantity', parseInt(e.target.value) || null)}
              placeholder="5"
              className="glass border-glass text-xs h-9"
            />
          </div>

          {/* Incoterms */}
          <div className="space-y-1">
            <Label className="text-xs">Incoterm (2020)</Label>
            <Select 
              value={formData.incoterms || 'FOB'} 
              onValueChange={(val) => handleFieldChange('incoterms', val)}
            >
              <SelectTrigger className="glass border-glass text-xs h-9 font-mono">
                <SelectValue placeholder="Incoterm" />
              </SelectTrigger>
              <SelectContent className="glass border-glass text-text-primary font-sans">
                {INCOTERMS.map((inc) => (
                  <SelectItem key={inc.code} value={inc.code} className="focus:bg-glass font-mono">
                    {inc.code} - {inc.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* 📐 Section 3: Dimensions & Weight */}
      <div className="space-y-3">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-accent-cyan border-b border-glass pb-1.5">
          📐 Weight & Dimensions (Per Package)
        </h3>
        <div className="grid grid-cols-4 gap-3">
          {/* L */}
          <div className="space-y-1">
            <Label className="text-[10px] uppercase font-bold text-text-secondary">Length</Label>
            <Input
              type="number"
              value={formData.dimensions?.length || ''}
              onChange={(e) => handleNestedFieldChange('dimensions', 'length', parseFloat(e.target.value) || 0)}
              placeholder="L"
              className="glass border-glass text-xs h-9"
            />
          </div>
          {/* W */}
          <div className="space-y-1">
            <Label className="text-[10px] uppercase font-bold text-text-secondary">Width</Label>
            <Input
              type="number"
              value={formData.dimensions?.width || ''}
              onChange={(e) => handleNestedFieldChange('dimensions', 'width', parseFloat(e.target.value) || 0)}
              placeholder="W"
              className="glass border-glass text-xs h-9"
            />
          </div>
          {/* H */}
          <div className="space-y-1">
            <Label className="text-[10px] uppercase font-bold text-text-secondary">Height</Label>
            <Input
              type="number"
              value={formData.dimensions?.height || ''}
              onChange={(e) => handleNestedFieldChange('dimensions', 'height', parseFloat(e.target.value) || 0)}
              placeholder="H"
              className="glass border-glass text-xs h-9"
            />
          </div>
          {/* Dims Unit */}
          <div className="space-y-1">
            <Label className="text-[10px] uppercase font-bold text-text-secondary">Unit</Label>
            <Select 
              value={formData.dimensions?.unit || 'cm'} 
              onValueChange={(val) => handleNestedFieldChange('dimensions', 'unit', val)}
            >
              <SelectTrigger className="glass border-glass text-xs h-9">
                <SelectValue placeholder="Unit" />
              </SelectTrigger>
              <SelectContent className="glass border-glass text-text-primary">
                <SelectItem value="cm" className="focus:bg-glass">cm</SelectItem>
                <SelectItem value="in" className="focus:bg-glass">in</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {/* Weight Value */}
          <div className="space-y-1">
            <Label className="text-xs">Total Gross Weight</Label>
            <Input
              type="number"
              value={formData.grossWeight?.value || ''}
              onChange={(e) => handleNestedFieldChange('grossWeight', 'value', parseFloat(e.target.value) || 0)}
              placeholder="500"
              className="glass border-glass text-xs h-9"
            />
          </div>

          {/* Weight Unit */}
          <div className="space-y-1">
            <Label className="text-xs">Weight Unit</Label>
            <Select 
              value={formData.grossWeight?.unit || 'kg'} 
              onValueChange={(val) => handleNestedFieldChange('grossWeight', 'unit', val)}
            >
              <SelectTrigger className="glass border-glass text-xs h-9">
                <SelectValue placeholder="Unit" />
              </SelectTrigger>
              <SelectContent className="glass border-glass text-text-primary">
                <SelectItem value="kg" className="focus:bg-glass">kg</SelectItem>
                <SelectItem value="lbs" className="focus:bg-glass">lbs</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* ⚠️ Section 4: Special Handling */}
      <div className="space-y-3">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-accent-cyan border-b border-glass pb-1.5">
          ⚠️ Special Handling & Badges
        </h3>
        <div className="flex flex-wrap gap-2 min-h-[40px] p-3 rounded-lg bg-glass/20 border border-glass">
          {formData.specialHandling.length === 0 ? (
            <span className="text-xs text-text-secondary/50 italic">No special handling codes tagged.</span>
          ) : (
            formData.specialHandling.map((tag) => (
              <Badge 
                key={tag} 
                className="flex items-center gap-1 bg-accent-violet/10 hover:bg-accent-violet/20 border border-accent-violet/30 text-accent-violet dark:text-accent-cyan text-xs font-semibold py-1 px-2.5 rounded-md"
              >
                {tag}
                <button 
                  type="button" 
                  onClick={() => handleRemoveHandlingTag(tag)}
                  className="hover:text-red-500 rounded-full"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))
          )}
        </div>
        <div className="flex gap-2">
          <Select value={newHandlingTag} onValueChange={setNewHandlingTag}>
            <SelectTrigger className="glass border-glass text-xs h-9">
              <SelectValue placeholder="Select handling badge to add..." />
            </SelectTrigger>
            <SelectContent className="glass border-glass text-text-primary">
              {HANDLING_CODES.map((hc) => (
                <SelectItem key={hc.id} value={hc.id} className="focus:bg-glass">
                  {hc.name} - {hc.description}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            type="button"
            onClick={handleAddHandlingTag}
            disabled={!newHandlingTag}
            className="bg-glass border border-glass glass-hover text-text-primary text-xs font-bold px-4 h-9"
          >
            Add
          </Button>
        </div>
      </div>

      {/* 💰 Section 5: Rate Calculation & Quotation Summary */}
      <div className="space-y-3">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-accent-cyan border-b border-glass pb-1.5 flex items-center justify-between">
          <span>💰 Dynamic Quotation Breakdown</span>
          
          {/* Currency Toggle */}
          <div className="flex bg-glass/40 p-0.5 rounded-lg border border-glass font-sans select-none shrink-0 normal-case">
            {(['USD', 'EUR', 'INR'] as const).map(curr => (
              <button
                key={curr}
                type="button"
                onClick={() => setCurrency(curr)}
                className={cn(
                  "px-2 py-0.5 rounded-md text-[9px] font-extrabold transition-all cursor-pointer",
                  currency === curr
                    ? "bg-accent-blue text-white shadow-sm"
                    : "text-text-secondary hover:text-text-primary"
                )}
              >
                {curr}
              </button>
            ))}
          </div>
        </h3>

        <div className="border border-glass rounded-xl bg-glass/10 p-4 space-y-4">
          {/* Charge lines display */}
          <div className="overflow-hidden rounded-lg border border-glass bg-glass/5">
            <div className="grid grid-cols-12 gap-2 p-2 bg-glass/25 border-b border-glass text-[10px] font-extrabold uppercase text-text-secondary">
              <span className="col-span-5">Charge Description</span>
              <span className="col-span-3 text-right">Rate</span>
              <span className="col-span-2 text-center">Payer</span>
              <span className="col-span-2 text-right">Amount</span>
            </div>
            <div className="divide-y divide-glass/30 font-mono text-[10.5px]">
              {pricing.charges.map((charge, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2 p-2.5 items-center hover:bg-glass/10">
                  <span className="col-span-5 font-sans font-bold text-text-primary truncate">
                    {charge.name}
                  </span>
                  <span className="col-span-3 text-right text-text-secondary">
                    {charge.basis === 'percent'
                      ? `${charge.rate}%`
                      : `${CURRENCY_SYMBOLS[currency]}${charge.rate.toFixed(2)}/${charge.basis.replace('per-', '')}`}
                  </span>
                  <span className="col-span-2 text-center font-sans">
                    <span className={cn(
                      "px-1.5 py-0.5 rounded text-[8px] font-extrabold uppercase tracking-wide",
                      charge.payer === 'buyer' 
                        ? "bg-accent-blue/10 text-accent-blue border border-accent-blue/20" 
                        : "bg-text-secondary/10 text-text-secondary border border-text-secondary/20"
                    )}>
                      {charge.payer}
                    </span>
                  </span>
                  <span className="col-span-2 text-right font-bold text-text-primary">
                    {CURRENCY_SYMBOLS[currency]}{charge.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Totals Summary */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pt-2 gap-4">
            <div className="flex gap-4 text-xs font-bold text-text-secondary">
              <div>
                <span>Collect (Buyer): </span>
                <span className="text-accent-cyan font-mono">
                  {CURRENCY_SYMBOLS[currency]}
                  {buyerTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
              <div className="border-l border-glass pl-4">
                <span>Prepaid (Seller): </span>
                <span className="text-text-secondary font-mono">
                  {CURRENCY_SYMBOLS[currency]}
                  {sellerTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
            </div>

            <div className="flex items-baseline gap-2 shrink-0">
              <span className="text-xs uppercase font-bold text-text-secondary">Grand Total:</span>
              <span className="text-2xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-accent-cyan via-accent-blue to-accent-violet">
                {CURRENCY_SYMBOLS[currency]}
                {pricing.totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
              <span className="text-xs font-bold text-text-secondary uppercase">{currency}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Form Submission */}
      <div className="flex justify-end pt-4 border-t border-glass gap-3">
        <Button 
          type="submit" 
          disabled={isApproving}
          className="bg-gradient-to-r from-accent-blue via-accent-cyan to-accent-violet text-white hover:opacity-95 text-xs font-bold px-6 py-2.5 h-10 gap-1.5 shadow-lg flex items-center transition-all duration-300"
        >
          {isApproving ? (
            <>
              <RefreshCw className="h-4 w-4 animate-spin" />
              Approving Quote...
            </>
          ) : (
            <>
              <Send className="h-4 w-4" />
              Approve & Sync to Logi-Sys
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
