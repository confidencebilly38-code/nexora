# NEXORA - All-in-One Digital Entertainment Platform

> **Discover More. Do More.**
> Your gateway to entertainment, technology, AI and digital resources.

## Overview

NEXORA is a premium, full-stack digital discovery and entertainment platform that brings together streaming, applications, software, online tools, AI services, GitHub projects, games and useful websites in one unified experience.

## Features

### Content Modules
- **AI Drama** - Streaming platform with advanced mobile-friendly player
- **Android Apps** - APK/XAPK/APKM downloads with verification
- **PC Software** - Windows, macOS, Linux software discovery
- **Online Tools** - Image, video, audio, PDF, developer utilities
- **AI Directory** - AI services, models, APIs with comparisons
- **GitHub Projects** - Repository discovery and exploration
- **Games** - Android, PC, browser, cloud gaming
- **Websites** - Curated digital resources directory

### Cross-Cutting Features
- Universal search across all categories
- Personal library with collections
- Community reviews, ratings, comments
- Unified notifications
- Configurable engagement/unlock system
- VouchLinks monetisation
- Comprehensive admin dashboard

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript 5
- **Styling**: Tailwind CSS 3
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: NextAuth.js (Auth.js) v5
- **UI Components**: Radix UI + Custom
- **State**: Zustand + TanStack Query
- **Testing**: Vitest + Playwright
- **Hosting**: Vercel

## Getting Started

### Prerequisites
- Node.js 20+
- PostgreSQL 16+
- pnpm (recommended) or npm

### Installation

```bash
# Clone the repository
git clone https://github.com/confidencebilly38-code/nexora.git
cd nexora/digital-platform

# Install dependencies
pnpm install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local with your configuration

# Set up database
pnpm db:generate
pnpm db:push
pnpm db:seed

# Start development server
pnpm dev
```

Visit `http://localhost:3000` to see the application.

### Default Accounts
- **Admin**: `admin@nexora.local` / `admin123`
- **Demo**: `demo@nexora.local` / `demo123`

## Project Structure

```
digital-platform/
├── prisma/
│   ├── schema.prisma      # Database schema
│   └── seed.ts            # Database seeding
├── public/                # Static assets
├── src/
│   ├── app/               # Next.js App Router pages
│   │   ├── (auth)/        # Auth pages (login, register, etc.)
│   │   ├── admin/         # Admin dashboard
│   │   ├── api/           # API routes
│   │   └── ...            # Content module pages
│   ├── components/
│   │   ├── ui/            # Design system primitives
│   │   ├── forms/         # Form components
│   │   ├── layout/        # Layout components
│   │   ├── data-display/  # Data display components
│   │   └── providers/     # Context providers
│   ├── hooks/             # Custom React hooks
│   ├── lib/
│   │   ├── auth/          # Auth configuration
│   │   ├── db/            # Database client
│   │   ├── utils/         # Utility functions
│   │   ├── api/           # API utilities
│   │   └── config/        # Configuration
│   ├── stores/            # Zustand stores
│   └── types/             # TypeScript types
└── ...
```

## Development

### Commands

```bash
pnpm dev              # Start development server
pnpm build            # Production build
pnpm start            # Start production server
pnpm lint             # Run ESLint
pnpm lint:fix         # Fix ESLint errors
pnpm typecheck        # TypeScript check
pnpm test             # Run unit tests
pnpm test:e2e         # Run E2E tests
pnpm db:studio        # Open Prisma Studio
pnpm format           # Format with Prettier
```

### Database

```bash
pnpm db:generate      # Generate Prisma client
pnpm db:push          # Push schema to database
pnpm db:migrate       # Run migrations
pnpm db:seed          # Seed database
```

## Deployment

### Vercel (Recommended)

1. Push to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

### Docker

```bash
docker build -t nexora .
docker run -p 3000:3000 nexora
```

## Documentation

See [SPECIFICATIONS.md](./SPECIFICATIONS.md) for detailed module specifications.

## License

MIT License - see [LICENSE](LICENSE) for details.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and linting
5. Submit a pull request

## Support

- Documentation: [docs.nexora.local](https://docs.nexora.local)
- Issues: [GitHub Issues](https://github.com/confidencebilly38-code/nexora/issues)
- Discussions: [GitHub Discussions](https://github.com/confidencebilly38-code/nexora/discussions)