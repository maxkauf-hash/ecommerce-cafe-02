# Guide — Table `media` pour les images produits & catégories

Ce guide explique comment créer une table `media` (Drizzle/Postgres sur Neon)
pour stocker les références des images des produits et des catégories, en
complément du système d'upload déjà en place (voir
[GUIDE-UPLOAD-STORAGE.md](./GUIDE-UPLOAD-STORAGE.md)).

**Ce qui existe déjà** (rien à recréer) :

- Plugin storage : `apps/api/src/modules/cores/storage/storage.plugin.ts`
  (`fastify.files` = Files SDK, bucket `uploads` en `public_read`)
- Module uploads : `apps/api/src/modules/uploads/` avec les routes
  `POST /uploads/presign`, `POST /uploads/complete`, `GET /uploads/url`,
  `POST /uploads`

**Principe** : on ne stocke en base que la **clé** de l'objet
(ex. `products/<uuid>-cafe.jpg`), jamais l'URL ni les bytes. L'URL publique
est générée à la lecture via `getFileUrl(key)`.

---

## Étape 1 — Définir la table `media`

Créer `apps/api/src/modules/cores/database/schema/media.ts` :

```ts
import { sql } from 'drizzle-orm';
import { check, index, integer, pgTable, text } from 'drizzle-orm/pg-core';
import { categories, products } from './catalog.js';
import { timestamps } from './_shared.js';

// Une image appartient soit à un produit, soit à une catégorie (jamais les deux).
export const media = pgTable(
  'media',
  {
    id: text('id').primaryKey(),
    key: text('key').notNull().unique(), // clé S3, ex. "products/uuid-cafe.jpg"
    alt: text('alt'), // texte alternatif pour l'accessibilité / SEO
    mimeType: text('mime_type'), // ex. "image/jpeg"
    sizeBytes: integer('size_bytes'),
    sortOrder: integer('sort_order').notNull().default(0), // ordre dans une galerie
    productId: text('product_id').references(() => products.id, {
      onDelete: 'cascade',
    }),
    categoryId: text('category_id').references(() => categories.id, {
      onDelete: 'cascade',
    }),
    createdAt: timestamps.createdAt,
    updatedAt: timestamps.updatedAt,
  },
  (table) => [
    // exactement un propriétaire : produit XOR catégorie
    check(
      'media_owner_check',
      sql`(${table.productId} IS NULL) <> (${table.categoryId} IS NULL)`,
    ),
    index('media_product_id_idx').on(table.productId),
    index('media_category_id_idx').on(table.categoryId),
  ],
);

export type Media = typeof media.$inferSelect;
export type NewMedia = typeof media.$inferInsert;
```

> **Note** : le helper `timestamps` de `_shared.ts` fournit `created_at` /
> `updated_at` avec `$onUpdate` automatique.
>
> **Alternative sans contrainte** : si tu préfères éviter le `check`, tu peux
> ne garder qu'une colonne `ownerType` (`'product' | 'category'`) + `ownerId`,
> mais tu perds l'intégrité référentielle. Les deux FK nullables ci-dessus sont
> recommandées.

## Étape 2 — Exporter et déclarer les relations

Dans `apps/api/src/modules/cores/database/schema/index.ts`, ajouter :

```ts
export * from './media.js';
```

Dans `apps/api/src/modules/cores/database/schema/relations.ts`, ajouter
l'import et les relations :

```ts
import { categories, productVariants, products } from './catalog.js';
import { media } from './media.js';
import { orderItems, orders } from './orders.js';
import { users } from './users.js';

// ... relations existantes ...

export const mediaRelations = relations(media, ({ one }) => ({
  product: one(products, {
    fields: [media.productId],
    references: [products.id],
  }),
  category: one(categories, {
    fields: [media.categoryId],
    references: [categories.id],
  }),
}));

// Optionnel : ajouter `images: many(media)` dans productsRelations
// et categoriesRelations pour requêtes nested.
```

## Étape 3 — Générer et appliquer la migration

```bash
cd apps/api
pnpm db:generate   # drizzle-kit → crée apps/api/drizzle/00XX_*.sql
pnpm db:migrate    # applique sur Neon
```

Vérifier la migration générée avant de l'appliquer (notamment le `CHECK`).

## Étape 4 — Service : associer une image à un produit / une catégorie

Créer `apps/api/src/modules/cores/database/media.service.ts` (ou dans le
module `products`/`categories` selon ta structure) :

