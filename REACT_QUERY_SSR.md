# Configuration React Query avec prefetch SSR — `apps/web`

Guide pour configurer `@tanstack/react-query` (v5) avec prefetch des données côté
serveur dans l'app Next.js 16 (`apps/web`), en respectant l'architecture
feature-driven définie dans `apps/web/modules/README.md`.

Références utilisées :

- Guide officiel Next.js 16 :
  `apps/web/node_modules/next/dist/docs/01-app/02-guides/client-side-data-fetching/tanstack-query.md`
- Skill `react-query-best-practices` (règles `query-key-factory`,
  `query-options`, `queryFn`, hydration).

---

## 0. Prérequis

```bash
# Depuis la racine du monorepo
pnpm add --filter @monorepo/web @tanstack/react-query
```

> Le nom du package est `@monorepo/web` (voir `apps/web/package.json`).

Ajouter les variables d'environnement dans `apps/web/.env.local` :

```env
# URL de l'API Fastify, utilisée côté serveur (prefetch) et côté client
API_URL=http://localhost:3001
NEXT_PUBLIC_API_URL=http://localhost:3001
```

---

## 1. `apps/web/modules/cores/lib/query-client.ts`

Factory de `QueryClient` + helper de déshydratation (supporte les queries
pending, pattern officiel Next 16 / TanStack Query >= 5.40).

```ts
import {
  QueryClient,
  defaultShouldDehydrateQuery,
  dehydrate,
} from "@tanstack/react-query";

export function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        gcTime: 5 * 60_000,
        retry: 1,
        refetchOnWindowFocus: false,
      },
    },
  });
}

export function dehydrateQueryClient(queryClient: QueryClient) {
  return dehydrate(queryClient, {
    shouldDehydrateQuery: (query) =>
      defaultShouldDehydrateQuery(query) || query.state.status === "pending",
  });
}
```

## 2. `apps/web/modules/cores/components/query-provider.tsx`

Provider client : nouveau client par render serveur, singleton côté navigateur
via `useState` (les Server Components ne sont jamais partagés entre requêtes ;
après hydratation le client est réutilisé).

```tsx
"use client";

import { useState, type ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { makeQueryClient } from "@/modules/cores/lib/query-client";

export function QueryProvider({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => makeQueryClient());

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
```

---

## 3. Exemple feature `products` (route `GET /catalog`)

L'API expose une route catalogue paginée : `GET /catalog` avec les query
params de `CatalogQuery` (`search`, `category`, `grind`, `minPriceCents`,
`maxPriceCents`, `inStockOnly`, `sort`, `page`, `pageSize`) et une réponse
`CatalogResult` (`items`, `totalItems`, `page`, `pageSize`, `totalPages`,
`hasNextPage`, `hasPreviousPage`). Les types partagés vivent dans
`@monorepo/shared` (`Product`, `CatalogQuery`, `CatalogResult`, etc.) —
pas besoin d'interface locale.

### 3.1 `apps/web/modules/products/src/services/products.service.ts`

Fetcher isomorphe (utilisable côté serveur et côté client). L'URL absolue évite
le problème des URLs relatives qui ne se résolvent pas en Server Component.

```ts
import type { CatalogQuery, CatalogResult } from '@monorepo/shared';

const API_URL =
  process.env.API_URL ??
  process.env.NEXT_PUBLIC_API_URL ??
  'http://localhost:3001';

export async function fetchCatalog(
  query?: Partial<CatalogQuery>,
): Promise<CatalogResult> {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== null) {
      params.set(key, String(value));
    }
  }

  const qs = params.toString();
  const res = await fetch(`${API_URL}/catalog${qs ? `?${qs}` : ''}`);
  if (!res.ok) throw new Error('Failed to fetch catalog');
  return res.json();
}
```

> `CatalogQuery` a des defaults (`sort: 'featured'`, `page: 1`,
> `pageSize: 12`) côté API : on peut passer un objet partiel, les paramètres
> absents utilisent les valeurs par défaut de `catalogQuerySchema`.

### 3.2 `apps/web/modules/products/src/queries/products.queries.ts`

`queryOptions` factory = query key + queryFn + options regroupés, partagés
entre le prefetch serveur et le `useQuery` client (règle `query-key-factory`).
La query key inclut les filtres pour que chaque combinaison ait son cache.

```ts
import { queryOptions } from '@tanstack/react-query';
import type { CatalogQuery, CatalogResult } from '@monorepo/shared';
import { fetchCatalog } from '../services/products.service';

export const productsKeys = {
  all: ['products'] as const,
  catalog: (query?: Partial<CatalogQuery>) =>
    [...productsKeys.all, 'catalog', query ?? {}] as const,
};

export const productsQueries = {
  catalog: (query?: Partial<CatalogQuery>) =>
    queryOptions<CatalogResult>({
      queryKey: productsKeys.catalog(query),
      queryFn: () => fetchCatalog(query),
      staleTime: 30_000,
    }),
};
```

### 3.3 `apps/web/modules/products/src/hooks/use-products.ts`

Wrapper client (`useSuspenseQuery` si une boundary Suspense existe,
`useQuery` sinon).

```ts
'use client';

import { useSuspenseQuery } from '@tanstack/react-query';
import type { CatalogQuery } from '@monorepo/shared';
import { productsQueries } from '../queries/products.queries';

export function useCatalog(query?: Partial<CatalogQuery>) {
  return useSuspenseQuery(productsQueries.catalog(query));
}
```

### 3.4 `apps/web/modules/products/components/products-view.tsx`

