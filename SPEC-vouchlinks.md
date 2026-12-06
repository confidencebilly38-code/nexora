# Spec: VouchLinks Monetisation System

## Module ID
`vouchlinks`

## Objective
Implement the VouchLinks monetisation system: eligible buttons/links redirect through configured partner rules with visitor-specific cooldowns, analytics, fraud prevention, and campaign management.

**Success looks like:** Admin configures which buttons trigger redirects, partner rules define destination URLs, visitors experience cooldown (default 2 min) between redirects, and analytics distinguish valid vs suspicious activity.

## Dependencies
- `core-foundation`
- `engagement-system` (for unlock flows that may include VouchLinks)

## Database Schema (VouchLinks Module)

```prisma
// prisma/schema.prisma (vouchlinks portion)

model VouchLinkRule {
  id              String           @id @default(cuid())
  slug            String           @unique
  name            String
  description     String?
  trigger         TriggerConfig    // Which buttons/links activate this rule
  partnerId       String
  partner         Partner          @relation(fields: [partnerId], references: [id], onDelete: Cascade)
  destinationUrl  String           // Template: "https://partner.com/click?subid={subid}&url={url}"
  urlParams       Json             // Static params to append
  cooldownSeconds Int              @default(120) // 2 minutes default
  maxRedirectsPerDay Int?          // Optional daily cap per visitor
  conditions      RuleCondition[]  // When rule applies
  priority        Int              @default(0) // Higher = evaluated first
  isActive        Boolean          @default(true)
  startDate       DateTime?
  endDate         DateTime?
  createdAt       DateTime         @default(now())
  updatedAt       DateTime         @updatedAt

  analytics       VouchLinkAnalytic[]
}

model TriggerConfig {
  // Button selectors that activate this rule
  selectors       String[]         // CSS selectors: "[data-vouchlink='download']", ".btn-primary"
  pages           String[]         // Page paths: "/drama/*/watch", "/apps/*/download"
  entityTypes     EntityType[]     // Limit to entity types
  userRoles       UserRole[]       // Limit to roles (e.g., only guests)
  excludeSelectors String[]        // Don't trigger on these
}

model RuleCondition {
  id          String   @id @default(cuid())
  ruleId      String
  rule        VouchLinkRule @relation(fields: [ruleId], references: [id], onDelete: Cascade)
  type        ConditionType
  field       String   // "country", "device", "referrer", "time", "custom"
  operator    ConditionOperator
  value       String   // JSON for complex values
  createdAt   DateTime @default(now())
}

enum ConditionType {
  GEOGRAPHY       // Country, region
  DEVICE          // mobile, desktop, tablet
  REFERRER        // Referrer domain/pattern
  TIME            // Hour of day, day of week
  USER_PROPERTY   // Custom user attribute
  CAMPAIGN        // UTM campaign
  CUSTOM          // Arbitrary JS expression (server-evaluated)
}

enum ConditionOperator {
  EQUALS
  NOT_EQUALS
  IN
  NOT_IN
  CONTAINS
  NOT_CONTAINS
  REGEX
  GREATER_THAN
  LESS_THAN
  BETWEEN
}

model Partner {
  id              String   @id @default(cuid())
  slug            String   @unique
  name            String
  description     String?
  logoUrl         String?
  contactEmail    String?
  apiEndpoint     String?  // For server-side validation/postback
  apiKey          String?  // Encrypted
  defaultParams   Json     // Default URL params for all rules
  isActive        Boolean  @default(true)
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  rules           VouchLinkRule[]
}

model VisitorState {
  id              String   @id @default(cuid())
  visitorId       String   @unique // Fingerprint/cookie ID
  userId          String?  // Linked if signed in
  lastRedirectAt  DateTime?
  redirectCount   Int      @default(0) // Today's count
  cooldownUntil   DateTime?
  suspiciousScore Int      @default(0)
  flags           String[] // "rapid_clicks", "vpn", "headless", "cookie_reset"
  firstSeenAt     DateTime @default(now())
  lastSeenAt      DateTime @default(now())
  metadata        Json?    // IP, user agent, country, etc.

  @@index([userId])
  @@index([cooldownUntil])
  @@index([suspiciousScore])
}

model VouchLinkClick {
  id              String   @id @default(cuid())
  ruleId          String
  rule            VouchLinkRule @relation(fields: [ruleId], references: [id], onDelete: Cascade)
  visitorId       String
  visitor         VisitorState @relation(fields: [visitorId], references: [id], onDelete: Cascade)
  userId          String?
  destinationUrl  String   // Final resolved URL
  status          ClickStatus
  cooldownRemaining Int?   // Seconds remaining if blocked
  referrer        String?
  pageUrl         String
  elementSelector String   // Which button was clicked
  metadata        Json?    // Campaign, subid, etc.
  createdAt       DateTime @default(now())

  @@index([ruleId])
  @@index([visitorId])
  @@index([status])
  @@index([createdAt])
}

enum ClickStatus {
  REDIRECTED      // Successfully redirected
  BLOCKED_COOLDOWN // In cooldown period
  BLOCKED_DAILY_LIMIT // Exceeded daily cap
  BLOCKED_CONDITIONS // Rule conditions not met
  BLOCKED_SUSPICIOUS // Flagged as suspicious
  ERROR           // Partner error
}

model VouchLinkAnalytic {
  id              String   @id @default(cuid())
  ruleId          String
  rule            VouchLinkRule @relation(fields: [ruleId], references: [id], onDelete: Cascade)
  date            DateTime // Day bucket
  impressions     Int      @default(0) // Button shown
  clicks          Int      @default(0) // Button clicked
  redirects       Int      @default(0) // Actually redirected
  blockedCooldown Int      @default(0)
  blockedDaily    Int      @default(0)
  blockedConditions Int    @default(0)
  blockedSuspicious Int    @default(0)
  errors          Int      @default(0)
  uniqueVisitors  Int      @default(0)
  revenue         Float    @default(0) // Estimated
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  @@unique([ruleId, date])
  @@index([date])
}

model FraudRule {
  id          String   @id @default(cuid())
  name        String
  description String
  type        FraudRuleType
  config      Json     // Thresholds, windows
  action      FraudAction
  isActive    Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

enum FraudRuleType {
  RAPID_CLICKS        // > N clicks in M seconds
  COOKIE_RESET        // Visitor ID changes but fingerprint matches
  VPN_PROXY           // Known VPN/proxy IP
  HEADLESS_BROWSER    // Automation detection
  GEO_MISMATCH        // IP country != timezone/language
  REFERRER_SPOOFING   // Empty or suspicious referrer
  CLICK_FARM_PATTERN  // Same IP, different visitors, rapid succession
  INVALID_USER_AGENT  // Missing or malformed UA
}

enum FraudAction {
  FLAG_ONLY           // Increment suspiciousScore
  BLOCK_TEMPORARY     // Extend cooldown
  BLOCK_PERMANENT     // Add to blocklist
  REQUIRE_CAPTCHA     // Challenge next click
  ALERT_ADMIN         // Notify moderation
}
```

