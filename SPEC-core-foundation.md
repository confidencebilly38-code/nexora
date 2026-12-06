# Spec: Core Foundation

## Module ID
`core-foundation`

## Objective
Establish the complete project foundation: Next.js + TypeScript + Tailwind application structure, design system, database schema, authentication, role-based access control, admin shell, and shared infrastructure. All other modules depend on this.

**Success looks like:** A running Next.js application with:
- Responsive design system (tokens, components, layouts)
- PostgreSQL database with all core tables migrated
- Working authentication (registration, login, sessions, password reset)
- Role-based access (user, admin, moderator, content_editor)
- Protected `/admin` route with sidebar navigation
- Shared API utilities, error handling, validation
- PWA configuration
- CI/CD pipeline configured

## Tech Stack

| Layer | Technology | Version |
|-------|------------|---------|
| Framework | Next.js | 14+ (App Router) |
| Language | TypeScript | 5+ |
| Styling | Tailwind CSS | 3.4+ |
| Database | PostgreSQL | 16+ |
| ORM | Prisma | 5+ |
| Auth | NextAuth.js (Auth.js) | 5+ |
| Validation | Zod | 3+ |
| UI Components | Radix UI + custom | Latest |
| Icons | Lucide React | Latest |
| Forms | React Hook Form + Zod resolver | Latest |
| State | Zustand (client) + Server Components | Latest |
| Testing | Vitest + Playwright | Latest |
| Linting | ESLint + Prettier | Latest |
| Hosting | Vercel | — |
| Database Hosting | Supabase / Neon / Railway | — |

## Commands

```bash
# Development
npm run dev                    # Start dev server (port 3000)
npm run dev:https             # Start with HTTPS for PWA testing

# Database
npm run db:generate           # Generate Prisma client
npm run db:push               # Push schema to database (dev)
npm run db:migrate            # Run migrations (prod)
npm run db:studio             # Open Prisma Studio
npm run db:seed               # Seed development data

# Code Quality
npm run lint                  # ESLint
npm run lint:fix              # ESLint --fix
npm run format                # Prettier --write
npm run typecheck             # tsc --noEmit

# Testing
npm run test                  # Vitest unit/integration
npm run test:ui               # Vitest UI
npm run test:e2e              # Playwright E2E
npm run test:coverage         # Coverage report

# Build & Deploy
npm run build                 # Next.js production build
npm run start                 # Start production server
npm run analyze               # Bundle analyzer
```

## Project Structure

