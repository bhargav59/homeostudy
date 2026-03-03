# HomeoStudy - Project Notes

## Architecture

- **Framework**: React Native + Expo SDK 55, Expo Router (file-based routing)
- **Database**: Dual SQLite via `expo-sqlite` — `reference.db` (read-only, shipped in assets) + `user.db` (read-write, created at runtime)
- **Styling**: `StyleSheet.create` (not NativeWind/Tailwind)
- **Lists**: `@shopify/flash-list` for large lists, `FlatList` for small ones
- **Bottom Sheet**: `@gorhom/bottom-sheet`
- **State**: React hooks + context (Zustand installed but unused)
- **Search**: FTS5 full-text search with porter tokenizer

## Tab Structure (5 tabs)

| Tab            | Status          | Screen(s)                                                                               |
| -------------- | --------------- | --------------------------------------------------------------------------------------- |
| Materia Medica | **COMPLETE**    | List of books/remedies → Remedy detail with sections                                    |
| Repertory      | **COMPLETE**    | Chapter list → Rubric tree → Rubric detail with graded remedies                         |
| Repertorize    | **COMPLETE**    | Session list → Session detail (method selector, rubric picker, scoring engine, results) |
| Reckeweg       | **PLACEHOLDER** | Static icon + description text — no data in DB                                          |
| More           | **STUB**        | Menu items rendered but no navigation wired                                             |

## Reference Database (`assets/databases/reference.db`)

### Tables with Data

| Table                 | Rows  | Description                                                  |
| --------------------- | ----- | ------------------------------------------------------------ |
| `remedies`            | 1,356 | Remedy master list (abbr, name, common_name, kingdom, miasm) |
| `authors`             | 3     | Boericke, Kent, Clarke                                       |
| `mm_books`            | 2     | Boericke's MM, Clarke's Dictionary                           |
| `mm_entries`          | 1,698 | Full-text entries per remedy per book                        |
| `mm_sections`         | 3,355 | Structured sections (Mind, Head, Stomach, etc.)              |
| `keynotes`            | 1,376 | Key symptoms extracted from Boericke                         |
| `repertories`         | 1     | Kent's Repertory                                             |
| `rep_chapters`        | 9     | Repertory chapters                                           |
| `rep_rubrics`         | 49    | Repertory rubrics (seed data)                                |
| `rep_rubric_remedies` | 206   | Rubric-remedy grades                                         |
| `mm_entries_fts`      | FTS5  | Full-text search on mm_entries.content                       |
| `keynotes_fts`        | FTS5  | Full-text search on keynotes.keynote_text                    |
| `rep_rubrics_fts`     | FTS5  | Full-text search on rubric names                             |

### Tables Empty (Schema exists, no data)

| Table                  | Description                                      | Data needed                                                      |
| ---------------------- | ------------------------------------------------ | ---------------------------------------------------------------- |
| `remedy_relationships` | Complementary, inimical, antidotes, follows_well | Parse from Boericke "Relationship" sections or source separately |
| `reckeweg_remedies`    | Dr. Reckeweg R1-R99 complex remedies             | Need structured Reckeweg product data                            |
| `reckeweg_ingredients` | Ingredients per Reckeweg remedy                  | Linked to reckeweg_remedies                                      |
| `tissue_salts`         | 12 Schussler Biochemic Tissue Salts              | Need tissue salt reference data                                  |
| `bach_flowers`         | 38 Bach Flower Remedies                          | Need Bach flower reference data                                  |
| `clinical_tips`        | Clinical tips / therapeutic hints                | Need clinical reference data                                     |

## Source Files

### Database Layer (`src/db/`)

- `types.ts` — All TypeScript interfaces
- `providers.tsx` — Dual DB provider (ReferenceDBContext + UserDB via SQLiteProvider)
- `reference/repertory.ts` — Repertory queries + `getRubricRemediesForIds()`
- `reference/materia-medica.ts` — MM book/entry/section queries + FTS search
- `reference/remedies.ts` — Remedy lookup queries
- `user/repertorization.ts` — Session CRUD (create/update/delete sessions, add/remove rubrics)

