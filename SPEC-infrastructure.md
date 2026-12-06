# Spec: Infrastructure & Platform Services

## Module ID
`infrastructure`

## Objective
Provide shared infrastructure services: object storage, CDN, video processing pipeline, background job queue, monitoring, security hardening, backups, SEO/performance/accessibility foundations.

**Success looks like:** All content modules can store/retrieve large files, process videos, run background jobs, are monitored, secured, backed up, and meet Core Web Vitals targets.

## Dependencies
- `core-foundation` (runs in parallel with content modules)

## Tech Stack

| Service | Technology | Configuration |
|---------|------------|---------------|
| Object Storage | Cloudflare R2 / AWS S3 / Backblaze B2 | Buckets per module, lifecycle rules |
| CDN | Cloudflare / CloudFront | Edge caching, signed URLs, image optimization |
| Video Processing | FFmpeg (self-hosted workers) + HLS | Kubernetes jobs or BullMQ workers |
| Queue | BullMQ + Redis (Upstash) | Priority queues, retries, dead letter |
| Monitoring | Vercel Analytics + Sentry + custom | Error tracking, performance, uptime |
| Logging | Pino + Loki / Datadog | Structured logs, correlation IDs |
| Security | Arcjet / Cloudflare WAF | Rate limiting, bot protection, SQLi/XSS |
| Backups | PostgreSQL PITR + R2 versioning | Daily snapshots, 30-day retention |
| SEO | Next.js Metadata API + next-sitemap | Dynamic sitemaps, robots.txt |
| Performance | `@next/bundle-analyzer` + Lighthouse CI | Budgets, CI gates |

## Storage Architecture

```
Bucket Structure (per environment):
├── drama/
│   ├── raw/                 # Original uploads (transient, 7-day TTL)
│   ├── processed/           # HLS manifests, segments, thumbnails
│   │   ├── {dramaId}/
│   │   │   ├── {episodeId}/
│   │   │   │   ├── 320p/    # .m3u8 + .ts segments
│   │   │   │   ├── 480p/
│   │   │   │   ├── 720p/
│   │   │   │   ├── 1080p/
│   │   │   │   ├── thumbnails/  # sprite.jpg + sprite.vtt
│   │   │   │   └── subtitles/   # .vtt files
│   ├── posters/             # Drama/poster images
│   └── backdrops/           # Hero/backdrop images
├── apps/
│   ├── raw/                 # APK/XAPK/APKM uploads (transient)
│   ├── verified/            # Verified files with SHA-256
│   ├── icons/
│   └── screenshots/
├── software/
│   ├── installers/          # .exe, .dmg, .deb, .AppImage, etc.
│   ├── icons/
│   └── screenshots/
├── tools/
│   ├── uploads/             # User uploads for processing
│   ├── results/             # Processed outputs (24h TTL)
│   └── temp/                # Temporary processing files
├── ai/
│   ├── logos/
│   └── screenshots/
├── github/
│   ├── logos/
│   └── screenshots/
├── games/
│   ├── artwork/
│   ├── icons/
│   └── screenshots/
├── websites/
│   ├── logos/
│   └── screenshots/
├── users/
│   ├── avatars/
│   └── uploads/
└── system/
    ├── backups/             # Database dumps
    └── logs/                # Exported logs
```

### Signed URL Policy
- **Streaming (HLS)**: 6-hour expiry, IP-bound optional
- **Downloads (APK, software, tool results)**: 1-hour expiry, single-use
- **Uploads (presigned POST)**: 15-minute expiry, content-length limit
- **Thumbnails/Posters**: Public (CDN cached), no signing

### Lifecycle Rules
- `raw/` → Delete after 7 days
- `tools/results/` → Delete after 24 hours
- `tools/temp/` → Delete after 1 hour
- `processed/` → Keep indefinitely (manual cleanup)
- `backups/` → Keep 30 days, then Glacier/IA

## Video Processing Pipeline (Shared)

