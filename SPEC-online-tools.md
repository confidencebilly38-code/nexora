# Spec: Online Tools Module

## Module ID
`online-tools`

## Objective
Build a functional online tools directory where tools run directly in the browser (client-side) or via authorized server-side APIs. Includes user workspace, multi-tool workflows, and admin management.

**Success looks like:** Users can upload files, process them through tools (image, video, audio, PDF, dev, text, utilities), chain tools into workflows, save results, and admins manage tool catalog with API integrations.

## Dependencies
- `core-foundation`

## Tech Stack Additions

| Layer | Technology | Purpose |
|-------|------------|---------|
| Client-side Processing | WebAssembly (ffmpeg.wasm, pdf-lib, etc.) | In-browser file processing |
| Server-side APIs | Node.js workers / Edge Functions | Heavy processing, AI tools |
| File Handling | `file-saver`, `browser-image-compression` | Download/upload utilities |
| Drag & Drop | `react-dropzone` | File upload UX |
| Worker Threads | Web Workers / Comlink | Off-main-thread processing |

## Database Schema (Online Tools Module)

```prisma
// prisma/schema.prisma (online-tools portion)

model Tool {
  id              String        @id @default(cuid())
  slug            String        @unique
  name            String
  shortDescription String       @db.Text
  description     String        @db.Text
  instructions    String?       @db.Text
  iconUrl         String?
  screenshots     String[]
  categoryId      String
  category        ToolCategory  @relation(fields: [categoryId], references: [id])
  tagIds          String[]
  toolType        ToolType      @default(CLIENT_SIDE)
  clientCode      String?       // Path to client-side implementation
  apiEndpoint     String?       // Server-side API endpoint
  apiConfig       Json?         // API config (rate limits, keys ref)
  supportedInput  String[]      // MIME types / extensions
  supportedOutput String[]
  maxFileSize     Int           // Bytes
  maxFiles        Int           @default(1)
  pricing         ToolPricing   @default(FREE)
  creditCost      Int           @default(0) // Credits per use
  isActive        Boolean       @default(true)
  isFeatured      Boolean       @default(false)
  order           Int           @default(0)
  createdAt       DateTime      @default(now())
  updatedAt       DateTime      @updatedAt

  executions      ToolExecution[]
  favourites      FavouriteTool[]
  workflows       WorkflowStep[]

  @@index([slug])
  @@index([categoryId])
  @@index([toolType])
  @@index([isActive, isFeatured])
}

enum ToolType {
  CLIENT_SIDE     // Runs entirely in browser (WASM, JS)
  SERVER_API      // Calls backend API
  EXTERNAL_API    // Proxies to external service
  HYBRID          // Client prep + server processing
}

enum ToolPricing {
  FREE
  FREEMIUM
  PAID
  CREDITS
}

model ToolCategory {
  id          String   @id @default(cuid())
  slug        String   @unique
  name        String
  description String?
  icon        String?
  parentId    String?
  parent      ToolCategory? @relation("ToolCatHierarchy", fields: [parentId], references: [id], onDelete: SetNull)
  children    ToolCategory[] @relation("ToolCatHierarchy")
  order       Int      @default(0)
  isActive    Boolean  @default(true)
  tools       Tool[]

  @@index([slug])
}

model ToolExecution {
  id            String       @id @default(cuid())
  userId        String?
  user          User?        @relation(fields: [userId], references: [id], onDelete: SetNull)
  toolId        String
  tool          Tool         @relation(fields: [toolId], references: [id], onDelete: Cascade)
  sessionId     String       // For guest tracking
  inputFiles    Json         // [{ name, size, type, url }]
  outputFiles   Json?        // [{ name, size, type, url, expiresAt }]
  parameters    Json         // Tool-specific parameters
  status        ExecutionStatus @default(PENDING)
  progress      Int          @default(0)
  errorMessage  String?
  creditsUsed   Int          @default(0)
  startedAt     DateTime     @default(now())
  completedAt   DateTime?
  expiresAt     DateTime?    // Output file expiry

  @@index([userId])
  @@index([sessionId])
  @@index([toolId])
  @@index([status])
}

enum ExecutionStatus {
  PENDING
  PROCESSING
  COMPLETED
  FAILED
  EXPIRED
}

model FavouriteTool {
  id      String   @id @default(cuid())
  userId  String
  user    User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  toolId  String
  tool    Tool     @relation(fields: [toolId], references: [id], onDelete: Cascade)
  createdAt DateTime @default(now())

  @@unique([userId, toolId])
}

// ===== WORKFLOWS =====
model Workflow {
  id          String   @id @default(cuid())
  userId      String
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  name        String
  description String?
  isPublic    Boolean  @default(false)
  steps       WorkflowStep[]
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@index([userId])
}

model WorkflowStep {
  id          String   @id @default(cuid())
  workflowId  String
  workflow    Workflow @relation(fields: [workflowId], references: [id], onDelete: Cascade)
  toolId      String
  tool        Tool     @relation(fields: [toolId], references: [id], onDelete: Cascade)
  order       Int
  config      Json     // Parameter overrides, input mapping
  createdAt   DateTime @default(now())

  @@index([workflowId])
}

model WorkflowExecution {
  id            String       @id @default(cuid())
  userId        String
  user          User         @relation(fields: [userId], references: [id], onDelete: Cascade)
  workflowId    String
  workflow      Workflow     @relation(fields: [workflowId], references: [id], onDelete: Cascade)
  inputFiles    Json
  outputFiles   Json?
  status        ExecutionStatus @default(PENDING)
  currentStep   Int          @default(0)
  stepResults   Json?        // Per-step results
  errorMessage  String?
  startedAt     DateTime     @default(now())
  completedAt   DateTime?

  @@index([userId])
  @@index([workflowId])
}
```

