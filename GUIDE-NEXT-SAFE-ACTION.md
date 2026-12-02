# Guide — Configurer `next-safe-action` dans `apps/web`

Ce guide décrit les étapes pour intégrer **next-safe-action** dans l'application Next.js du monorepo (`apps/web`, Next.js 16, React 19, pnpm, alias `@/*` → racine de `apps/web`).

> Contexte projet : l'authentification (Better Auth) est gérée par l'API Fastify (`apps/api`) et exposée sous `/api/auth`. Le champ `user.role` (`"user" | "admin"`) est renvoyé par `GET /api/auth/get-session`. Il n'y a pas encore de `zod`, `react-hook-form` ni `next-safe-action` dans `apps/web` — il faut les installer.

---

## 1. Installer les dépendances

Depuis la racine du monorepo :

```bash
pnpm --filter @monorepo/web add next-safe-action zod
```

> `zod` est déjà utilisé dans `@monorepo/shared` et `apps/api` en v4 (`^4.6.7`). `next-safe-action` supporte le Standard Schema, donc Zod v4 fonctionne tel quel — pas besoin de `zod/v3`.

### Optionnel : adapter React Hook Form

Si tu comptes utiliser `react-hook-form` pour les formulaires complexes :

```bash
pnpm --filter @monorepo/web add react-hook-form @hookform/resolvers
pnpm --filter @monorepo/web add -D @next-safe-action/adapter-react-hook-form
```

> Le package `@next-safe-action/adapter-react-hook-form` doit être en `devDependencies` ou `dependencies` selon ta préférence — il n'est importé que côté client.

---

## 2. Créer les clients safe-action (3 niveaux d'accès)

Le projet distingue **3 types d'actions** :

| Type | Qui peut exécuter | Client à utiliser |
|---|---|---|
| **Publique** | Tout le monde (même non connecté) | `actionClient` |
| **User** | Utilisateurs authentifiés avec le rôle `"user"` | `userActionClient` |
| **Admin** | Utilisateurs authentifiés avec le rôle `"admin"` | `adminActionClient` |

Créer `apps/web/lib/safe-action.ts` :

```ts
import { createSafeActionClient } from "next-safe-action";
import { cookies } from "next/headers";

type SessionUser = {
  id: string;
  email: string;
  role?: "user" | "admin" | null;
};

/** Récupère la session Better Auth depuis l'API Fastify en forwardant les cookies. */
async function getSessionUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/get-session`, {
    headers: { cookie: cookieStore.toString() },
    cache: "no-store",
  });

  if (!res.ok) return null;
  const data = await res.json();
  return data?.user ?? null;
}

// ---------------------------------------------------------------------------
// Client de base — GÈRE LES ERREURS SERVEUR pour toutes les actions
// ---------------------------------------------------------------------------
export const actionClient = createSafeActionClient({
  handleServerError(e) {
    console.error("Server error:", e);
    return "Une erreur est survenue. Veuillez réessayer.";
  },
});

// ---------------------------------------------------------------------------
// Actions USER — nécessite une session avec role === "user"
// ---------------------------------------------------------------------------
export const userActionClient = actionClient.use(async ({ next }) => {
  const user = await getSessionUser();

  if (!user || user.role !== "user") {
    throw new Error("Unauthorized");
  }

  return next({ ctx: { user } });
});

// ---------------------------------------------------------------------------
// Actions ADMIN — nécessite une session avec role === "admin"
// ---------------------------------------------------------------------------
export const adminActionClient = actionClient.use(async ({ next }) => {
  const user = await getSessionUser();

  if (!user || user.role !== "admin") {
    throw new Error("Forbidden");
  }

  return next({ ctx: { user } });
});
```

> **Note rôle admin :** si tu veux qu'un admin puisse aussi exécuter les actions `user`, remplace le check par `if (!user || !["user", "admin"].includes(user.role ?? ""))` ou base `adminActionClient` sur `userActionClient` + check admin.

### Variante : erreurs 401/403 natives Next.js (optionnel)

Au lieu de `throw new Error(...)`, tu peux utiliser `unauthorized()` / `forbidden()` depuis `next/navigation`. Ils produisent des `navigationKind` dédiés côté client (`"unauthorized"`, `"forbidden"`) au lieu d'un simple `serverError`. Cela nécessite d'activer le flag expérimental dans `apps/web/next.config.ts` :

```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    authInterrupts: true,
  },
};