```
src/
├── app/                          # Next.js App Router
│   ├── (auth)/                   # Auth route group
│   │   ├── login/
│   │   ├── register/
│   │   ├── forgot-password/
│   │   └── reset-password/
│   ├── (main)/                   # Main public route group
│   │   ├── layout.tsx            # Main layout with providers
│   │   ├── page.tsx              # Homepage
│   │   └── globals.css           # Global styles + Tailwind
│   ├── admin/                    # Admin route group (protected)
│   │   ├── layout.tsx            # Admin layout with sidebar
│   │   ├── page.tsx              # Admin dashboard
│   │   └── modules/              # Admin module pages (dynamic)
│   ├── api/                      # API routes
│   │   ├── auth/[...nextauth]/   # NextAuth endpoint
│   │   ├── modules/              # Module-specific API routes
│   │   └── health/               # Health check
│   ├── layout.tsx                # Root layout
│   ├── providers.tsx             # Client providers wrapper
│   └── not-found.tsx             # 404 page
│
├── components/                   # Shared components
│   ├── ui/                       # Design system primitives
│   │   ├── button.tsx
│   │   ├── input.tsx
│   │   ├── card.tsx
│   │   ├── badge.tsx
│   │   ├── avatar.tsx
│   │   ├── dropdown-menu.tsx
│   │   ├── tooltip.tsx
│   │   ├── toast.tsx
│   │   ├── modal.tsx
│   │   ├── tabs.tsx
│   │   ├── pagination.tsx
│   │   ├── table.tsx
│   │   ├── form/                 # Form components
│   │   └── index.ts              # Barrel export
│   ├── layout/                   # Layout components
│   │   ├── header.tsx
│   │   ├── footer.tsx
│   │   ├── sidebar.tsx
│   │   ├── mobile-nav.tsx
│   │   └── admin-sidebar.tsx
│   ├── forms/                    # Reusable form components
│   │   ├── form-field.tsx
│   │   ├── select-field.tsx
│   │   ├── file-upload.tsx
│   │   └── rich-text-editor.tsx
│   ├── data-display/             # Data display components
│   │   ├── data-table.tsx
│   │   ├── stat-card.tsx
│   │   ├── empty-state.tsx
│   │   └── loading-skeleton.tsx
│   └── providers/                # Context providers
│       ├── theme-provider.tsx
│       ├── query-provider.tsx
│       └── toast-provider.tsx
│
├── lib/                          # Core utilities
│   ├── auth/                     # Auth configuration
│   │   ├── config.ts             # NextAuth config
│   │   ├── roles.ts              # Role definitions & permissions
│   │   ├── middleware.ts         # Route protection middleware
│   │   └── server.ts             # Server-side auth helpers
│   ├── db/                       # Database
│   │   ├── prisma.ts             # Prisma client singleton
│   │   ├── migrations/           # Migration utilities
│   │   └── seed.ts               # Seed script
│   ├── utils/                    # General utilities
│   │   ├── cn.ts                 # clsx + tailwind-merge
│   │   ├── format.ts             # Date, number, file formatting
│   │   ├── validation.ts         # Zod schemas & helpers
│   │   ├── slug.ts               # Slug generation
│   │   └── constants.ts          # App constants
│   ├── api/                      # API utilities
│   │   ├── response.ts           # Standard API responses
│   │   ├── errors.ts             # Error classes & handling
│   │   ├── pagination.ts         # Pagination helpers
│   │   └── rate-limit.ts         # Rate limiting
│   └── config/                   # Configuration
│       ├── site.ts               # Site metadata
│       ├── navigation.ts         # Navigation configs
│       └── features.ts           # Feature flags
│
├── hooks/                        # Shared React hooks
│   ├── use-auth.ts
│   ├── use-media-query.ts
│   ├── use-local-storage.ts
│   ├── use-debounce.ts
│   └── use-toast.ts
│
├── stores/                       # Zustand stores
│   ├── ui-store.ts               # UI state (sidebar, modals)
│   └── user-preferences.ts       # User preferences
│
├── types/                        # Shared TypeScript types
│   ├── auth.ts
│   ├── database.ts
│   ├── api.ts
│   └── global.d.ts
│
├── styles/                       # Additional styles
│   └── globals.css               # Already in app/
│
└── middleware.ts                 # Next.js middleware (auth, i18n, etc.)

prisma/
├── schema.prisma                 # Database schema
├── migrations/                   # Migration files
└── seed.ts                       # Seed script entry

public/
├── manifest.json                 # PWA manifest
├── sw.js                         # Service worker (Workbox)
├── icons/                        # PWA icons
└── images/                       # Static images

tests/
├── unit/                         # Unit tests
├── integration/                  # Integration tests
├── e2e/                          # Playwright E2E tests
│   ├── auth.spec.ts
│   ├── admin.spec.ts
│   └── homepage.spec.ts
└── fixtures/                     # Test fixtures

docs/
├── architecture.md
├── database.md
├── authentication.md
├── deployment.md
└── contributing.md

# Config files (root)
├── package.json
├── tsconfig.json
├── next.config.js
├── tailwind.config.ts
├── postcss.config.js
├── eslint.config.js
├── prettier.config.js
├── vitest.config.ts
├── playwright.config.ts
├── .env.example
├── .env.local (gitignored)
├── .gitignore
└── README.md
```

## Code Style

### TypeScript Conventions
```typescript
// Types: PascalCase, interfaces for object shapes
interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  avatarUrl?: string;
  role: UserRole;
  createdAt: Date;
}

// Enums: PascalCase, singular
enum UserRole {
  USER = 'user',
  ADMIN = 'admin',
  MODERATOR = 'moderator',
  CONTENT_EDITOR = 'content_editor',
}

// Functions: camelCase, explicit return types for public APIs
async function getUserById(id: string): Promise<UserProfile | null> {
  // ...
}

// Components: PascalCase, named exports
export function Button({ children, variant = 'primary', ...props }: ButtonProps) {
  return <button className={cn(buttonStyles[variant])} {...props}>{children}</button>;
}

// Constants: UPPER_SNAKE_CASE
const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100MB
const SUPPORTED_LOCALES = ['en', 'es', 'fr'] as const;
```

### Tailwind Patterns
```tsx
// Use cn() for conditional classes
<div className={cn(
  'base-styles',
  isActive && 'active-styles',
  variant === 'primary' ? 'primary-styles' : 'secondary-styles'
)} />

// Component variants with CVA (class-variance-authority)
import { cva, type VariantProps } from 'class-variance-authority';

const buttonVariants = cva(
  'inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:bg-primary/90',
        destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
        outline: 'border border-input bg-background hover:bg-accent',
        ghost: 'hover:bg-accent hover:text-accent-foreground',
        link: 'text-primary underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-10 px-4 py-2',
        sm: 'h-9 rounded-md px-3',
        lg: 'h-11 rounded-md px-8',
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  }
);
```

