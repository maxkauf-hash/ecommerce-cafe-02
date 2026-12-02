import { Suspense } from 'react';
import { CategoriesDashboard } from './categories-dashboard';

export default function CategoriesPage() {
  return (
    <Suspense fallback={<div>Chargement...</div>}>
      <CategoriesDashboard />
    </Suspense>
  );
}
