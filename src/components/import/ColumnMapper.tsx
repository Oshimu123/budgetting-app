'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';

interface ColumnMapperProps {
  filesHeaders: string[];
  onMappingComplete: (mapping: Record<string, string>) => void;
}

const SYSTEM_FIELDS = [
  { value: 'date', label: 'Transaction Date' },
  { value: 'amount', label: 'Amount' },
  { value: 'merchant', label: 'Merchant / Payee' },
  { value: 'description', label: 'Description / Notes' },
  { value: 'category', label: 'Category' },
] as const;

export function ColumnMapper({ filesHeaders, onMappingComplete }: ColumnMapperProps) {
  // Mapping: System Field -> CSV Header
  const [mapping, setMapping] = useState<Record<string, string>>({});

  useEffect(() => {
    // Smart Guessing
    const newMapping: Record<string, string> = {};
    
    filesHeaders.forEach(header => {
      const lower = header.toLowerCase();
      if (lower.includes('date') || lower.includes('time')) newMapping['date'] = header;
      else if (lower.includes('amount') || lower.includes('cost') || lower.includes('price') || lower.includes('value') || lower.includes('bedrag')) newMapping['amount'] = header;
      else if (lower.includes('merchant') || lower.includes('payee') || lower.includes('name') || lower.includes('naam')) newMapping['merchant'] = header;
      else if (lower.includes('desc') || lower.includes('memo') || lower.includes('note')) newMapping['description'] = header;
      else if (lower.includes('category') || lower.includes('type')) newMapping['category'] = header;
    });

    setMapping(prev => ({ ...prev, ...newMapping }));
  }, [filesHeaders]);

  const handleFieldChange = (systemField: string, csvHeader: string) => {
    setMapping(prev => ({ ...prev, [systemField]: csvHeader }));
  };

  const isMappingValid = () => {
    // Require at least Date, Amount, Merchant
    return mapping['date'] && mapping['amount'] && mapping['merchant'];
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Map Columns</CardTitle>
        <CardDescription>
          Match your CSV columns to the transaction fields.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-6 md:grid-cols-2">
          {SYSTEM_FIELDS.map((field) => (
            <div key={field.value} className="space-y-2">
              <Label className="text-sm font-medium">
                {field.label} {['date', 'amount', 'merchant'].includes(field.value) && <span className="text-red-500">*</span>}
              </Label>
              <Select 
                value={mapping[field.value] || ''} 
                onValueChange={(val) => handleFieldChange(field.value, val)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select column..." />
                </SelectTrigger>
                <SelectContent>
                  {filesHeaders.map(header => (
                    <SelectItem key={header} value={header}>
                      {header}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ))}
        </div>

        <div className="flex justify-end pt-4">
          <Button 
            disabled={!isMappingValid()} 
            onClick={() => onMappingComplete(mapping)}
            className="gap-2"
          >
            Continue to Review
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
