# Spec: Universal Personal Library

## Module ID
`personal-library`

## Objective
Create a central hub where users can save, organize, and access all their favourite content across every platform category (dramas, episodes, apps, software, tools, AI, GitHub, games, websites) with custom folders, collections, and playlists.

**Success looks like:** One unified "My Library" page with tabs per content type, drag-drop organization into custom folders, smart collections (auto-populate by rules), and cross-device sync.

## Dependencies
- `core-foundation`
- Content modules (at least 3 for meaningful library)

## Database Schema (Personal Library Module)

```prisma
// prisma/schema.prisma (personal-library portion)

model SavedItem {
  id          String       @id @default(cuid())
  userId      String
  user        User         @relation(fields: [userId], references: [id], onDelete: Cascade)
  entityType  EntityType   // DRAMA, EPISODE, APP, SOFTWARE, TOOL, AI_SERVICE, AI_MODEL, GITHUB_REPO, GAME, WEBSITE
  entityId    String       // CUID of the entity
  folderId    String?
  folder      LibraryFolder? @relation(fields: [folderId], references: [id], onDelete: SetNull)
  collectionId String?
  collection  Collection?  @relation(fields: [collectionId], references: [id], onDelete: SetNull)
  notes       String?      @db.Text // Personal notes
  tags        String[]     // User-defined tags
  sortOrder   Int          @default(0)
  savedAt     DateTime     @default(now())
  updatedAt   DateTime     @updatedAt

  @@unique([userId, entityType, entityId])
  @@index([userId, entityType])
  @@index([userId, folderId])
  @@index([userId, collectionId])
  @@index([savedAt])
}

model LibraryFolder {
  id          String   @id @default(cuid())
  userId      String
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  name        String
  description String?
  color       String?  // Hex color for UI
  icon        String?  // Lucide icon name
  parentId    String?
  parent      LibraryFolder? @relation("FolderHierarchy", fields: [parentId], references: [id], onDelete: SetNull)
  children    LibraryFolder[] @relation("FolderHierarchy")
  isSystem    Boolean  @default(false) // "Favourites", "Watch Later", etc.
  sortOrder   Int      @default(0)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  items       SavedItem[]

  @@index([userId])
  @@index([parentId])
}

model Collection {
  id          String   @id @default(cuid())
  userId      String
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  name        String
  description String?
  coverUrl    String?
  isPublic    Boolean  @default(false)
  isSmart     Boolean  @default(false) // Auto-populate by rules
  smartRules  Json?    // { entityTypes: [], filters: {}, matchAll: true }
  sortOrder   Int      @default(0)
  itemCount   Int      @default(0) // Denormalized
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  items       SavedItem[]
  shares      CollectionShare[]

  @@index([userId])
  @@index([isPublic])
}

model CollectionShare {
  id          String   @id @default(cuid())
  collectionId String
  collection  Collection @relation(fields: [collectionId], references: [id], onDelete: Cascade)
  shareToken  String   @unique // Public access token
  permission  SharePermission @default(VIEW)
  expiresAt   DateTime?
  createdAt   DateTime @default(now())
  accessedAt  DateTime?

  @@index([shareToken])
}

enum SharePermission {
  VIEW
  COPY // Can duplicate to own library
}

model Playlist {
  id          String   @id @default(cuid())
  userId      String
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  name        String
  description String?
  coverUrl    String?
  entityType  EntityType // Only EPISODE, TOOL (workflow), GAME (guide), WEBSITE (resource list)
  isPublic    Boolean  @default(false)
  shareToken  String?  @unique
  itemCount   Int      @default(0)
  totalDuration Int?   // Seconds (for episodes)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  items       PlaylistItem[]
}

model PlaylistItem {
  id          String   @id @default(cuid())
  playlistId  String
  playlist    Playlist @relation(fields: [playlistId], references: [id], onDelete: Cascade)
  entityType  EntityType
  entityId    String
  order       Int
  notes       String?  // Episode-specific notes
  createdAt   DateTime @default(now())

  @@unique([playlistId, entityType, entityId])
  @@index([playlistId, order])
}

// System folders (created automatically for each user)
const SYSTEM_FOLDERS = [
  { name: 'Favourites', slug: 'favourites', icon: 'heart', color: '#ef4444', isSystem: true },
  { name: 'Watch Later', slug: 'watch-later', icon: 'clock', color: '#f59e0b', isSystem: true },
  { name: 'Downloaded', slug: 'downloaded', icon: 'download', color: '#3b82f6', isSystem: true },
  { name: 'Recently Viewed', slug: 'recent', icon: 'history', color: '#8b5cf6', isSystem: true },
];
```

