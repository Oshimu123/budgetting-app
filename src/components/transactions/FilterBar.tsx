import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FilterConfig } from '@/services/filterService';
import { useSavedFilters } from '@/hooks/useSavedFilters';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';

interface FilterBarProps {
  filters: FilterConfig;
  onFilterChange: (filters: Partial<FilterConfig>) => void;
  onClear: () => void;
}

export function FilterBar({ filters, onFilterChange, onClear }: FilterBarProps) {
  const { savedFilters, saveFilter } = useSavedFilters();
  const [newFilterName, setNewFilterName] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onFilterChange({ textSearch: e.target.value });
  };

  const handleDateChange = (field: 'dateFrom' | 'dateTo', value: string) => {
    onFilterChange({ [field]: value ? new Date(value) : undefined });
  };

  const handleSaveFilter = async () => {
    if (!newFilterName.trim()) return;
    setIsSaving(true);
    try {
      await saveFilter(newFilterName, filters);
      setNewFilterName('');
      alert('Filter saved!');
    } catch (err) {
      alert('Failed to save filter');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-4 p-4 border rounded-lg bg-card text-card-foreground shadow-sm mb-6">
      <div className="flex flex-col md:flex-row gap-4">
        {/* Text Search */}
        <div className="flex-1">
          <Input 
            placeholder="Search transactions..." 
            value={filters.textSearch || ''}
            onChange={handleTextChange}
          />
        </div>

        {/* Date Range */}
        <div className="flex gap-2">
          <Input 
            type="date" 
            className="w-auto"
            value={filters.dateFrom?.toISOString().split('T')[0] || ''}
            onChange={(e) => handleDateChange('dateFrom', e.target.value)}
          />
          <span className="self-center">-</span>
          <Input 
            type="date" 
            className="w-auto"
            value={filters.dateTo?.toISOString().split('T')[0] || ''}
            onChange={(e) => handleDateChange('dateTo', e.target.value)}
          />
        </div>

        {/* Amount Range (Simple Inputs) */}
        <div className="flex gap-2 items-center">
            <Input 
                type="number"
                placeholder="Min $"
                className="w-24"
                value={filters.minAmount || ''}
                onChange={(e) => onFilterChange({ minAmount: e.target.value ? Number(e.target.value) : undefined })}
            />
             <Input 
                type="number"
                placeholder="Max $"
                className="w-24"
                value={filters.maxAmount || ''}
                onChange={(e) => onFilterChange({ maxAmount: e.target.value ? Number(e.target.value) : undefined })}
            />
        </div>
      </div>

      <div className="flex justify-between items-center pt-2">
        <div className="flex gap-2">
           {/* Saved Filters Dropdown */}
           <Select onValueChange={(val) => {
               const saved = savedFilters.find(f => f.id === val);
               if (saved) onFilterChange(saved.criteria);
           }}>
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="Load Saved Filter" />
            </SelectTrigger>
            <SelectContent>
              {savedFilters.map(f => (
                <SelectItem key={f.id} value={f.id}>{f.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex gap-2">
             <Button variant="outline" onClick={onClear}>Clear Filters</Button>
             
             {/* Save Current View */}
             <div className="flex gap-2 items-center">
                 <Input 
                    placeholder="New Filter Name" 
                    value={newFilterName}
                    onChange={(e) => setNewFilterName(e.target.value)}
                    className="w-[150px]"
                 />
                 <Button onClick={handleSaveFilter} disabled={!newFilterName || isSaving}>
                     {isSaving ? 'Saving...' : 'Save View'}
                 </Button>
             </div>
        </div>
      </div>
    </div>
  );
}