### Hooks (`src/hooks/`)

- `useRepertory.ts` — Repertory chapter/rubric navigation hooks
- `useRepertorizationSessions.ts` — Load all sessions with rubric counts
- `useActiveSession.ts` — Active session: CRUD + scoring engine integration

### Utilities (`src/utils/`)

- `repertorization-engine.ts` — Three scoring methods: Sum of Degrees, Sum of Symptoms, Eliminatory (Kent's Method)

### Screens (`app/`)

- `app/(tabs)/materia-medica/index.tsx` — Book list → remedy list
- `app/(tabs)/materia-medica/remedy/[remedyId].tsx` — Remedy detail with collapsible sections
- `app/(tabs)/repertory/index.tsx` — Chapter list with rubric search
- `app/(tabs)/repertory/chapter/[chapterId].tsx` — Rubric tree navigation
- `app/(tabs)/repertory/rubric/[rubricId].tsx` — Rubric detail with graded remedy list
- `app/(tabs)/repertorization/index.tsx` — Session list with create/delete
- `app/(tabs)/repertorization/session/[sessionId].tsx` — Full session detail (method picker, rubric list, bottom sheet search, analysis runner, ranked results)
- `app/(tabs)/reckeweg/index.tsx` — **PLACEHOLDER**
- `app/(tabs)/more/index.tsx` — **STUB** (menu rendered, no navigation)
- `app/(tabs)/more/cases/` — Cases directory exists

## What's Done

1. Full Materia Medica browsing (2 books, 1,698 entries, FTS search)
2. Kent's Repertory navigation (chapters → rubrics → graded remedies)
3. Full Repertorization workflow (sessions, rubric picker, 3 scoring methods, ranked results)
4. 1,356 remedies imported (Boericke + Clarke)
5. 1,376 keynotes imported from Boericke
6. FTS5 search across MM entries, keynotes, and rubric names
7. Dual database architecture (reference.db read-only + user.db read-write)

## What Needs To Be Done

### High Priority — Data

- [ ] **Expand Kent's Repertory data** — Currently only 49 rubrics (seed). Full Kent's has ~65,000+ rubrics. Need complete repertory data import.
- [ ] **Remedy Relationships** — Parse existing "Relationship" sections from Boericke entries, or import from a structured source. Table exists but is empty.

### High Priority — Features

- [ ] **Reckeweg Tab** — Needs data (R1-R99 with indications, composition, dosage) and UI
- [ ] **More > Keynotes screen** — Data exists (1,376 keynotes), needs UI screen to browse/search
- [ ] **More > Remedy Relationships screen** — Needs data + UI
- [ ] **More > Cases screen** — Patient case management (schema exists in user.db)
- [ ] **More > Bookmarks screen** — Schema exists, needs UI
- [ ] **More > Settings screen** — Theme, font size, preferences

### Medium Priority — Data

- [ ] **Tissue Salts** — 12 Schussler Biochemic Salts (table exists, no data)
- [ ] **Bach Flowers** — 38 Bach Flower Remedies (table exists, no data)
- [ ] **Clinical Tips** — Therapeutic hints (table exists, no data)

### Medium Priority — Features

- [ ] **Rubric search from Repertory tab** — FTS exists, wire up search UI
- [ ] **Cross-referencing** — Tap a remedy name anywhere to see its full MM entry
- [ ] **Offline-first caching** — reference.db is already bundled, user.db is local

### Low Priority — Polish

- [ ] **Dark mode** — `userInterfaceStyle: "automatic"` is set, components need theme support
- [ ] **Font size settings** — User preference for reading comfort
- [ ] **Export/share** — Export repertorization results as PDF/text
- [ ] **User notes** — Schema exists (Note table), needs UI