```
Worker Architecture (Kubernetes Deployment or Cloud Run Jobs):
├── Queue: video-processing (priority: HIGH)
├── Workers: 3-10 replicas (auto-scale on queue depth)
├── Resources: 4 CPU, 8GB RAM, 50GB ephemeral storage
├── Timeout: 2 hours per job
├── Retry: 2x with exponential backoff (5m, 15m)
└── Dead Letter: failed-processing queue (alert on >10)

Job Payload:
{
  "jobId": "cuid",
  "type": "EPISODE_TRANSCODE",
  "dramaId": "cuid",
  "episodeId": "cuid",
  "sourceUrl": "s3://bucket/drama/raw/...",
  "outputPath": "drama/processed/{dramaId}/{episodeId}/",
  "qualities": ["320p", "480p", "720p", "1080p"],
  "generateThumbnails": true,
  "thumbnailInterval": 10,
  "generateSprites": true,
  "subtitleTracks": [{ "lang": "en", "url": "...", "format": "vtt" }]
}

FFmpeg Command Template (per quality):
ffmpeg -i {input} \
  -c:v libx264 -preset fast -crf 23 \
  -vf "scale={width}:-2" \
  -c:a aac -b:a 128k \
  -f hls -hls_time 6 -hls_list_size 0 -hls_segment_filename "{out}/%03d.ts" \
  "{out}/playlist.m3u8"

Master Manifest Generation:
#EXTM3U
#EXT-X-STREAM-INF:BANDWIDTH=500000,RESOLUTION=480x320
320p/playlist.m3u8
#EXT-X-STREAM-INF:BANDWIDTH=1500000,RESOLUTION=854x480
480p/playlist.m3u8
#EXT-X-STREAM-INF:BANDWIDTH=3000000,RESOLUTION=1280x720
720p/playlist.m3u8
#EXT-X-STREAM-INF:BANDWIDTH=6000000,RESOLUTION=1920x1080
1080p/playlist.m3u8
```

## Background Job System

```
Queue Configuration (BullMQ + Upstash Redis):
├── Queues:
│   ├── video-processing (priority: high, concurrency: 3)
│   ├── image-processing (priority: normal, concurrency: 10)
│   ├── file-verification (priority: normal, concurrency: 5)
│   ├── malware-scan (priority: high, concurrency: 2)
│   ├── api-sync (priority: low, concurrency: 1)      # GitHub, AI providers
│   ├── notifications (priority: high, concurrency: 20)
│   ├── email (priority: normal, concurrency: 10)
│   ├── analytics-aggregation (priority: low, concurrency: 1)
│   ├── cleanup (priority: low, concurrency: 1)
│   └── scheduled-publishing (priority: normal, concurrency: 5)
│
├── Job Defaults:
│   ├── attempts: 3
│   ├── backoff: { type: 'exponential', delay: 5000 }
│   ├── removeOnComplete: 1000
│   ├── removeOnFail: 500
│   └── timeout: 30 minutes (video: 2 hours)
│
├── Monitoring:
│   ├── Queue depth metrics (Prometheus/Grafana)
│   ├── Job duration percentiles
│   ├── Failure rate alerts (>5%)
│   └── Stalled job detection (>2x timeout)
```

## Monitoring & Observability

### Error Tracking (Sentry)
```typescript
// sentry.client.config.ts
Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 0.1,
  replaysSessionSampleRate: 0.01,
  replaysOnErrorSampleRate: 1.0,
  beforeSend(event, hint) {
    // Filter out known noise
    if (event.exception?.values?.[0]?.value?.includes('NetworkError')) return null;
    return event;
  },
});
```

### Performance Monitoring (Vercel + Custom)
- **Core Web Vitals**: LCP < 2.5s, INP < 200ms, CLS < 0.1 (75th percentile)
- **Custom Metrics**: API latency p50/p95/p99, DB query time, cache hit rate
- **Uptime**: 99.9% target (Synthetics: Pingdom/Checkly)

### Structured Logging (Pino)
```typescript
// lib/logger.ts
import pino from 'pino';

export const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  formatters: {
    bindings: (bindings) => ({
      service: 'digital-platform',
      env: process.env.NODE_ENV,
      version: process.env.npm_package_version,
      ...bindings,
    }),
  },
  redact: {
    paths: ['*.password', '*.token', '*.secret', '*.authorization'],
    censor: '[REDACTED]',
  },
});

// Usage
logger.info({ userId, action: 'download_start', fileSize }, 'Download initiated');
logger.error({ err, userId, jobId }, 'Video processing failed');
```

## Security Hardening

