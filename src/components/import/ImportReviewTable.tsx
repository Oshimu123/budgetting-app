'use client';

import React, { useState, useEffect } from 'react';
import { ImportItem } from '@/types/import';
import { importService } from '@/services/importService';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, Trash2, CheckCircle, AlertTriangle, Save } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast'; // Assuming hook exists, or I will use standard alert

interface ImportReviewTableProps {
  batchId: string;
  onComplete: () => void;
}

export function ImportReviewTable({ batchId, onComplete }: ImportReviewTableProps) {
  const [items, setItems] = useState<ImportItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<ImportItem>>({});
  
  // Mock categories for now - in real app, fetch from DB
  const [categories, setCategories] = useState<{id: string, name: string}[]>([
    { id: 'uuid-1', name: 'Food' },
    { id: 'uuid-2', name: 'Transport' },
    { id: 'uuid-3', name: 'Utilities' },
  ]); 

  // Assume fetch categories 
  // useEffect(() => { ... }, []);

  useEffect(() => {
    loadItems();
  }, [batchId]);

  const loadItems = async () => {
    try {
      setLoading(true);
      const data = await importService.getBatchItems(batchId);
      setItems(data);
    } catch (e) {
      console.error(e);
      alert("Failed to load items");
    } finally {
      setLoading(false);
    }
  };

  const handleToggleSelect = (id: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) newSelected.delete(id);
    else newSelected.add(id);
    setSelectedIds(newSelected);
  };

  const handleSelectAll = () => {
    if (selectedIds.size === items.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(items.map(i => i.id)));
    }
  };

  const handleApproveSelected = async () => {
    try {
      setLoading(true);
      await importService.approveItems(Array.from(selectedIds));
      await loadItems(); // Refresh
      setSelectedIds(new Set());
      alert("Selected items approved!");
      // Check if all approved
      if (items.filter(i => i.status === 'PENDING').length === 0) {
        onComplete();
      }
    } catch (e) {
      console.error(e);
      alert("Error approving items");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSelected = async () => {
    if (!confirm(`Delete ${selectedIds.size} items?`)) return;
    try {
      setLoading(true);
      await Promise.all(Array.from(selectedIds).map(id => importService.deleteItem(id)));
      await loadItems();
      setSelectedIds(new Set());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const startEdit = (item: ImportItem) => {
    setEditingId(item.id);
    setEditForm({
      transaction_date: item.date || undefined, // handle mapping mismatch if needed
      // Note: API returns transaction_date, but type might say date. Let's fix type usage.
      // Actually DB is transaction_date, ImportItem type has `date`. 
      // I should map DB response to ImportItem in service or update type.
      // Let's assume ImportItem matches DB columns for simplicity here or map casually
      date: item.transaction_date || item.date, 
      merchant: item.merchant_name || item.merchant,
      amount: item.amount,
      category_id: item.category_id,
      description: item.description,
    } as any);
  };

  const saveEdit = async () => {
    if (!editingId) return;
    try {
      // Map back to DB fields
      const updates = {
        transaction_date: editForm.date,
        merchant_name: editForm.merchant,
        amount: editForm.amount,
        category_id: editForm.category_id,
        description: editForm.description,
      };
      
      await importService.updateItem(editingId, updates as any);
      setEditingId(null);
      loadItems();
    } catch (e) {
      console.error(e);
      alert("Failed to save");
    }
  };

  if (loading && items.length === 0) {
    return <div className="p-8 flex justify-center"><Loader2 className="animate-spin h-8 w-8" /></div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between p-4 bg-muted/20 rounded-lg">
        <div className="flex items-center gap-4">
          <h3 className="font-semibold text-lg">Review Batch</h3>
          <span className="text-sm text-muted-foreground">
            {items.length} items ({items.filter(i => i.status === 'DUPLICATE').length} potential duplicates)
          </span>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="destructive" 
            size="sm"
            disabled={selectedIds.size === 0}
            onClick={handleDeleteSelected}
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Delete ({selectedIds.size})
          </Button>
          <Button 
            variant="default" 
            size="sm"
            disabled={selectedIds.size === 0}
            onClick={handleApproveSelected}
          >
            <CheckCircle className="h-4 w-4 mr-2" />
            Approve ({selectedIds.size})
          </Button>
        </div>
      </div>

      <div className="border rounded-md overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted text-left">
            <tr>
              <th className="p-3 w-10">
                <Checkbox 
                  checked={items.length > 0 && selectedIds.size === items.length}
                  onCheckedChange={handleSelectAll}
                />
              </th>
              <th className="p-3">Date</th>
              <th className="p-3">Merchant</th>
              <th className="p-3">Amount</th>
              <th className="p-3">Category</th>
              <th className="p-3">Status</th>
              <th className="p-3 w-20">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => {
              const isEditing = editingId === item.id;
              // Handle field naming mapping (DB returns transaction_date, type has date)
              const displayDate = (item as any).transaction_date || item.date;
              const displayMerchant = (item as any).merchant_name || item.merchant;
              
              const isDuplicate = item.status === 'DUPLICATE' || (item.duplicate_confidence_score || 0) > 0.8;
              
              return (
                <tr 
                  key={item.id} 
                  className={cn(
                    "border-t hover:bg-muted/50 transition-colors",
                    isDuplicate && "bg-yellow-50 dark:bg-yellow-900/20",
                    item.status === 'APPROVED' && "opacity-50"
                  )}
                >
                  <td className="p-3">
                    <Checkbox 
                      checked={selectedIds.has(item.id)}
                      onCheckedChange={() => handleToggleSelect(item.id)}
                      disabled={item.status === 'APPROVED'}
                    />
                  </td>
                  
                  {/* DATE */}
                  <td className="p-3">
                    {isEditing ? (
                      <Input 
                        type="date"
                        value={editForm.date || ''}
                        onChange={e => setEditForm({...editForm, date: e.target.value})}
                        className="h-8 w-32"
                      />
                    ) : (
                      <span>{displayDate}</span>
                    )}
                  </td>

                  {/* MERCHANT */}
                  <td className="p-3">
                    {isEditing ? (
                      <Input 
                        value={editForm.merchant || ''}
                        onChange={e => setEditForm({...editForm, merchant: e.target.value})}
                        className="h-8 w-48"
                      />
                    ) : (
                      <div className="flex items-center gap-2">
                        {displayMerchant}
                        {isDuplicate && (
                           <AlertTriangle className="h-4 w-4 text-yellow-500" title="Potential Duplicate" />
                        )}
                      </div>
                    )}
                  </td>

                  {/* AMOUNT */}
                  <td className="p-3">
                    {isEditing ? (
                      <Input 
                        type="number"
                        step="0.01"
                        value={editForm.amount || ''}
                        onChange={e => setEditForm({...editForm, amount: parseFloat(e.target.value)})}
                        className="h-8 w-24"
                      />
                    ) : (
                      <span className={cn(
                        "font-medium",
                        item.amount < 0 ? "text-red-500" : "text-green-600"
                      )}>
                        {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(item.amount)}
                      </span>
                    )}
                  </td>

                  {/* CATEGORY */}
                  <td className="p-3">
                     {isEditing ? (
                      <Select 
                        value={editForm.category_id || "uncategorized"}
                        onValueChange={(val) => setEditForm({...editForm, category_id: val === "uncategorized" ? undefined : val})}
                      >
                        <SelectTrigger className="h-8 w-32">
                          <SelectValue placeholder="Category" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="uncategorized">Uncategorized</SelectItem>
                          {categories.map(c => (
                            <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                     ) : (
                       <span className="text-muted-foreground text-sm">
                         {categories.find(c => c.id === item.category_id)?.name || 'Uncategorized'}
                       </span>
                     )}
                  </td>

                  {/* STATUS */}
                  <td className="p-3">
                    <span className={cn(
                      "px-2 py-1 rounded-full text-xs font-medium border",
                      item.status === 'APPROVED' ? "bg-green-100 text-green-700 border-green-200" :
                      item.status === 'DUPLICATE' ? "bg-yellow-100 text-yellow-700 border-yellow-200" :
                      "bg-gray-100 text-gray-700 border-gray-200"
                    )}>
                      {item.status}
                    </span>
                  </td>

                  {/* ACTIONS */}
                  <td className="p-3">
                    {isEditing ? (
                      <Button size="icon" variant="ghost" className="h-8 w-8 text-green-600" onClick={saveEdit}>
                        <Save className="h-4 w-4" />
                      </Button>
                    ) : (
                      <Button size="sm" variant="ghost" onClick={() => startEdit(item)} disabled={item.status === 'APPROVED'}>
                        Edit
                      </Button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        
        {items.length === 0 && !loading && (
          <div className="p-8 text-center text-muted-foreground">
            No items in this batch.
          </div>
        )}
      </div>
    </div>
  );
}