### File Naming
- Components: `kebab-case.tsx` (e.g., `data-table.tsx`)
- Hooks: `use-kebab-case.ts` (e.g., `use-auth.ts`)
- Utilities: `kebab-case.ts` (e.g., `format-date.ts`)
- Types: `kebab-case.ts` (e.g., `auth-types.ts`)
- Tests: `*.spec.ts` or `*.test.ts`

### Import Order
```typescript
// 1. External packages
import { NextResponse } from 'next/server';
import { z } from 'zod';

// 2. Internal aliases (@/*)
import { prisma } from '@/lib/db/prisma';
import { cn } from '@/lib/utils/cn';

// 3. Relative imports
import { Button } from './button';
import { useAuth } from '@/hooks/use-auth';
```

## Testing Strategy

| Level | Framework | Location | Coverage Target |
|-------|-----------|----------|-----------------|
| Unit | Vitest | `tests/unit/` | 80% for lib/utils |
| Integration | Vitest | `tests/integration/` | Key API routes, auth flows |
| E2E | Playwright | `tests/e2e/` | Critical user journeys |

**Test Patterns:**
```typescript
// Unit: Pure functions
describe('formatDate', () => {
  it('formats ISO string to locale date', () => {
    expect(formatDate('2024-01-15T10:30:00Z', 'en-US')).toBe('Jan 15, 2024');
  });
});

// Integration: API route with test DB
describe('POST /api/auth/register', () => {
  it('creates user and returns session', async () => {
    const res = await testClient.post('/api/auth/register', { email: 'test@test.com', password: 'password123' });
    expect(res.status).toBe(201);
    expect(res.body.user.email).toBe('test@test.com');
  });
});

// E2E: Critical flow
test('user can register and access dashboard', async ({ page }) => {
  await page.goto('/register');
  await page.fill('[name="email"]', 'test@test.com');
  await page.fill('[name="password"]', 'password123');
  await page.click('button[type="submit"]');
  await expect(page).toHaveURL('/dashboard');
});
```

## Boundaries

### Always Do
- Run `npm run lint` and `npm run typecheck` before committing
- Write tests for new utilities and API routes
- Use Zod schemas for all external input validation
- Keep secrets in environment variables (never in code)
- Use Prisma migrations for schema changes
- Follow semantic versioning for package updates
- Document new environment variables in `.env.example`

### Ask First
- Database schema changes (new tables, columns, indexes)
- Adding new npm dependencies (especially UI libraries)
- Changing authentication providers or configuration
- Modifying CI/CD pipeline configuration
- Changing the design system token structure
- Adding new middleware or route groups

### Never Do
- Commit `.env.local` or any secrets
- Edit `prisma/migrations/` files directly
- Remove or disable failing tests without fixing them
- Use `any` type without explicit justification comment
- Bypass authentication/authorization in API routes
- Store large files in the Vercel deployment filesystem
- Hardcode URLs (use config/site.ts)
- Modify `package-lock.json` manually

## Database Schema (Core Tables)