### Application Security
| Control | Implementation |
|---------|----------------|
| Rate Limiting | Arcjet (shield + rate limit) on all API routes |
| Bot Protection | Arcjet bot detection + Cloudflare Turnstile on forms |
| SQL Injection | Prisma parameterized queries (default) |
| XSS | React auto-escaping + DOMPurify for user HTML |
| CSRF | Next.js built-in (same-site cookies) |
| CORS | Strict origin allowlist |
| CSP | `Content-Security-Policy` header via `next-secure-headers` |
| Headers | `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin` |
| Secrets | 1Password CLI / Vercel Env / Doppler (never in repo) |
| Dependencies | `npm audit` in CI, Dependabot alerts, `snyk test` |

### Infrastructure Security
| Control | Implementation |
|---------|----------------|
| Database | Supabase/Neon: SSL required, IP allowlist, PITR |
| Object Storage | Private buckets, signed URLs only, CORS restricted |
| Redis | Upstash: TLS, password, IP allowlist |
| CDN | Cloudflare: WAF managed rules, bot fight mode, rate limiting |
| DNS | Cloudflare: DNSSEC, CAA records, proxy all records |
| CI/CD | Vercel: Preview deployments, protected production, signed commits |

### Data Protection
- **PII**: Minimize collection, encrypt at rest (DB), purge on deletion request
- **GDPR/CCPA**: Data export API, deletion API, consent records
- **Cookies**: Essential only, no tracking without consent (Consent Mode v2)

## Backup & Disaster Recovery

```
PostgreSQL (Supabase/Neon):
├── Point-in-Time Recovery: 7 days (configurable to 30)
├── Daily Logical Backup: pg_dump to R2 (encrypted)
├── Cross-region Replica: Read replica in secondary region
└── RTO: < 1 hour, RPO: < 5 minutes

Object Storage (R2):
├── Versioning: Enabled on all buckets
├── Cross-region Replication: To secondary bucket
├── Lifecycle: Transition to Infrequent Access after 30d
└── RTO: < 15 minutes, RPO: 0 (versioning)

Application Code:
├── GitHub: Primary (protected branches, signed commits)
├── Mirror: GitLab/Gitea (automated push)
└── Vercel: Deployments immutable, rollback instant

Secrets:
├── 1Password Vault: Primary
├── Doppler/Vercel: Runtime injection
└── Rotation: Quarterly (automated where possible)

DR Test Schedule:
├── Monthly: Restore DB from backup to staging
├── Quarterly: Full failover to secondary region
└── Annually: Tabletop exercise with team
```

## SEO, Performance, Accessibility Foundations

### SEO (Built into Next.js App Router)
```typescript
// app/layout.tsx - Global metadata
export const metadata: Metadata = {
  title: { default: 'Platform Name', template: '%s | Platform Name' },
  description: 'Discover dramas, apps, tools, AI, GitHub projects, games & resources.',
  keywords: ['streaming', 'apps', 'AI', 'developer tools', 'games'],
  authors: [{ name: 'Platform Name' }],
  creator: 'Platform Name',
  publisher: 'Platform Name',
  robots: { index: true, follow: true },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    siteName: 'Platform Name',
    images: [{ url: '/og-default.png', width: 1200, height: 630 }],
  },
  twitter: { card: 'summary_large_image', creator: '@handle' },
  verification: { google: '...', yandex: '...' },
};

// Dynamic sitemap (next-sitemap config)
/** @type {import('next-sitemap').IConfig} */
module.exports = {
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL,
  generateRobotsTxt: true,
  generateIndexSitemap: true,
  exclude: ['/admin/*', '/api/*', '/my/*', '/watch/*', '/404'],
  robotsTxtOptions: {
    policies: [{ userAgent: '*', allow: '/', disallow: ['/admin/', '/api/', '/my/'] }],
    additionalSitemaps: [`${process.env.NEXT_PUBLIC_SITE_URL}/sitemap-dramas.xml`],
  },
};
```