export default nextConfig;
```

Puis dans le middleware :

```ts
import { unauthorized, forbidden } from "next/navigation";

// dans userActionClient :
if (!user || user.role !== "user") {
  unauthorized(); // au lieu de throw new Error("Unauthorized")
}

// dans adminActionClient :
if (!user || user.role !== "admin") {
  forbidden(); // au lieu de throw new Error("Forbidden")
}
```

> Sans `authInterrupts`, les fonctions `unauthorized()`/`forbidden()` lèvent une erreur au runtime — utilise `throw new Error(...)` si tu ne veux pas activer le flag.

---

## 3. Définition des actions

Les actions se placent dans les modules existants, par ex. `apps/web/modules/checkout/src/actions/` ou `apps/web/app/actions.ts`. **Le fichier doit commencer par `"use server"`.**

### Action publique

```ts
// apps/web/app/actions.ts
"use server";

import { z } from "zod";
import { actionClient } from "@/lib/safe-action";

export const subscribeNewsletter = actionClient
  .inputSchema(z.object({ email: z.string().email() }))
  .action(async ({ parsedInput: { email } }) => {
    // N'importe qui peut s'abonner
    return { success: true };
  });
```

### Action user

```ts
"use server";

import { z } from "zod";
import { userActionClient } from "@/lib/safe-action";

export const placeOrder = userActionClient
  .inputSchema(
    z.object({
      productId: z.string().min(1),
      quantity: z.number().int().min(1),
    })
  )
  .action(async ({ parsedInput: { productId, quantity }, ctx }) => {
    // ctx.user est disponible : ctx.user.id, ctx.user.email, ctx.user.role
    // Appel à l'API Fastify ici avec ctx.user.id
    return { orderId: "..." };
  });
```

### Action admin

```ts
"use server";

import { z } from "zod";
import { adminActionClient } from "@/lib/safe-action";

export const updateProduct = adminActionClient
  .inputSchema(
    z.object({
      productId: z.string().min(1),
      price: z.number().positive(),
    })
  )
  .action(async ({ parsedInput }) => {
    // Seul un admin peut modifier le prix
    return { success: true };
  });
```

### Chaîne d'appels disponible

```
actionClient / userActionClient / adminActionClient
  .use(middleware)              // middleware pré-validation (répétable)
  .metadata(data)              // requis si defineMetadataSchema est défini
  .inputSchema(schema)         // validation Zod / Standard Schema
  .bindArgsSchemas([...])      // schémas pour .bind()
  .useValidated(middleware)    // middleware post-validation (ex: ownership)
  .outputSchema(schema)        // valide la valeur de retour
  .action(fn)                  // crée une SafeActionFn
  .stateAction(fn)             // pour useStateAction / useActionState
```

---

## 4. Exécuter l'action depuis un composant client

### Formulaire natif avec `useStateAction` (recommandé pour `<form action={...}>`)

L'action serveur doit être définie avec `.stateAction()` :

```tsx
"use client";

import { useStateAction } from "next-safe-action/hooks";
import { placeOrder } from "@/app/actions";

export function OrderForm() {
  const { formAction, result, isPending, hasSucceeded } = useStateAction(placeOrder);

  return (
    <form action={formAction}>
      <input name="productId" required />
      <input name="quantity" type="number" min={1} required />

      {result.validationErrors?.productId && (
        <p>{result.validationErrors.productId._errors?.[0]}</p>
      )}
      {result.serverError && <p>{result.serverError}</p>}

      <button type="submit" disabled={isPending}>
        {isPending ? "En cours..." : "Commander"}
      </button>
    </form>
  );
}
```

### Avec `useAction` (déclenchement programmatique)

```tsx
"use client";