```ts
import { and, eq, isNull } from 'drizzle-orm';
import { db } from './database.js'; // adapte au chemin réel du client db
import { media } from './schema/index.js';

export async function attachMedia(params: {
  key: string;
  productId?: string;
  categoryId?: string;
  alt?: string;
  mimeType?: string;
  sizeBytes?: number;
  sortOrder?: number;
}) {
  const [row] = await db
    .insert(media)
    .values({
      id: crypto.randomUUID(), // ou ton générateur d'id existant
      key: params.key,
      alt: params.alt ?? null,
      mimeType: params.mimeType ?? null,
      sizeBytes: params.sizeBytes ?? null,
      sortOrder: params.sortOrder ?? 0,
      productId: params.productId ?? null,
      categoryId: params.categoryId ?? null,
    })
    .returning();
  return row;
}

export async function listMediaForProduct(productId: string) {
  return db
    .select()
    .from(media)
    .where(eq(media.productId, productId))
    .orderBy(media.sortOrder, media.createdAt);
}

export async function listMediaForCategory(categoryId: string) {
  return db
    .select()
    .from(media)
    .where(eq(media.categoryId, categoryId))
    .orderBy(media.sortOrder, media.createdAt);
}

export async function detachMedia(mediaId: string) {
  // Optionnel : supprimer aussi l'objet dans le storage
  // await fastify.files.delete(row.key)
  const [row] = await db.delete(media).where(eq(media.id, mediaId)).returning();
  return row;
}
```

## Étape 5 — Endpoint (exemple dans le module `products`)

Après l'upload côté client (flow `presign` → `PUT` → `complete` du guide), le
client envoie la `key` à l'API :

```ts
// routes (extrait)
fastify.post(
  '/products/:id/media',
  {
    schema: {
      tags: ['Products'],
      params: {
        type: 'object',
        required: ['id'],
        properties: { id: { type: 'string' } },
      },
      body: {
        type: 'object',
        required: ['key'],
        properties: {
          key: { type: 'string' },
          alt: { type: 'string' },
        },
      },
    },
  },
  async (request) => {
    const { id } = request.params as { id: string };
    const { key, alt } = request.body as { key: string; alt?: string };
    // vérifie que l'objet existe avant de l'enregistrer
    const exists = await request.server.files.exists(key);
    if (!exists) {
      throw Object.assign(new Error('Upload not found'), { statusCode: 400 });
    }
    return attachMedia({ key, productId: id, alt });
  },
);
```

Même pattern pour `POST /categories/:id/media`.

## Étape 6 — Lecture : servir les URLs

Le bucket est **`public_read`** : à la lecture, `getFileUrl` retourne
l'URL publique permanente de chaque image :

```ts
import { getFileUrl } from '../uploads/services/uploads.service.js';

// Dans ton service/controller produit :
const rows = await listMediaForProduct(productId);
const images = await Promise.all(
  rows.map(async (m) => ({
    id: m.id,
    alt: m.alt,
    url: await getFileUrl(fastify, m.key),
    sortOrder: m.sortOrder,
  })),
);
```

Le front reçoit des URLs publiques permanentes directement affichables dans `<img>`.

## Étape 7 — Flow complet côté client (rappel)

```
1. POST /uploads/presign { filename, contentType, folder: "products" }
   → { key, upload }
2. Upload direct : PUT vers upload.url (ou POST form si presignedPost)
3. POST /uploads/complete { key } → vérifie files.exists(key)
4. POST /products/:id/media { key, alt } → insert en table `media`
```

Code front détaillé : section « Étape 6 » de
[GUIDE-UPLOAD-STORAGE.md](./GUIDE-UPLOAD-STORAGE.md).

## Étape 8 — Tests rapides

```bash
# 1. Vérifier que la table existe
cd apps/api && pnpm db:migrate

# 2. Insérer une ligne de test (adapter le client db à ton setup)
# ou via l'endpoint POST /products/:id/media après un upload réel

# 3. Vérifier le storage
node --env-file=.env -e "
import('files-sdk').then(async ({Files}) => {
  const {neon} = await import('files-sdk/neon');
  const f = new Files({adapter: neon({bucket: 'uploads'})});
  console.log(await f.list());
});"
```

## Bonnes pratiques

- **Ne jamais stocker d'URL en base** — stocker `key` pour garder le contrôle
  sur l'endpoint et les redirections futures.
- **Clés immuables** : pour remplacer une image, uploader avec une nouvelle clé
  puis mettre à jour/supprimer la ligne `media` (et `files.delete` l'ancienne).
- **`onDelete: 'cascade'`** : supprimer un produit/catégorie supprime ses lignes
  `media` — penser à supprimer les objets storage orphelins dans le service.
- **`sortOrder`** : permet les galeries multiples par produit (plusieurs images).
- **Content-Type** : le fixer à l'upload (déjà géré par `uploads.service.ts`).

## Fichiers touchés

| Fichier | Action |
|---|---|
| `apps/api/src/modules/cores/database/schema/media.ts` | créer |
| `apps/api/src/modules/cores/database/schema/index.ts` | export |
| `apps/api/src/modules/cores/database/schema/relations.ts` | relations |
| `apps/api/drizzle/` | migration générée |
| service/controller produit & catégorie | endpoints d'association |