### Performance Budgets (CI Gates)
```javascript
// lighthouse-ci.config.js
module.exports = {
  ci: {
    collect: { numberOfRuns: 3, startServerCommand: 'npm run start' },
    assert: {
      assertions: {
        'categories:performance': ['error', { minScore: 0.9 }],
        'categories:accessibility': ['error', { minScore: 0.95 }],
        'categories:best-practices': ['error', { minScore: 0.9 }],
        'categories:seo': ['error', { minScore: 0.9 }],
        'first-contentful-paint': ['error', { maxNumericValue: 1800 }],
        'largest-contentful-paint': ['error', { maxNumericValue: 2500 }],
        'cumulative-layout-shift': ['error', { maxNumericValue: 0.1 }],
        'interaction-to-next-paint': ['error', { maxNumericValue: 200 }],
        'total-blocking-time': ['error', { maxNumericValue: 200 }],
      },
    },
  },
};
```

### Accessibility (WCAG 2.1 AA)
- Semantic HTML5 (`<main>`, `<nav>`, `<aside>`, `<section>`, `<article>`)
- Focus visible: `focus-visible` polyfill + custom focus styles
- Color contrast: 4.5:1 (text), 3:1 (UI components) — Tailwind `text-neutral-900` on `bg-neutral-50`
- Keyboard navigation: All interactive elements reachable, skip links
- ARIA: Only where native HTML insufficient (`aria-live`, `aria-expanded`, `role="dialog"`)
- Reduced motion: `@media (prefers-reduced-motion: reduce)` disables animations
- Screen reader: `sr-only` labels, `alt` text, form labels, table headers
- Forms: `aria-describedby` for errors, `required`, `autocomplete` attributes

### Mobile-First Responsive
```css
/* Tailwind breakpoints (mobile-first) */
/* sm: 640px, md: 768px, lg: 1024px, xl: 1280px, 2xl: 1536px */

/* Container queries for components */
@container (min-width: 400px) { .card-grid { grid-template-columns: repeat(2, 1fr); } }
@container (min-width: 800px) { .card-grid { grid-template-columns: repeat(3, 1fr); } }
```

### PWA Configuration
```json
// public/manifest.json
{
  "name": "Platform Name",
  "short_name": "Platform",
  "description": "All-in-one digital entertainment & resources",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#0066cc",
  "orientation": "portrait-primary",
  "icons": [
    { "src": "/icons/icon-72.png", "sizes": "72x72", "type": "image/png", "purpose": "any maskable" },
    { "src": "/icons/icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any maskable" },
    { "src": "/icons/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any maskable" }
  ],
  "categories": ["entertainment", "utilities", "developer"],
  "shortcuts": [
    { "name": "Drama", "url": "/drama", "icons": [{ "src": "/icons/drama.png", "sizes": "192x192" }] },
    { "name": "Tools", "url": "/tools", "icons": [{ "src": "/icons/tools.png", "sizes": "192x192" }] }
  ]
}
```

## Success Criteria

- [ ] Object storage buckets configured with lifecycle rules
- [ ] CDN delivers assets with < 100ms TTFB globally
- [ ] Video processing pipeline transcodes 1080p → HLS in < 10 min
- [ ] Background queues process 1000+ jobs/hour with < 1% failure
- [ ] Sentry captures errors with source maps, < 1% transaction sampling
- [ ] Lighthouse CI passes performance/accessibility/SEO gates
- [ ] CSP headers block inline scripts, allow only trusted sources
- [ ] Rate limiting blocks abuse (100 req/min per IP on API)
- [ ] Database PITR tested monthly, RTO < 1hr verified
- [ ] PWA installs on mobile/desktop, works offline for cached pages
- [ ] WCAG 2.1 AA audit passes (axe-core in CI)
- [ ] Sitemap generates dynamically for all content modules
- [ ] Core Web Vitals meet thresholds in production (75th percentile)

## Open Questions

1. **Video processing: self-hosted vs. managed** — Mux/Cloudflare Stream vs. own FFmpeg workers?
2. **Redis provider** — Upstash (serverless) vs. self-hosted (Railway/Render)?
3. **Monitoring stack** — Vercel + Sentry sufficient, or need Datadog/Grafana Cloud?
4. **Image optimization** — Next.js Image (Vercel) vs. Cloudflare Images vs. custom?
5. **Multi-region** — Active-active or active-passive for database?
6. **Edge functions** — Use Vercel Edge / Cloudflare Workers for auth, geo-routing?

---

**Module Status:** Spec complete. Runs in parallel with Phase 2 content modules.
**Estimated Effort:** Medium (ongoing, 4-6 weeks initial setup)
**Parallelization:** Must be available before content modules need storage/video/queue.