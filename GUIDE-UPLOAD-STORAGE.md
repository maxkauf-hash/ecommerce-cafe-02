# Guide — Système d'upload avec Neon Object Storage

Ce guide explique, étape par étape, comment ajouter un système d'upload de fichiers
dans ce monorepo (Next.js `apps/web` + API Fastify `apps/api` + Drizzle/Postgres
sur Neon), en utilisant **Neon Object Storage** (S3-compatible) et le **Files SDK**.

Le bucket `uploads` (accès `public_read`) est déjà déclaré dans `neon.ts` et provisionné
sur la branche `production`. Les credentials S3 sont dans `.env.local` à la racine
et dans `apps/api/.env`.

---

## Vue d'ensemble de l'architecture

```
Navigateur (apps/web)
   │  1. POST /uploads/presign  { filename, contentType }
   ▼
API Fastify (apps/api)
   │  2. files.signedUploadUrl(key) → URL présignée
   ▼
Navigateur
   │  3. PUT direct du fichier vers Neon Storage (S3)
   ▼
Navigateur
   │  4. POST /uploads/complete { key } → l'API insère la clé en base
   ▼
Postgres (Neon)  →  colonne `imageKey` / table `media`
   │
   ▼  (à la lecture)
API → files.url(key) → URL publique GET → navigateur
```

**Principe clé** : on stocke en base la **clé** de l'objet (ex. `products/abc.jpg`),
jamais les bytes. La base et le storage sont sur la même branche Neon : ils
branchent ensemble (preview branches incluses).

Deux stratégies d'upload :

| Stratégie | Principe | Quand l'utiliser |
|---|---|---|
| **URL présignée** (recommandé) | Le navigateur upload directement vers S3 | Images, fichiers lourds — le fichier ne transite pas par l'API |
| **Upload via l'API** | `multipart/form-data` → l'API pousse vers S3 | Petits fichiers, besoin de valider le contenu côté serveur |

Ce guide couvre les deux, en commençant par la plus simple.

---

## Étape 1 — Variables d'environnement

Les variables AWS-standard sont déjà tirées par `neon deploy` / `neon env pull`
dans `.env.local` (racine). L'API Fastify lit `apps/api/.env` (via `dotenv` dans
`@fastify/env`), donc assure-toi qu'elles y sont :

```env
# apps/api/.env
AWS_ENDPOINT_URL_S3=https://br-xxxx.storage.eu-central-1.aws.neon.tech
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
AWS_REGION=eu-central-1
S3_BUCKET=uploads
```

`env.config.ts` déclare déjà ces variables (`AWS_*` optionnelles + `S3_BUCKET`).
Si `S3_BUCKET` est absent, on utilisera `uploads` par défaut.

> ⚠️ Ces credentials sont **scopés à la branche** et valides pour elle et ses
> descendants. Ne les commit jamais (`.env*` est déjà gitignoré).

## Étape 2 — Installer les dépendances

Dans `apps/api` :

```bash
pnpm --filter @monorepo/api add files-sdk @aws-sdk/client-s3 @aws-sdk/s3-presigned-post @aws-sdk/s3-request-presigner
```

`files-sdk` = API unifiée (`upload`, `download`, `url`, `list`, `exists`,
`signedUploadUrl`, `delete`, `copy`). L'adaptateur `files-sdk/neon` configure le
client S3 tout seul à partir des `AWS_*` env vars — rien à configurer.

Alternative : utiliser `@aws-sdk/client-s3` directement avec
`new S3Client({ forcePathStyle: true })` (obligatoire chez Neon). Le Files SDK
est recommandé : plus simple et portable.

## Étape 3 — Créer le module `storage` (core)

Créer `apps/api/src/modules/cores/storage/storage.plugin.ts` :

```ts
import fp from "fastify-plugin";
import { Files } from "files-sdk";
import { neon } from "files-sdk/neon";

const storagePlugin = fp(async (fastify) => {
  const bucket = fastify.config.S3_BUCKET ?? "uploads";
  const endpoint =
    fastify.config.AWS_ENDPOINT_URL_S3 ?? process.env.AWS_ENDPOINT_URL_S3;
  const publicBaseUrl = endpoint
    ? `${endpoint.replace(/\/+$/, "")}/${bucket}`
    : undefined;

  const files = new Files({
    adapter: neon({
      bucket,
      ...(publicBaseUrl ? { publicBaseUrl } : {}),
    }),
  });
  fastify.decorate("files", files);
});

export default storagePlugin;
```

Étendre le type Fastify dans `apps/api/src/types/fastify.ts` :

```ts
import type { Files } from "files-sdk";

declare module "fastify" {
  interface FastifyInstance {
    files: Files;
  }
}
```

Enregistrer le plugin dans `apps/api/src/app.ts`, **après** `configPlugin`
(qui charge les env vars) :

```ts
import storagePlugin from "./modules/cores/storage/storage.plugin.js";
// ...
await app.register(configPlugin);
await app.register(databasePlugin);
await app.register(storagePlugin); // ← ajouter ici
```

## Étape 4 — Routes d'upload

Créer `apps/api/src/modules/uploads/` en suivant la structure existante
(voir `modules/catalog/` : `*.plugin.ts`, `routes/*.routes.ts`,
`controllers/*.controller.ts`, `services/*.service.ts`).

### 4a. Stratégie A — URLs présignées (recommandée)

`routes/uploads.routes.ts` :