## Tool Categories (Pre-defined)

| Category | Slug | Tools |
|----------|------|-------|
| Image | `image` | Compress, Convert, Resize, Background Remover, Editor, Crop, Rotate, Filter, EXIF Viewer |
| Video | `video` | Compress, Convert, Thumbnail Extractor, Trim, Merge, GIF Maker, Mute |
| Audio | `audio` | Convert, Cut, Normalize, Merge, Extract from Video, Spectrogram |
| PDF | `pdf` | Merge, Split, Compress, Convert (to/from), OCR, Protect, Unlock, Watermark |
| Developer | `developer` | JSON Formatter/Validator, Base64 Encode/Decode, JWT Decoder, Regex Tester, Code Formatter (Prettier), Hash Generator, UUID Generator, Color Converter, Cron Expression Parser |
| Text | `text` | Word Counter, Case Converter, Text Diff, Remove Duplicates, Sort Lines, Encode/Decode (URL, HTML, Base64), Lorem Ipsum Generator |
| Utilities | `utilities` | QR Generator/Scanner, Password Generator, Hash Generator, Unit Converter, Base Converter, Timestamp Converter, User Agent Parser |
| AI-Powered | `ai` | Background Remover (AI), Image Upscaler, Text Summarizer, Translator, Code Explainer, Image Captioning |

## API Endpoints

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| GET | `/api/modules/tools/tools` | List tools (category, type, pricing filters) | Public |
| GET | `/api/modules/tools/tools/:slug` | Tool detail + config | Public |
| POST | `/api/modules/tools/tools/:slug/execute` | Execute tool (upload + process) | User* |
| GET | `/api/modules/tools/executions/:id` | Execution status/result | User* |
| GET | `/api/modules/tools/categories` | Category tree | Public |
| POST | `/api/modules/tools/tools/:slug/favourite` | Favourite toggle | User |
| GET | `/api/modules/tools/user/history` | Execution history | User |
| GET | `/api/modules/tools/user/favourites` | Favourite tools | User |

### Workflows
| Method | Path | Description | Auth |
|--------|------|-------------|------|
| GET | `/api/modules/tools/workflows` | User's workflows | User |
| POST | `/api/modules/tools/workflows` | Create workflow | User |
| GET | `/api/modules/tools/workflows/:id` | Workflow detail | User |
| POST | `/api/modules/tools/workflows/:id/execute` | Execute workflow | User |
| GET | `/api/modules/tools/workflow-executions/:id` | Execution status | User |

### Admin
| Method | Path | Description | Auth |
|--------|------|-------------|------|
| POST | `/api/admin/tools/tools` | Create tool | Admin/Editor |
| PATCH | `/api/admin/tools/tools/:id` | Update tool | Admin/Editor |
| POST | `/api/admin/tools/categories` | Manage categories | Admin/Editor |
| GET | `/api/admin/tools/analytics/usage` | Usage analytics | Admin |

## Key Components