## Client-Side Integration

```typescript
// lib/vouchlinks/client.ts

interface VouchLinkConfig {
  rules: VouchLinkRule[];
  visitorId: string;
  cooldownUntil: number; // Timestamp
}

class VouchLinkManager {
  private config: VouchLinkConfig;
  private observers: MutationObserver[] = [];
  
  init(config: VouchLinkConfig) {
    this.config = config;
    this.bindTriggers();
    this.startCooldownSync();
  }
  
  bindTriggers() {
    // Find all elements matching active rule selectors
    for (const rule of this.config.rules) {
      if (!rule.isActive) continue;
      for (const selector of rule.trigger.selectors) {
        const elements = document.querySelectorAll(selector);
        elements.forEach(el => this.attachHandler(el, rule));
      }
    }
    
    // Watch for dynamic content
    this.observers.push(new MutationObserver(() => this.bindTriggers()));
    this.observers.forEach(obs => obs.observe(document.body, { childList: true, subtree: true }));
  }
  
  async attachHandler(element: Element, rule: VouchLinkRule) {
    if (element.dataset.vouchlinkBound) return;
    element.dataset.vouchlinkBound = 'true';
    
    element.addEventListener('click', async (e) => {
      e.preventDefault();
      e.stopPropagation();
      
      const result = await this.processClick(rule, element);
      
      if (result.redirect) {
        // Track impression before redirect
        await this.trackImpression(rule.id);
        // Redirect
        window.location.href = result.destinationUrl;
      } else if (result.blocked) {
        // Show cooldown toast
        this.showCooldownToast(result.cooldownRemaining);
      }
    });
  }
  
  async processClick(rule: VouchLinkRule, element: Element): Promise<ClickResult> {
    const response = await fetch('/api/vouchlinks/click', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ruleId: rule.id,
        elementSelector: this.getSelector(element),
        pageUrl: window.location.href,
        referrer: document.referrer,
      }),
    });
    return response.json();
  }
  
  startCooldownSync() {
    // Poll cooldown status every 30s
    setInterval(async () => {
      const res = await fetch('/api/vouchlinks/cooldown');
      this.config = await res.json();
    }, 30_000);
  }
}
```