import { useAction } from "next-safe-action/hooks";
import { updateProduct } from "@/app/actions";

export function ProductAdminPanel() {
  const { execute, result, isPending } = useAction(updateProduct);

  return (
    <button
      disabled={isPending}
      onClick={() => execute({ productId: "abc", price: 9.99 })}
    >
      Mettre à jour le prix
    </button>
  );
}
```

### Avec React Hook Form (adapter officiel)

```tsx
"use client";

import { useHookFormAction } from "@next-safe-action/adapter-react-hook-form/hooks";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { subscribeNewsletter } from "@/app/actions";

const schema = z.object({
  email: z.string().email(),
});

export function NewsletterForm() {
  const { form, handleSubmitWithAction, action } = useHookFormAction(
    subscribeNewsletter,
    zodResolver(schema)
  );

  return (
    <form onSubmit={handleSubmitWithAction}>
      <input {...form.register("email")} />
      {form.formState.errors.email && (
        <p>{form.formState.errors.email.message}</p>
      )}

      <button type="submit" disabled={action.isPending}>
        {action.isPending ? "En cours..." : "S'abonner"}
      </button>
    </form>
  );
}
```

---

## 5. Bonnes pratiques / pièges à éviter

- **Toujours mettre `"use server"`** en tête des fichiers d'actions, sinon Next.js ne les expose pas comme server actions.
- **Choisir le bon client** : `actionClient` pour le public, `userActionClient` pour les utilisateurs connectés, `adminActionClient` pour les admins. Ne jamais faire de check de rôle dans le corps de l'action si un client dédié existe déjà.
- Le middleware `use()` s'exécute **avant** la validation du schéma ; `useValidated()` s'exécute **après** (utile pour les checks qui dépendent de l'input, ex: ownership d'une ressource).
- Ne jamais `return { error: "..." }` pour les erreurs métier : utiliser `returnValidationErrors(schema, {...})` (erreurs par champ) ou `throw new Error(...)` / `unauthorized()` / `forbidden()` (erreurs serveur interceptées par `handleServerError` ou gérées comme navigation).
- Les actions ne peuvent pas être appelées depuis un Server Component de façon interactive : toujours les exécuter depuis un composant `"use client"`.
- Pour les erreurs de validation par champ avec `useStateAction`, la forme est `result.validationErrors?.champ?._errors?.[0]` (format Zod).
- Si tu utilises TanStack Query (`@tanstack/react-query` est déjà présent), regarde `mutationOptions()` depuis `next-safe-action` pour brancher les actions sur `useMutation`.

---

## 6. Vérification

```bash
pnpm --filter @monorepo/web lint
pnpm --filter @monorepo/web build
```

Puis tester en dev (`pnpm --filter @monorepo/web dev`) :

1. **Publique** : appeler l'action sans être connecté → succès.
2. **User** : sans session → `serverError` "Une erreur est survenue" ; connecté avec rôle `user` → succès ; connecté avec rôle `admin` → refusé (selon le check choisi).
3. **Admin** : connecté avec rôle `user` → refusé ; connecté avec rôle `admin` → succès.
4. Soumettre des données invalides pour vérifier l'affichage des `validationErrors`.

> Pour vérifier le rôle côté session, appelle `GET /api/auth/get-session` sur l'API avec les cookies du navigateur : le champ `user.role` doit renvoyer `"user"` ou `"admin"`.

---

## Références

- Doc officielle : https://next-safe-action.dev
- Hooks : `next-safe-action/hooks` (`useAction`, `useOptimisticAction`, `useStateAction`)
- Adapter RHF : `@next-safe-action/adapter-react-hook-form/hooks`
- `unauthorized()` / `forbidden()` : `next/navigation` (nécessite `experimental.authInterrupts` dans Next 16)
- Skills locaux : `safe-action-client`, `safe-action-forms`, `safe-action-middleware`, `safe-action-validation-errors`, `safe-action-advanced`
