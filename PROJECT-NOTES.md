# HomeoStudy — Project Notes

## Architecture

- **Framework**: React Native + Expo SDK 55, Expo Router (file-based routing)
- **Database**: Dual SQLite via `expo-sqlite` — `reference.db` (read-only, shipped in assets) + `user.db` (read-write, created at runtime)
- **Styling**: `StyleSheet.create` (not NativeWind/Tailwind)
- **Lists**: `@shopify/flash-list` for large lists, `FlatList` for small ones
- **Bottom Sheet**: `@gorhom/bottom-sheet`
- **State**: React hooks + context (FontSizeProvider for text scaling; Zustand installed but unused)
- **Search**: FTS5 full-text search with porter tokenizer
- **Font Size**: Global preference (small/medium/large) stored in `user_preferences`, propagated via `FontSizeProvider` to reading screens (MM detail, Keynotes)

---

## Tab Structure (5 tabs)

| Tab            | Status         | Screen(s)                                                                               |
| -------------- | -------------- | --------------------------------------------------------------------------------------- |
| Materia Medica | **COMPLETE**   | List of books/remedies → Remedy detail with collapsible sections                        |
| Repertory      | **COMPLETE**   | Chapter list → Rubric tree → Rubric detail with graded remedies                         |
| Repertorize    | **COMPLETE**   | Session list → Session detail (method selector, rubric picker, scoring engine, results) |
| Reckeweg       | **COMPLETE**   | Remedy list with search → Remedy detail with ingredients                                |
| More           | **COMPLETE**   | Keynotes · Tissue Salts · Bach Flowers · Relationships · Clinical Tips · Cases · Notes · Bookmarks · Settings |

---

## Reference Database (`assets/databases/reference.db`)

### Tables with Data

| Table                  | Rows    | Description                                                    |
| ---------------------- | ------- | -------------------------------------------------------------- |
| `remedies`             | 2,815   | Remedy master list (abbr, name, common_name, kingdom, miasm)   |
| `authors`              | 4       | Boericke, Kent, Clarke, Allen                                  |
| `mm_books`             | 3       | Boericke's MM, Clarke's Dictionary, Allen's Keynotes           |
| `mm_entries`           | 1,701   | Full-text entries per remedy per book                          |
| `mm_sections`          | 3,377   | Structured sections (Mind, Head, Stomach, etc.)                |
| `keynotes`             | 1,619   | Key symptoms from Boericke + enriched imports                  |
| `repertories`          | 1       | Repertorium Publicum (GPL v3, from oorep)                      |
| `rep_chapters`         | 41      | Repertory chapters (Abdomen, Back, Chest, Mind, etc.)          |
| `rep_rubrics`          | 74,667  | Full repertory rubrics with hierarchy                          |
| `rep_rubric_remedies`  | 735,473 | Rubric-remedy grades (1-4 weight)                              |
| `remedy_relationships` | 1,812   | Complementary, antidoted_by, compare, follows_well, etc.       |
| `reckeweg_remedies`    | 89      | Dr. Reckeweg R1-R89 complex remedies                           |
| `reckeweg_ingredients` | 840     | Ingredient + potency per Reckeweg remedy                       |
| `clinical_tips`        | 700     | Clinical tips per remedy (symptoms, modalities, mind)          |
| `tissue_salts`         | 12      | Schussler Biochemic Tissue Salts                               |
| `bach_flowers`         | 38      | Bach Flower Remedies                                           |
| `mm_entries_fts`       | FTS5    | Full-text search on mm_entries.content                         |
| `keynotes_fts`         | FTS5    | Full-text search on keynotes.keynote_text                      |
| `rep_rubrics_fts`      | FTS5    | Full-text search on rubric names + full paths (74,667 entries) |

---

## Data Sources

| Source                           | License                      | Data                           |
| -------------------------------- | ---------------------------- | ------------------------------ |
| Boericke's Materia Medica (1927) | Public domain                | 688 MM entries, keynotes       |
| Clarke's Dictionary (1902)       | Public domain                | 1,010 MM entries               |
| Allen's Keynotes                 | Public domain                | 3 MM entries, 243 keynotes     |
| Repertorium Publicum (oorep)     | GPL v3                       | 74,667 rubrics, 735,473 grades |
| Schussler (1873)                 | Public domain                | 12 tissue salts                |
| Bach (1936)                      | Public domain                | 38 flower remedies             |
| Reckeweg data                    | Compiled from public sources | 89 remedies, 840 ingredients   |
| Clinical tips                    | Compiled from Boericke       | 700 entries                    |
| Remedy relationships             | Compiled from multiple MM    | 1,812 relationship pairs       |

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

### Scripts (`scripts/`)

- `build-reference-db.ts` — Build script for creating reference.db from TypeScript seed data
- `import-json-data.ts` — Import enrichment data from JSON files (materia medica, relationships, reckeweg, clinical tips)

### Screens (`app/`)