Composant client consommateur. La réponse est paginée : itérer sur
`data.items` (des `Product`), pas sur `data` directement.

```tsx
'use client';

import type { CatalogQuery } from '@monorepo/shared';
import { useCatalog } from '../src/hooks/use-products';

export function ProductsView({ query }: { query?: Partial<CatalogQuery> }) {
  const { data } = useCatalog(query);

  return (
    <>
      <ul>
        {data.items.map((p) => (
          <li key={p.id}>{p.title}</li>
        ))}
      </ul>
      <p>
        Page {data.page} / {data.totalPages} — {data.totalItems} produits
      </p>
    </>
  );
}
```

### 3.5 `apps/web/app/products/page.tsx`

Server Component : les search params sont parsés côté serveur via le cache
nuqs (`catalogSearchParamsCache`, voir
`src/queries/catalog-search-params.server.ts`), convertis en `CatalogQuery`
avec `catalogSearchParamsToQuery`, puis prefetch non-awaité +
`HydrationBoundary` + Suspense.

```tsx
import { Suspense } from 'react';
import { HydrationBoundary } from '@tanstack/react-query';
import {
  dehydrateQueryClient,
  makeQueryClient,
} from '@/modules/cores/lib/query-client';
import { catalogSearchParamsCache } from '@/modules/products/src/queries/catalog-search-params.server';
import { catalogSearchParamsToQuery } from '@/modules/products/src/queries/catalog-search-params';
import { productsQueries } from '@/modules/products/src/queries/products.queries';
import { ProductsView } from '@/modules/products/components/products-view';

export default async function ProductsPage({
  searchParams,
}: PageProps<'/products'>) {
  return (
    <Suspense fallback={<p>Chargement…</p>}>
      <ProductsData searchParams={searchParams} />
    </Suspense>
  );
}

async function ProductsData({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const values = await catalogSearchParamsCache.parse(searchParams);
  const query = catalogSearchParamsToQuery(values);
  const queryClient = makeQueryClient();

  // Non awaité : ne bloque pas le rendu ; les queries pending sont déshydratées
  void queryClient.prefetchQuery(productsQueries.catalog(query));

  return (
    <HydrationBoundary state={dehydrateQueryClient(queryClient)}>
      <ProductsView query={query} />
    </HydrationBoundary>
  );
}
```

> Le `query` passé au client doit être **strictement identique** à celui du
> prefetch (mêmes valeurs, mêmes clés) pour que la query key matche et que
> l'hydratation fonctionne — d'où l'usage de `catalogSearchParamsToQuery`
> des deux côtés plutôt que de re-parser l'URL côté client.

Côté client, les filtres interactifs peuvent utiliser les mêmes parsers nuqs
(`catalogSearchParams`) avec `useQueryStates`, puis `useCatalog(query)` se
re-fetch automatiquement quand la query key change.

---

## 4. Fichier existant à modifier

### `apps/web/app/layout.tsx`

Envelopper `{children}` avec `<QueryProvider>` :

```tsx
import { QueryProvider } from "@/modules/cores/components/query-provider";

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
```

---

## 5. Récapitulatif des fichiers

| Fichier | Action |
|---|---|
| `apps/web/modules/cores/lib/query-client.ts` | Créer |
| `apps/web/modules/cores/components/query-provider.tsx` | Créer |
| `apps/web/modules/products/src/services/products.service.ts` | Créer (existe : adapter à `/catalog`) |
| `apps/web/modules/products/src/queries/products.queries.ts` | Créer (existe : adapter à `/catalog`) |
| `apps/web/modules/products/src/hooks/use-products.ts` | Créer (existe : adapter à `/catalog`) |
| `apps/web/modules/products/components/products-view.tsx` | Créer (existe : adapter à `/catalog`) |
| `apps/web/app/products/page.tsx` | Créer |
| `apps/web/app/layout.tsx` | Modifier (ajouter `QueryProvider`) |
| `apps/web/package.json` | Déjà fait (`@tanstack/react-query` installé) |

Types partagés (`Product`, `CatalogQuery`, `CatalogResult`, `GrindOption`,
`CatalogSort`) : `@monorepo/shared` (`packages/shared/src/schemas/product.ts`
et `catalog-query.ts`). Pas d'interface locale dans `interfaces/`.

Pour les autres features (`categories`, `orders`, etc.), dupliquer le pattern :
`services/` → `queries/` → `hooks/` → `components/`, puis une route dans
`app/` — en réutilisant les types `@monorepo/shared` correspondants.

---

## 6. Points d'attention

- **Même query key** côté serveur et client : `queryOptions` regroupe
  key + queryFn + options dans `src/queries/` — ne jamais dupliquer une key.
- **`fetch` côté serveur** : `API_URL` (privée) pour le prefetch ;
  `NEXT_PUBLIC_API_URL` uniquement pour des endpoints publics.
- **Route Handlers Next** : si le client doit passer par `app/.../api/...`
  plutôt que l'API Fastify directement, le `queryFn` doit être surchargé côté
  serveur (`queryFn: () => fetchProductsServer()`), car les URLs relatives
  `/api/...` ne se résolvent pas en Server Component.
- **Multiple prefetches** : plusieurs `prefetchQuery` non-awaités dans le même
  composant s'exécutent en parallèle ; les queries indépendantes peuvent aussi
  être placées dans des composants frères sous Suspense.
- **Mutations** : après une mutation, invalider via `queryClient.invalidateQueries`
  avec les keys du factory (`productsKeys.all`, etc.).
