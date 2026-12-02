import { Suspense } from 'react';
import { ProductsDashboard } from './products-dashboard';

export default function DashboardProductsPage() {
  return (
    <Suspense fallback={<div>Chargement...</div>}>
      <ProductsDashboard />
    </Suspense>
  );
}