## Server-Side Click Handler

```typescript
// app/api/vouchlinks/click/route.ts

export async function POST(req: Request) {
  const { ruleId, elementSelector, pageUrl, referrer } = await req.json();
  const visitorId = getVisitorId(req); // Cookie + fingerprint
  
  // 1. Get visitor state (create if new)
  const visitor = await getOrCreateVisitor(visitorId, req);
  
  // 2. Get rule
  const rule = await getActiveRule(ruleId);
  if (!rule) return json({ status: 'BLOCKED_CONDITIONS' });
  
  // 3. Check conditions (geo, device, time, etc.)
  if (!evaluateConditions(rule.conditions, visitor, req)) {
    await logClick(rule, visitor, 'BLOCKED_CONDITIONS');
    return json({ status: 'BLOCKED_CONDITIONS' });
  }
  
  // 4. Check cooldown
  if (visitor.cooldownUntil && visitor.cooldownUntil > new Date()) {
    const remaining = Math.ceil((visitor.cooldownUntil.getTime() - Date.now()) / 1000);
    await logClick(rule, visitor, 'BLOCKED_COOLDOWN', { cooldownRemaining: remaining });
    return json({ status: 'BLOCKED_COOLDOWN', cooldownRemaining: remaining });
  }
  
  // 5. Check daily limit
  if (rule.maxRedirectsPerDay && visitor.redirectCount >= rule.maxRedirectsPerDay) {
    await logClick(rule, visitor, 'BLOCKED_DAILY_LIMIT');
    return json({ status: 'BLOCKED_DAILY_LIMIT' });
  }
  
  // 6. Fraud detection
  const fraudResult = await runFraudChecks(visitor, req);
  if (fraudResult.blocked) {
    await applyFraudAction(visitor, fraudResult);
    await logClick(rule, visitor, 'BLOCKED_SUSPICIOUS');
    return json({ status: 'BLOCKED_SUSPICIOUS' });
  }
  
  // 7. All checks passed - redirect
  const destinationUrl = resolveDestinationUrl(rule, visitor);
  
  // 8. Update visitor state
  await updateVisitorState(visitor, {
    lastRedirectAt: new Date(),
    redirectCount: { increment: 1 },
    cooldownUntil: new Date(Date.now() + rule.cooldownSeconds * 1000),
  });
  
  // 9. Log successful click
  await logClick(rule, visitor, 'REDIRECTED', { destinationUrl });
  
  // 10. Fire partner postback (if configured)
  if (rule.partner.apiEndpoint) {
    firePartnerPostback(rule.partner, visitor, destinationUrl);
  }
  
  return json({ status: 'REDIRECTED', destinationUrl });
}
```

## Fraud Detection Pipeline

```
1. Fingerprinting (Client)
   - Canvas fingerprint
   - Audio context fingerprint
   - WebGL fingerprint
   - Font enumeration
   - Battery API (if available)
   - Combined → visitorId (stable across sessions)

2. Server-Side Checks
   - IP reputation (IPQualityScore, AbuseIPDB)
   - VPN/Proxy detection
   - Headless browser detection (missing chrome object, automation flags)
   - Behavioral: click timing, mouse movement, scroll patterns
   - Cookie consistency: same fingerprint = same visitorId
   - Referrer validation

3. Scoring
   - Each signal adds to suspiciousScore (0-100)
   - Thresholds: >50 = flag, >75 = temporary block, >90 = permanent block
   - Decay: score decreases over time without incidents

4. Actions
   - FLAG_ONLY: Log, increment score
   - BLOCK_TEMPORARY: Extend cooldown to 1 hour
   - BLOCK_PERMANENT: Add to blocklist table
   - REQUIRE_CAPTCHA: Next click shows hCaptcha/Turnstile
   - ALERT_ADMIN: Webhook to moderation channel
```

