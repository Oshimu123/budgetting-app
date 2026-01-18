import { Category } from '../types/category';

/**
 * Transforms a flat list of categories into a nested tree structure.
 * Parent categories will have a 'children' array containing their subcategories.
 * Categories with no parent are considered top-level.
 * Categories with a parent that is not in the list (orphan) are treated as top-level (fallback).
 */
export function buildCategoryTree(categories: Category[]): Category[] {
  const categoryMap = new Map<string, Category>();
  const rootCategories: Category[] = [];

  // 1. Initialize map and children array for each category (avoid mutating original objects deep if possible, but here shallow copy is safer)
  categories.forEach((cat) => {
    categoryMap.set(cat.id, { ...cat, children: [] });
  });

  // 2. Build tree
  categories.forEach((cat) => {
    const categoryWithChildren = categoryMap.get(cat.id)!;
    
    if (cat.parent_id && categoryMap.has(cat.parent_id)) {
      const parent = categoryMap.get(cat.parent_id)!;
      parent.children?.push(categoryWithChildren);
    } else {
      rootCategories.push(categoryWithChildren);
    }
  });

  return rootCategories;
}

/**
 * Flattens a category tree back into a list (if needed, or purely for searching).
 */
export function flattenCategoryTree(categories: Category[]): Category[] {
  let flat: Category[] = [];
  categories.forEach(cat => {
    flat.push(cat);
    if (cat.children && cat.children.length > 0) {
      flat = flat.concat(flattenCategoryTree(cat.children));
    }
  });
  return flat;
}