| Screen                 | Route                                        | Status                    |
| ---------------------- | -------------------------------------------- | ------------------------- |
| MM Book + Remedy list  | `(tabs)/materia-medica/`                     | Complete                  |
| Remedy detail          | `(tabs)/materia-medica/remedy/[remedyId]`    | Complete                  |
| Repertory chapter list | `(tabs)/repertory/`                          | Complete                  |
| Rubric tree            | `(tabs)/repertory/chapter/[chapterId]`       | Complete                  |
| Rubric detail          | `(tabs)/repertory/rubric/[rubricId]`         | Complete                  |
| Session list           | `(tabs)/repertorization/`                    | Complete                  |
| Session detail         | `(tabs)/repertorization/session/[sessionId]` | Complete                  |
| Reckeweg               | `(tabs)/reckeweg/`                           | Complete                  |
| Reckeweg detail        | `(tabs)/reckeweg/[remedyId]`                 | Complete                  |
| More menu              | `(tabs)/more/`                               | Complete                  |
| Keynotes               | `(tabs)/more/keynotes/`                      | Complete                  |
| Tissue Salts           | `(tabs)/more/tissue-salts/`                  | Complete                  |
| Bach Flowers           | `(tabs)/more/bach-flowers/`                  | Complete                  |
| Remedy Relationships   | `(tabs)/more/relationships/`                 | Complete                  |
| Clinical Tips          | `(tabs)/more/clinical-tips/`                 | Complete                  |
| Cases (patient list)   | `(tabs)/more/cases/`                         | Complete                  |
| Patient detail + cases | `(tabs)/more/cases/[patientId]`              | Complete                  |
| Case detail            | `(tabs)/more/cases/[patientId]/[caseId]`     | Complete                  |
| Bookmarks              | `(tabs)/more/bookmarks/`                     | Complete                  |
| Notes                  | `(tabs)/more/notes/`                         | Complete                  |
| Settings               | `(tabs)/more/settings/`                      | Complete                  |

---

## What's Done

1. Full Materia Medica browsing (3 books, 1,701 entries, FTS search)
2. Full Repertory — 74,667 rubrics across 41 chapters with 735,473 graded remedy entries (from oorep Repertorium Publicum, GPL v3)
3. Full Repertorization workflow (sessions, rubric picker, 3 scoring methods, ranked results)
4. 2,815 remedies in database (Boericke + Clarke + Allen + oorep additions)
5. 1,619 keynotes — browsable + FTS search
6. FTS5 search across MM entries, keynotes, and 74,667 rubrics
7. Dual database architecture (reference.db read-only + user.db read-write)
8. Tissue Salts — 12 Schussler salts with expandable detail cards
9. Bach Flowers — 38 remedies with group color coding
10. Remedy Relationships — 1,812 entries (complementary, antidoted_by, compare, follows_well, inimical, antidotes, incompatible)
11. Reckeweg — 89 remedies (R1-R89) with 840 ingredient entries
12. Clinical Tips — 700 tip entries per remedy
13. Cases — patient management with case records
14. Bookmarks + Settings screens
15. Zero TypeScript errors
16. Reckeweg Tab — Remedy list with inline search → detail screen with full data + ingredients list
17. Remedy Relationships — 1,812 entries browsable with search + relationship type filter pills
18. Clinical Tips — 700 entries browsable with search, accessible from More tab
19. Case Detail screen — view/edit complaint, history, observations, analysis, status + add prescriptions and follow-ups
20. FontSize context — preference propagated from Settings to MM detail and Keynotes reading screens
21. Cross-references — tap remedy abbr in Keynotes, Relationships, and Reckeweg ingredients to open MM detail
22. JSON data import pipeline — `scripts/import-json-data.ts` imports materia medica, relationships, reckeweg, clinical tips from JSON files
23. User Notes — Full notes screen with create/edit/delete, category filter pills, pin support

---

### Action items (small, actionable)

- High priority
  - ~~Build Reckeweg browsing screens update (remedy list → detail → ingredients)~~ ✓
  - ~~Create Remedy Relationships UI with search and filters~~ ✓
  - ~~Add Clinical Tips browsing screen~~ ✓

- Medium priority
  - ~~Link remedy names to full Materia Medica entries (cross-reference)~~ ✓
  - ~~Implement case detail view for viewing/editing history and prescriptions~~ ✓
  - ~~Add global font-size preference and propagate to reader screens~~ ✓

- Low priority
  - Add component theme support (dark mode polish)
  - Implement export/share for repertorization results (PDF/text)
  - ~~Build UI for user notes (Note table already in schema)~~ ✓

## What Needs To Be Done

### High Priority — Features

- [x] **Reckeweg Tab UI** — Remedy list with search + detail screen with ingredients. Complete.
- [x] **Remedy Relationships UI** — 280 entries with search + type filter. Complete.
- [x] **Clinical Tips screen** — 707 entries with search, added to More tab. Complete.

### Medium Priority — Features

- [x] **Cross-referencing** — Tap remedy abbr in Keynotes, Relationships, and Reckeweg ingredient list to open MM detail.
- [x] **Case detail screen** — `cases/[patientId]/[caseId]` — view/edit all case fields, add prescriptions, add follow-ups, delete case.
- [x] **Font size context** — `FontSizeProvider` wraps the app; MM detail and Keynotes text scales with the setting.

### Low Priority — Polish

- [ ] **Dark mode** — `userInterfaceStyle: "automatic"` is set, components need theme support
- [ ] **Export/share** — Export repertorization results as PDF or text
- [x] **User notes** — Notes screen with create/edit/delete, category filter, pin support. Complete.

---

## Running the App

```bash
cd homeostudy
npm install
npx expo start
```

Scan QR with Expo Go (Android/iOS). Reference DB ships inside the app bundle — no network needed.
