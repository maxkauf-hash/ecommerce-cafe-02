'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useCategories } from '@/modules/categories/src/hooks/use-categories';
import { categoriesKeys } from '@/modules/categories/src/queries/category.queries';
import { Upload } from '@/modules/cores/components/upload';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

async function attachCategoryMedia(categoryId: string, key: string): Promise<void> {
  const res = await fetch(`${API_URL}/categories/${categoryId}/media`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ key }),
  });
  if (!res.ok) throw new Error('Failed to attach media');
}

export function CategoriesDashboard() {
  const { data: categories } = useCategories();
  const queryClient = useQueryClient();

  const onUpload = (categoryId: string) => async (key: string) => {
    await attachCategoryMedia(categoryId, key);
    await queryClient.invalidateQueries({ queryKey: categoriesKeys.all });
  };

  return (
    <ul>
      {categories.map((category) => (
        <li key={category.id} className="flex items-center gap-4">
          <span>{category.name}</span>
          <Upload folder="categories" onUploaded={onUpload(category.id)} />
        </li>
      ))}
    </ul>
  );
}