## API Endpoints

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| GET | `/api/modules/library` | Library homepage (folders, collections, playlists, recent) | User |
| GET | `/api/modules/library/items` | All saved items (type, folder, collection filters) | User |
| POST | `/api/modules/library/items` | Save item | User |
| DELETE | `/api/modules/library/items/:entityType/:entityId` | Unsave item | User |
| PATCH | `/api/modules/library/items/:entityType/:entityId` | Update notes, tags, folder, collection | User |
| GET | `/api/modules/library/folders` | Folder tree | User |
| POST | `/api/modules/library/folders` | Create folder | User |
| PATCH | `/api/modules/library/folders/:id` | Update folder | User |
| DELETE | `/api/modules/library/folders/:id` | Delete folder (move items to root) | User |
| POST | `/api/modules/library/folders/reorder` | Reorder folders | User |
| GET | `/api/modules/library/collections` | User's collections | User |
| POST | `/api/modules/library/collections` | Create collection | User |
| PATCH | `/api/modules/library/collections/:id` | Update collection | User |
| DELETE | `/api/modules/library/collections/:id` | Delete collection | User |
| POST | `/api/modules/library/collections/:id/items` | Add items to collection | User |
| DELETE | `/api/modules/library/collections/:id/items/:itemId` | Remove item from collection | User |
| POST | `/api/modules/library/collections/:id/share` | Generate share link | User |
| GET | `/api/modules/library/collections/shared/:token` | View shared collection | Public |
| GET | `/api/modules/library/playlists` | User's playlists | User |
| POST | `/api/modules/library/playlists` | Create playlist | User |
| PATCH | `/api/modules/library/playlists/:id` | Update playlist | User |
| DELETE | `/api/modules/library/playlists/:id` | Delete playlist | User |
| POST | `/api/modules/library/playlists/:id/items` | Add items to playlist | User |
| PATCH | `/api/modules/library/playlists/:id/items/:itemId` | Reorder playlist item | User |
| DELETE | `/api/modules/library/playlists/:id/items/:itemId` | Remove from playlist | User |

### Smart Collections (Background Job)
```
Daily cron for smart collections:
1. Find collections where isSmart = true
2. For each: evaluate smartRules against current entities
3. Sync SavedItem links: add new matches, remove non-matches
4. Update collection.itemCount
5. Rules example:
   {
     "entityTypes": ["DRAMA", "EPISODE"],
     "filters": { "genre": ["action", "thriller"], "rating": { "gte": 8 } },
     "matchAll": true
   }
```

## Frontend Routes

| Route | Description |
|-------|-------------|
| `/my/library` | Library dashboard (folders sidebar, items grid) |
| `/my/library/folder/:id` | Folder view |
| `/my/library/collection/:id` | Collection view |
| `/my/library/collection/shared/:token` | Public shared collection |
| `/my/library/playlist/:id` | Playlist view/player |
| `/my/library/playlist/shared/:token` | Public shared playlist |

## Key Components

```
LibraryLayout.tsx            # Sidebar (folders, collections, playlists) + main area
FolderTree.tsx               # Nested folders, drag-drop reorder, create/edit/delete
FolderContextMenu.tsx        # Rename, delete, change color/icon, move
ItemsGrid.tsx                # Saved items with type badges, multi-select
ItemCard.tsx                 # Entity-specific card with save/unsave, notes, tags
CollectionBuilder.tsx        # Create/edit collection, smart rules UI
SmartRuleBuilder.tsx         # Visual rule builder (type + filters + AND/OR)
PlaylistBuilder.tsx          # Drag-drop reorder, episode-specific notes
ShareModal.tsx               # Copy link, set expiry, permission (view/copy)
EmptyState.tsx               # "Your library is empty. Start saving..."
```

## Sync Across Devices

```
Signed-in users:
- All library data in PostgreSQL → instant sync
- Optimistic UI updates, background sync

Guest users (localStorage):
- Save to localStorage with same schema
- On sign-up/login: merge strategy
  1. Server wins for conflicts (same entity)
  2. Merge folders/collections (dedupe by name)
  3. Prompt user for conflicts
- Migration runs once per session
```

## Success Criteria

- [ ] Single "My Library" page accesses all saved content types
- [ ] Nested folders with drag-drop reorder, custom colors/icons
- [ ] Manual collections + smart collections (auto-populate by rules)
- [ ] Playlists for episodes/tools with custom order and notes
- [ ] Share collections/playlists via link (view or copy permission)
- [ ] Per-item notes and user tags
- [ ] System folders: Favourites, Watch Later, Downloaded, Recent
- [ ] Guest data merges on sign-up
- [ ] Keyboard navigation, screen reader support
- [ ] Mobile: collapsible sidebar, swipe actions on items

## Open Questions

1. **Smart collection performance** — Evaluate rules in SQL vs. application code?
2. **Cross-entity playlists** — Allow mixing dramas + games + websites in one playlist?
3. **Collection templates** — Pre-built "Learn React", "Weekend Watchlist" templates?
4. **Export/Import** — JSON/CSV export for backup/migration?
5. **Collaborative collections** — Multiple users editing same collection?

---

**Module Status:** Spec complete. Implementation after 3+ content modules have save functionality.
**Estimated Effort:** Medium (4-5 weeks)
**Parallelization:** Can build UI in parallel, connect to content modules as they complete.