## API Endpoints

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| POST | `/api/vouchlinks/click` | Process click, return redirect/block | Public* |
| GET | `/api/vouchlinks/cooldown` | Get visitor cooldown status | Public* |
| GET | `/api/vouchlinks/rules` | Get active rules for page | Public* |

### Admin
| Method | Path | Description | Auth |
|--------|------|-------------|------|
| POST | `/api/admin/vouchlinks/rules` | Create rule | Admin |
| PATCH | `/api/admin/vouchlinks/rules/:id` | Update rule | Admin |
| POST | `/api/admin/vouchlinks/partners` | Create partner | Admin |
| GET | `/api/admin/vouchlinks/analytics` | Dashboard analytics | Admin |
| GET | `/api/admin/vouchlinks/fraud` | Fraud alerts, blocked visitors | Admin |
| POST | `/api/admin/vouchlinks/fraud-rules` | Manage fraud rules | Admin |

## Frontend Components

```
VouchLinkProvider.tsx        # Context provider, initializes manager
VouchLinkButton.tsx          # Wrapper that adds data-vouchlink attributes
CooldownToast.tsx            # "Please wait 1:23 before next redirect"
FraudCaptcha.tsx             # Turnstile/hCaptcha challenge
AdminRuleBuilder.tsx         # Visual rule builder (selector picker, condition builder)
PartnerManager.tsx           # Partner CRUD, API key management
AnalyticsDashboard.tsx       # Clicks, redirects, revenue, fraud rates
FraudReviewQueue.tsx         # Flagged visitors, manual review actions
```

## Button Integration (Content Modules)

```tsx
// In drama player download button:
import { VouchLinkButton } from '@/components/vouchlinks';

<VouchLinkButton 
  ruleSlug="drama-episode-download"
  className="btn-primary"
  onClick={handleDownload} // Original handler runs after redirect
>
  Download Episode
</VouchLinkButton>

// In app download page:
<VouchLinkButton ruleSlug="app-download" as="a" href={downloadUrl}>
  Download APK
</VouchLinkButton>

// In tool runner:
<VouchLinkButton ruleSlug="tool-premium-feature">
  Unlock Premium
</VouchLinkButton>
```

## Analytics & Reporting

```
Daily Aggregation (cron):
- Per rule: impressions, clicks, redirects, blocked (by reason), unique visitors
- Per partner: total redirects, estimated revenue
- Per visitor: redirect frequency, cooldown hits, fraud score

Dashboard:
- Real-time: clicks/minute, redirect rate, cooldown %
- Daily/Weekly/Monthly trends
- Top rules by conversion
- Fraud detection effectiveness
- Geographic breakdown
- Device breakdown
```

## Success Criteria

- [ ] Configurable rules: CSS selectors, page paths, entity types, user roles
- [ ] Visitor-specific cooldown (default 2 min, configurable per rule)
- [ ] Cooldown persists across sessions (fingerprint + cookie)
- [ ] Clicks during cooldown don't reset timer
- [ ] Partner destination URL templating with macros
- [ ] Conditions: geo, device, time, referrer, custom
- [ ] Fraud detection: VPN, headless, rapid clicks, cookie reset
- [ ] Analytics: impressions, clicks, redirects, blocked, revenue
- [ ] Admin UI: visual rule builder, partner management, fraud review
- [ ] Partner postback API for conversion tracking
- [ ] No dark patterns: transparent about redirects, respect cooldown

## Open Questions

1. **Partner integrations** — Which networks? (Adsterra, PropellerAds, custom affiliates)
2. **Macro system** — `{subid}`, `{clickid}`, `{visitor_id}`, `{entity_id}`, `{campaign_id}`
3. **A/B testing** — Test different cooldowns, destinations per rule?
4. **Consent** — GDPR/CCPA: explicit consent for fingerprinting/redirect tracking?
5. **Mobile app** — Deep link handling for redirects?
6. **Revenue sharing** — Track per-partner revenue, payout reports?

---

**Module Status:** Spec complete. Implementation after engagement-system (may share unlock flows).
**Estimated Effort:** Medium (4-5 weeks)
**Parallelization:** Core engine independent; integrate buttons as content modules add monetisation.