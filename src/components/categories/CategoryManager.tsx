'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { Category } from '@/types/category';
import { buildCategoryTree } from '@/utils/categoryUtils';
import { categoryService } from '@/services/categoryService';
import { CategoryList } from './CategoryList';
import { CategoryModal } from './CategoryModal';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';

export default function CategoryManager() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [flatCategories, setFlatCategories] = useState<Category[]>([]); // For parent selection
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [modalLoading, setModalLoading] = useState(false);
  // Add simple toast/alert function if useToast not available, but assuming it is given shadcn
  
  const fetchCategories = async () => {
    try {
      setLoading(true);
      const data = await categoryService.getCategories();
      setFlatCategories(data);
      const tree = buildCategoryTree(data);
      setCategories(tree);
    } catch (error) {
      console.error("Failed to load categories", error);
    } finally {
        setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleCreate = () => {
    setEditingCategory(null);
    setIsModalOpen(true);
  };

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure? This will delete the category and all its transactions.")) return;
    try {
        await categoryService.deleteCategory(id);
        fetchCategories(); // Refresh
    } catch (error) {
        console.error("Delete failed", error);
        alert("Failed to delete category");
    }
  };

  const handleModalSubmit = async (data: any) => {
    try {
        setModalLoading(true);
        if (editingCategory) {
            await categoryService.updateCategory(editingCategory.id, data);
        } else {
            await categoryService.createCategory(data);
        }
        setIsModalOpen(false);
        fetchCategories();
    } catch (error) {
        console.error("Save failed", error);
        alert(JSON.stringify(error));
    } finally {
        setModalLoading(false);
    }
  };

  const topLevelParents = useMemo(() => {
      // Parents are categories with no parent_id
      return flatCategories.filter(c => !c.parent_id);
  }, [flatCategories]);

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
            <h1 className="text-2xl font-bold tracking-tight">Access Categories</h1>
            <p className="text-muted-foreground">Manage your income and expense categories.</p>
        </div>
        <Button onClick={handleCreate} className="gap-2">
            <Plus className="w-4 h-4" />
            Add Category
        </Button>
      </div>

      {loading ? (
        <div className="py-10 text-center">Loading categories...</div>
      ) : (
        <CategoryList 
            categories={categories} 
            onEdit={handleEdit} 
            onDelete={handleDelete} 
        />
      )}

      <CategoryModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleModalSubmit}
        initialData={editingCategory}
        parentOptions={topLevelParents}
        isLoading={modalLoading}
      />
    </div>
  );
}
