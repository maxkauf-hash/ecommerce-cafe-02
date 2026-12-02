# Modules — Feature-Driven Architecture

All application code lives here. `app/` contains routes only and delegates
to modules.

## Structure

```
modules/
├── cores/                  # Globally shared code (used by 2+ features)
│   ├── components/         # Shared UI (Button, Modal, Card)
│   ├── database/           # Prisma client singleton
│   ├── hooks/              # Shared hooks
│   ├── stores/             # Global stores
│   ├── lib/factories/      # DI factories
│   ├── middleware/         # Auth / rate-limit middleware
│   └── i18n/               # Global translations
│
└── <feature>/              # Self-contained feature module
    ├── api/                # Route handlers (route.ts)
    ├── components/         # Feature UI components
    └── src/
        ├── interfaces/     # Types ONLY
        ├── services/       # Business logic
        ├── queries/        # Database queries
        ├── hooks/          # Feature hooks
        ├── stores/         # Feature stores
        ├── validators/     # Validation schemas
        ├── actions/        # Server Actions
        ├── constants/      # Feature constants
        └── i18n/           # Feature translations
```

## Features

`auth`, `users`, `products`, `categories`, `cart`, `checkout`, `orders`

## Import rules

| From | To | Allowed |
|------|----|---------|
| `app/` | `modules/*` | Yes |
| `modules/<feature>/` | `modules/cores/` | Yes |
| `modules/<feature>/components/` | `modules/<feature>/src/` | Yes |
| `modules/<feature>/` | `modules/<other-feature>/` | No |
| `modules/cores/` | `modules/<feature>/` | No |

Use the `@/modules/...` alias (maps to `./modules/...` via `tsconfig.json`).