```ts
import type { FastifyInstance } from "fastify";

export async function uploadsRoutes(fastify: FastifyInstance) {
  // Étape 1 : le client demande une URL d'upload
  fastify.post(
    "/uploads/presign",
    {
      schema: {
        tags: ["Uploads"],
        body: {
          type: "object",
          required: ["filename", "contentType"],
          properties: {
            filename: { type: "string", maxLength: 255 },
            contentType: { type: "string" }, // ex. "image/jpeg"
          },
        },
        response: {
          200: {
            type: "object",
            properties: {
              key: { type: "string" },
              uploadUrl: { type: "string" },
            },
          },
        },
      },
    },
    async (request) => {
      const { filename, contentType } = request.body as {
        filename: string;
        contentType: string;
      };
      // clé structurée : <dossier>/<uuid>-<nom-sécurisé>
      const key = `products/${crypto.randomUUID()}-${filename.replace(/[^\w.-]/g, "_")}`;
      const uploadUrl = await fastify.files.signedUploadUrl(key, {
        contentType,
        expiresIn: 300, // 5 min
      });
      return { key, uploadUrl };
    },
  );

  // Étape 2 (optionnelle) : le client confirme → l'API peut vérifier
  // files.exists(key) puis enregistrer la clé en base.

  // Lecture : URL publique pour afficher le fichier
  fastify.get(
    "/uploads/url",
    {
      schema: {
        tags: ["Uploads"],
        querystring: {
          type: "object",
          required: ["key"],
          properties: { key: { type: "string" } },
        },
      },
    },
    async (request) => {
      const { key } = request.query as { key: string };
      const url = await fastify.files.url(key);
      return { url };
    },
  );
}
```

### 4b. Stratégie B — Upload via l'API (multipart)

Nécessite `@fastify/multipart` :

```bash
pnpm --filter @monorepo/api add @fastify/multipart
```

```ts
await app.register(multipart, { limits: { fileSize: 5 * 1024 * 1024 } }); // 5 Mo

fastify.post("/uploads", async (request, reply) => {
  const data = await request.file(); // premier fichier
  if (!data) return reply.code(400).send({ error: "No file" });

  const key = `products/${crypto.randomUUID()}-${data.filename}`;
  const buffer = await data.toBuffer();
  await fastify.files.upload(key, buffer, {
    contentType: data.mimetype,
  });
  return { key };
});
```

## Étape 5 — Enregistrer la clé en base (Drizzle)

Convention : **colonne `imageKey`** (ou table `media` dédiée si plusieurs images
par produit). Exemple dans `apps/api/src/modules/cores/database/schema/catalog.ts`
(le schéma produits a déjà un champ `imageUrl` — on peut le remplacer ou ajouter
`imageKey` à côté pendant la migration) :

```ts
// schema/catalog.ts (extrait)
imageKey: text("image_key"), // clé S3, ex. "products/uuid-cafe.jpg"
```

Puis :

```bash
cd apps/api
pnpm db:generate   # drizzle-kit generate → nouvelle migration SQL
pnpm db:migrate    # applique sur Neon
```

À la lecture (catalog.service), on peut soit :
- retourner `imageKey` brut et laisser le front demander l'URL publique,
- ou générer l'URL publique côté service :
  `imageUrl: await files.url(product.imageKey)`.

## Étape 6 — Côté frontend (`apps/web`)

```ts
// 1. Demander une URL présignée
const { key, uploadUrl } = await fetch(`${API_URL}/uploads/presign`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ filename: file.name, contentType: file.type }),
}).then((r) => r.json());

// 2. Upload direct vers Neon Storage
await fetch(uploadUrl, {
  method: "PUT",
  headers: { "Content-Type": file.type },
  body: file,
});

// 3. Envoyer la clé à l'API pour l'associer au produit
await fetch(`${API_URL}/products/${productId}`, {
  method: "PATCH",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ imageKey: key }),
});
```

## Étape 7 — Tester

```bash
# terminal 1 : l'API
cd apps/api && pnpm dev

# terminal 2 : test rapide du storage (Files SDK)
node --env-file=.env -e "
import('files-sdk').then(async ({Files}) => {
  const {neon} = await import('files-sdk/neon');
  const f = new Files({adapter: neon({bucket: 'uploads'})});
  await f.upload('test.txt', 'hello', {contentType: 'text/plain'});
  console.log(await f.list());
  console.log(await (await f.download('test.txt')).text());
});"

# ou via le CLI Neon (one-off)
neon bucket object put --bucket uploads --file ./image.jpg --key products/test.jpg
neon bucket object list --bucket uploads
```

Vérifier aussi les logs de la branche :

```bash
neon logs query --branch production --source storage --since 1h
```

---

## Bonnes pratiques

- **Clés immuables** : ne jamais écraser une clé servie publiement ; générer une
  nouvelle clé (`uuid` dans le nom) et mettre à jour la référence en base.
- **Content-Type** : toujours le fixer à l'upload (`contentType`), sinon les
  objets sont servis en `application/octet-stream`.
- **Taille max** : limiter côté client ET côté API (multipart `limits.fileSize`
  ou validation avant présign).
- **Bucket `public_read`** : les lectures sont anonymes via
  `${AWS_ENDPOINT_URL_S3}/<bucket>/<key>` (`files.url(key)` sans `expiresIn`),
  pratique pour les assets publics comme les photos produits/catégories. Les
  écritures restent authentifiées : ne jamais exposer `AWS_*` au frontend et
  prévoir un CDN devant si besoin.
- **Branches** : chaque branche Neon a sa propre copie copy-on-write des
  objets — uploader/supprimer en preview ne touche jamais la prod.

## Références

- Skill Neon (parent) : `neon` — workflow branches, `neon.ts`, env pull
- Skill : `neon-object-storage` (installé dans `~/.codeium/windsurf/skills/`)
- Docs : https://neon.com/docs/storage/overview.md,
  https://neon.com/docs/storage/buckets.md,
  https://neon.com/docs/storage/s3-compatibility.md,
  https://files-sdk.dev