```prisma
// prisma/schema.prisma (core-foundation portion)

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ===== USERS & AUTH =====
model User {
  id              String    @id @default(cuid())
  email           String    @unique
  emailVerified   DateTime?
  passwordHash    String?   // Null for OAuth-only accounts
  displayName     String
  avatarUrl       String?
  role            UserRole  @default(USER)
  isActive        Boolean   @default(true)
  lastLoginAt     DateTime?
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt

  accounts        Account[]
  sessions        Session[]
  preferences     UserPreferences?
  savedItems      SavedItem[]
  collections     Collection[]
  watchHistory    WatchHistory[]
  downloadHistory DownloadHistory[]
  searchHistory   SearchHistory[]
  notifications   Notification[]
  comments        Comment[]
  reviews         Review[]
  submissions     Submission[]
  activities      Activity[]

  @@index([email])
  @@index([role])
  @@index([isActive])
}

model Account {
  id                String  @id @default(cuid())
  userId            String
  type              String  // oauth, email, credentials
  provider          String
  providerAccountId String
  refresh_token     String? @db.Text
  access_token      String? @db.Text
  expires_at        Int?
  token_type        String?
  scope             String?
  id_token          String? @db.Text
  session_state     String?

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([provider, providerAccountId])
  @@index([userId])
}

model Session {
  id           String   @id @default(cuid())
  sessionToken String   @unique
  userId       String
  expires      DateTime
  user         User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
}

model VerificationToken {
  identifier String
  token      String   @unique
  expires    DateTime

  @@unique([identifier, token])
}

// ===== ROLES & PERMISSIONS =====
enum UserRole {
  USER
  ADMIN
  MODERATOR
  CONTENT_EDITOR
}

// Permission system (stored in config, not DB - see lib/auth/roles.ts)

// ===== USER PREFERENCES =====
model UserPreferences {
  id                    String   @id @default(cuid())
  userId                String   @unique
  user                  User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  theme                 Theme    @default(SYSTEM)
  language              String   @default("en")
  emailNotifications    Boolean  @default(true)
  pushNotifications     Boolean  @default(false)
  dataSaverMode         Boolean  @default(false)
  reducedMotion         Boolean  @default(false)
  adultContentVisible   Boolean  @default(false)
  createdAt             DateTime @default(now())
  updatedAt             DateTime @updatedAt

  @@index([userId])
}

enum Theme {
  LIGHT
  DARK
  SYSTEM
}

// ===== ADMIN ACTIVITY LOGS =====
model AdminActivityLog {
  id          String   @id @default(cuid())
  adminId     String
  admin       User     @relation(fields: [adminId], references: [id], onDelete: Cascade)
  action      String   // create, update, delete, publish, etc.
  module      String   // drama, apps, tools, etc.
  resourceId  String?
  resourceType String?
  metadata    Json?
  ipAddress   String?
  userAgent   String?
  createdAt   DateTime @default(now())

  @@index([adminId])
  @@index([module])
  @@index([createdAt])
}

// ===== SYSTEM SETTINGS =====
model SystemSetting {
  id          String   @id @default(cuid())
  key         String   @unique
  value       Json
  description String?
  isPublic    Boolean  @default(false) // Can be read by frontend
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

// ===== AUDIT / SOFT DELETE =====
model DeletedRecord {
  id            String   @id @default(cuid())
  tableName     String
  recordId      String
  deletedById   String?
  deletedAt     DateTime @default(now())
  data          Json     // Full record snapshot for recovery

  @@index([tableName, recordId])
  @@index([deletedAt])
}
```

## API Endpoints (Core)

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| POST | `/api/auth/register` | Register new user | Public |
| POST | `/api/auth/login` | Email/password login | Public |
| POST | `/api/auth/forgot-password` | Request password reset | Public |
| POST | `/api/auth/reset-password` | Reset password with token | Public |
| GET | `/api/auth/me` | Get current user session | User |
| PATCH | `/api/auth/me` | Update profile | User |
| DELETE | `/api/auth/me` | Delete account | User |
| GET | `/api/auth/preferences` | Get user preferences | User |
| PATCH | `/api/auth/preferences` | Update preferences | User |

## Success Criteria

- [ ] `npm run dev` starts without errors on port 3000
- [ ] `npm run build` completes successfully
- [ ] `npm run typecheck` passes with zero errors
- [ ] `npm run lint` passes with zero errors
- [ ] `npm run test` passes (unit + integration)
- [ ] `npm run test:e2e` passes (auth flows, admin access)
- [ ] Database migrations run cleanly on fresh PostgreSQL
- [ ] User can register, verify email, login, access profile
- [ ] Admin user can access `/admin` with sidebar navigation
- [ ] Non-admin users are redirected from `/admin`
- [ ] PWA manifest loads, service worker registers
- [ ] Design system components render in Storybook (if configured)
- [ ] All environment variables documented in `.env.example`

## Open Questions

1. **OAuth providers** — Which providers to support initially? (Google, GitHub, Discord, Apple?)
2. **Email service** — Resend, SendGrid, Nodemailer + SMTP? Needed for verification/reset emails.
3. **Rate limiting** — Redis-based (Upstash) or in-memory? Affects `lib/api/rate-limit.ts`.
4. **Analytics** — Vercel Analytics, PostHog, Plausible, or custom?
5. **Error tracking** — Sentry, LogRocket, or custom logging?
6. **Internationalization** — `next-intl` or custom? Current schema supports `language` preference.
7. **Design system scope** — Full Radix-based component library or minimal starter set?

---

**Module Status:** Ready for implementation. Dependencies: None (foundation).
**Next Module:** `SPEC-drama-streaming.md` (can start in parallel with other Phase 2 modules after foundation complete).