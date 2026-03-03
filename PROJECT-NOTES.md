# HomeoStudy — Project Notes

## Architecture

- **Framework**: React Native + Expo SDK 55, Expo Router (file-based routing)
- **Database**: Dual SQLite via `expo-sqlite` — `reference.db` (read-only, shipped in assets) + `user.db` (read-write, created at runtime)
- **Styling**: `StyleSheet.create` (not NativeWind/Tailwind)
- **Lists**: `@shopify/flash-list` for large lists, `FlatList` for small ones
- **Bottom Sheet**: `@gorhom/bottom-sheet`
- **State**: React hooks + context (Zustand installed but unused)
- **Search**: FTS5 full-text search with porter tokenizer

---

## Tab Structure (5 tabs)

| Tab            | Status       | Screen(s)                                                                               |
| -------------- | ------------ | --------------------------------------------------------------------------------------- |
| Materia Medica | **COMPLETE** | List of books/remedies → Remedy detail with collapsible sections                        |
| Repertory      | **COMPLETE** | Chapter list → Rubric tree → Rubric detail with graded remedies                         |
| Repertorize    | **COMPLETE** | Session list → Session detail (method selector, rubric picker, scoring engine, results) |
| Reckeweg       | PLACEHOLDER  | Placeholder screen — no data in DB yet                                                  |
| More           | **COMPLETE** | Keynotes · Tissue Salts · Bach Flowers · Relationships · Cases · Bookmarks · Settings   |

---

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
| `rep_rubrics`         | 49    | Repertory rubrics (seed data only — see TODO)                |
| `rep_rubric_remedies` | 206   | Rubric-remedy grades                                         |
| `tissue_salts`        | 12    | Schussler Biochemic Tissue Salts                             |
| `bach_flowers`        | 38    | Bach Flower Remedies                                         |
| `mm_entries_fts`      | FTS5  | Full-text search on mm_entries.content                       |
| `keynotes_fts`        | FTS5  | Full-text search on keynotes.keynote_text                    |
| `rep_rubrics_fts`     | FTS5  | Full-text search on rubric names                             |

### Tables Empty (Schema exists, no data yet)

| Table                  | Description                                      | Data needed                                                      |
| ---------------------- | ------------------------------------------------ | ---------------------------------------------------------------- |
| `remedy_relationships` | Complementary, inimical, antidotes, follows_well | Parse from Boericke "Relationship" sections or source separately |
| `reckeweg_remedies`    | Dr. Reckeweg R1-R99 complex remedies             | Need structured Reckeweg product data                            |
| `reckeweg_ingredients` | Ingredients per Reckeweg remedy                  | Linked to reckeweg_remedies                                      |
| `clinical_tips`        | Clinical tips / therapeutic hints                | Need clinical reference data                                     |

---

## Source Files

### Database Layer (`src/db/`)

- `types.ts` — All TypeScript interfaces
- `providers.tsx` — Dual DB provider (ReferenceDBContext + UserDB via SQLiteProvider)
- `reference/repertory.ts` — Repertory queries + `getRubricRemediesForIds()`
- `reference/materia-medica.ts` — MM book/entry/section queries + FTS search + keynote queries
- `reference/remedies.ts` — Remedy lookup queries
- `user/repertorization.ts` — Session CRUD (create/update/delete sessions, add/remove rubrics)

### Hooks (`src/hooks/`)

- `useRepertory.ts` — Repertory chapter/rubric navigation hooks
- `useRepertorizationSessions.ts` — Load all sessions with rubric counts
- `useActiveSession.ts` — Active session: CRUD + scoring engine integration
- `useRemedies.ts` — Remedy list, search, alphabet index
- `useMateriaMedica.ts` — MM content/FTS search

### Utilities (`src/utils/`)

- `repertorization-engine.ts` — Three scoring methods: Sum of Degrees, Sum of Symptoms, Eliminatory (Kent's Method)

### Screens (`app/`)

| Screen | Route | Status |
| --- | --- | --- |
| MM Book + Remedy list | `(tabs)/materia-medica/` | Complete |
| Remedy detail | `(tabs)/materia-medica/remedy/[remedyId]` | Complete |
| Repertory chapter list | `(tabs)/repertory/` | Complete |
| Rubric tree | `(tabs)/repertory/chapter/[chapterId]` | Complete |
| Rubric detail | `(tabs)/repertory/rubric/[rubricId]` | Complete |
| Session list | `(tabs)/repertorization/` | Complete |
| Session detail | `(tabs)/repertorization/session/[sessionId]` | Complete |
| Reckeweg | `(tabs)/reckeweg/` | Placeholder |
| More menu | `(tabs)/more/` | Complete |
| Keynotes | `(tabs)/more/keynotes/` | Complete |
| Tissue Salts | `(tabs)/more/tissue-salts/` | Complete |
| Bach Flowers | `(tabs)/more/bach-flowers/` | Complete |
| Remedy Relationships | `(tabs)/more/relationships/` | Placeholder |
| Cases (patient list) | `(tabs)/more/cases/` | Complete |
| Patient detail + cases | `(tabs)/more/cases/[patientId]` | Complete |
| Bookmarks | `(tabs)/more/bookmarks/` | Complete |
| Settings | `(tabs)/more/settings/` | Complete |

---

## What's Done

1. Full Materia Medica browsing (2 books, 1,698 entries, FTS search)
2. Kent's Repertory navigation (chapters → rubrics → graded remedies)
3. Full Repertorization workflow (sessions, rubric picker, 3 scoring methods, ranked results)
4. 1,356 remedies imported (Boericke + Clarke)
5. 1,376 keynotes from Boericke — browsable + FTS search in Keynotes screen
6. FTS5 search across MM entries, keynotes, and rubric names
7. Dual database architecture (reference.db read-only + user.db read-write)
8. Tissue Salts screen — all 12 Schussler salts with expandable detail cards
9. Bach Flowers screen — all 38 remedies with group color coding
10. Cases — patient management with case records (patient list → patient detail → case list)
11. Bookmarks screen — browsable, deletable
12. Settings screen — font size preference persisted to user_preferences table
13. Zero TypeScript errors

---

## What Needs To Be Done

### High Priority — Data

- [ ] **Expand Kent's Repertory data** — Currently only 49 rubrics (seed). Full Kent's has ~65,000+ rubrics.
- [ ] **Remedy Relationships** — Parse "Relationship" sections from Boericke entries. Table + screen stub exist.

### High Priority — Features

- [ ] **Reckeweg Tab** — Needs data (R1-R99 indications, composition, dosage) and full UI. Schema exists.

### Medium Priority — Features

- [ ] **Cross-referencing** — Tap any remedy name to jump to its full MM entry
- [ ] **Case detail screen** — `cases/[patientId]/[caseId]` to view/edit history, prescriptions, follow-ups
- [ ] **Font size context** — Store preference propagation to reading screens

### Low Priority — Polish

- [ ] **Dark mode** — `userInterfaceStyle: "automatic"` is set, components need theme support
- [ ] **Export/share** — Export repertorization results as PDF or text
- [ ] **User notes** — Schema exists (Note table), needs UI

---

## Running the App

```bash
cd homeostudy
npm install
npx expo start
```

Scan QR with Expo Go (Android/iOS). Reference DB ships inside the app bundle — no network needed.