### Tool Runner (`components/tools/runner/`)
```
ToolRunner.tsx               # Main orchestrator
FileDropzone.tsx             # Drag-drop + paste + multiple files
FilePreview.tsx              # Thumbnail/preview for images, PDFs, etc.
ProcessingProgress.tsx       # Progress bar, logs, ETA
ResultPanel.tsx              # Output files with download/preview
ParameterPanel.tsx           # Tool-specific parameters (dynamic)
ErrorDisplay.tsx             # User-friendly errors with retry
```

### Workflow Builder (`components/tools/workflow/`)
```
WorkflowBuilder.tsx          # Drag-drop step builder
WorkflowStep.tsx             # Configure step, map inputs/outputs
WorkflowExecutor.tsx         # Run workflow with progress per step
WorkflowLibrary.tsx          # Save/load/share workflows
```

### Discovery (`components/tools/discovery/`)
```
ToolGrid.tsx                 # Category tabs, search, filters
ToolCard.tsx                 # Icon, name, category, pricing, favourite
ToolCategoryTabs.tsx         # Image/Video/Audio/PDF/Dev/Text/Utils/AI
```

### Admin (`components/admin/tools/`)
```
ToolManager.tsx              # List, bulk actions
ToolForm.tsx                 # Metadata, category, pricing, code/API config
ToolCodeEditor.tsx           # Monaco editor for client-side tools
ApiConfigForm.tsx            # Server/external API config (secure)
CategoryManager.tsx          # Category tree
UsageAnalytics.tsx           # Executions, errors, popular tools
```

## Client-Side Tool Architecture

```
Each client-side tool is a self-contained module:

src/modules/tools/client-tools/
├── image-compressor/
│   ├── index.ts              # Exports: process(files, params) -> Promise<Result>
│   ├── worker.ts             # Web Worker with WASM (ffmpeg.wasm, etc.)
│   ├── params.ts             # Zod schema for parameters
│   └── types.ts              # Input/output types
├── pdf-merger/
│   ├── index.ts
│   ├── worker.ts             # pdf-lib in worker
│   └── ...
└── json-formatter/
    ├── index.ts              # Pure JS, no worker needed
    └── ...

Tool Registry (lib/tools/registry.ts):
- Registers all tools with metadata
- Handles dynamic import (code splitting)
- Validates params with Zod
- Manages worker lifecycle
```

## Server-Side Tool Architecture

```
API Routes: /api/modules/tools/tools/[slug]/execute
- Rate limited per user/IP
- Validates file types, sizes
- Streams large files to object storage
- Calls external APIs with server-side keys
- Returns signed URLs for results
- Cleans up temp files after TTL
```

## Frontend Routes

| Route | Description |
|-------|-------------|
| `/tools` | Tools homepage (category grid, featured, search) |
| `/tools/category/:slug` | Category view |
| `/tools/:slug` | Tool runner page |
| `/tools/workflows` | User's workflow library |
| `/tools/workflows/new` | Workflow builder |
| `/tools/workflows/:id` | Workflow detail/execute |
| `/my/tools/history` | Execution history |
| `/my/tools/favourites` | Favourite tools |
| `/admin/tools` | Tool Manager |

## Success Criteria

- [ ] 20+ working tools across all categories
- [ ] Client-side tools run in Web Workers (non-blocking UI)
- [ ] Server-side tools handle large files via streaming
- [ ] Drag-drop multiple files with progress per file
- [ ] Workflow builder: chain 3+ tools, save, execute
- [ ] Results downloadable, shareable, auto-expire
- [ ] Guest executions tracked locally, sync on login
- [ ] API keys never exposed to frontend
- [ ] Usage analytics in admin
- [ ] PWA: tools work offline (client-side only)

## Open Questions

1. **WASM bundle size** — ffmpeg.wasm ~25MB; lazy-load per tool?
2. **Video processing limits** — Max duration/size for client-side vs server?
3. **AI tool APIs** — Which providers (Replicate, Hugging Face, OpenAI, custom)?
4. **Credit system** — Integrate with user account credits or separate?
5. **Workflow sharing** — Public workflows gallery?
6. **Batch processing** — Queue multiple files for same tool?
7. **File retention** — How long to keep processed files (default 24h)?

---

**Module Status:** Spec complete. Ready for implementation after `core-foundation`.
**Estimated Effort:** Large (8-10 weeks for 20+ tools + workflows)
**Parallelization:** Can build in parallel with other Phase 2 content modules.