'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useCatalog } from '@/modules/products/src/hooks/use-products';
import { Upload } from '@/modules/cores/components/upload';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

async function attachProductMedia(productId: string, key: string): Promise<void> {
  const res = await fetch(`${API_URL}/products/${productId}/media`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ key }),
  });
  if (!res.ok) throw new Error('Failed to attach media');
}

export function ProductsDashboard() {
  const { data: products } = useCatalog();
  const queryClient = useQueryClient();

  const onUpload = (productId: string) => async (key: string) => {
    await attachProductMedia(productId, key);
    await queryClient.invalidateQueries({ queryKey: ['products'] });
  };

  return (
    <ul>
      {products.items.map((product) => (
        <li key={product.id} className="flex items-center gap-4">
          <span>{product.title}</span>
          <Upload folder="products" onUploaded={onUpload(product.id)} />
        </li>
      ))}
    </ul>
  );
}
