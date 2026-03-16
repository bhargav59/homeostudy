# HomeoStudy — Project Notes

## Architecture

- **Framework**: React Native 0.81 + Expo SDK 54, Expo Router (file-based routing, typed routes)
- **Database**: Dual SQLite via `expo-sqlite` — `reference.db` (read-only, shipped in assets) + `user.db` (read-write, created at runtime)
- **DB Provider**: Manual initialization in `DatabaseProvider` using `expo-file-system/legacy` + `expo-asset` to copy reference.db from app assets, then `openDatabaseAsync` for both DBs. Context-based (`ReferenceDBContext` + `UserDBContext`). Does NOT use `SQLiteProvider` component (it hung indefinitely with 72 MB asset DB).
- **Styling**: `StyleSheet.create` (NativeWind/Tailwind installed but unused)
- **Lists**: `@shopify/flash-list` for large lists
- **Bottom Sheet**: `@gorhom/bottom-sheet`
- **State**: React hooks + context (FontSizeProvider for text scaling; Zustand installed but unused)
- **Search**: FTS5 full-text search with porter tokenizer
- **Font Size**: Global preference (small/medium/large) stored in `user_preferences`, propagated via `FontSizeProvider` to reading screens (MM detail, Keynotes)
- **Build**: EAS Build (cloud) — APK for preview, AAB for production. Project ID: `b9944058-b47f-4d95-a393-c49a9c7fb84a`

---

## Tab Structure (5 tabs)

| Tab            | Status       | Screen(s)                                                                                         |
| -------------- | ------------ | ------------------------------------------------------------------------------------------------- |
| Materia Medica | **COMPLETE** | List of remedies with search (name + FTS content) → Remedy detail with sections OR raw content    |
| Repertory      | **COMPLETE** | Chapter list → Rubric tree → Rubric detail with graded remedies                                   |
| Repertorize    | **COMPLETE** | Session list → Session detail (method selector, rubric picker, scoring engine, results)            |
| Reckeweg       | **COMPLETE** | Remedy list with search → Remedy detail with ingredients                                          |
| More           | **COMPLETE** | Keynotes · Tissue Salts · Bach Flowers · Relationships · Clinical Tips · Cases · Notes · Bookmarks · Settings |

---

## Reference Database (`assets/databases/reference.db`)

Size: ~73 MB

### Tables with Data

| Table                  | Rows    | Description                                                    |
| ---------------------- | ------- | -------------------------------------------------------------- |
| `remedies`             | 2,815   | Remedy master list (abbr, name, common_name, kingdom, miasm)   |
| `authors`              | 4       | Boericke, Kent, Clarke, Allen                                  |
| `mm_books`             | 3       | Boericke's MM, Clarke's Dictionary, Allen's Keynotes           |
| `mm_entries`           | 1,701   | Full-text entries per remedy per book                           |
| `mm_sections`          | 3,377   | Structured sections (Mind, Head, Stomach, etc.) — Boericke only|
| `keynotes`             | 1,619   | Key symptoms from Boericke + enriched imports                  |
| `repertories`          | 1       | Repertorium Publicum (GPL v3, from oorep)                      |
| `rep_chapters`         | 41      | Repertory chapters (Abdomen, Back, Chest, Mind, etc.)          |
| `rep_rubrics`          | 74,667  | Full repertory rubrics with hierarchy                          |
| `rep_rubric_remedies`  | 735,473 | Rubric-remedy grades (1–4 weight)                              |
| `remedy_relationships` | 1,812   | Complementary, antidoted_by, compare, follows_well, etc.       |
| `reckeweg_remedies`    | 89      | Dr. Reckeweg R1–R89 complex remedies                           |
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
- `providers.tsx` — Manual dual DB provider (copies reference.db from assets, opens both DBs with `openDatabaseAsync`, provides via React Context)
- `migrations/useMigrations.ts` — Database migration hooks
- `reference/repertory.ts` — Repertory queries + `getRubricRemediesForIds()`
- `reference/materia-medica.ts` — MM book/entry/section queries + FTS search + keynote queries
- `reference/remedies.ts` — Remedy lookup queries
- `user/repertorization.ts` — Session CRUD (create/update/delete sessions, add/remove rubrics)

### Hooks (`src/hooks/`)

- `useRepertory.ts` — Repertory chapter/rubric navigation hooks
- `useRepertorizationSessions.ts` — Load all sessions with rubric counts
- `useActiveSession.ts` — Active session: CRUD + scoring engine integration
- `useRemedies.ts` — Remedy list, search, alphabet index
- `useMateriaMedica.ts` — MM content/FTS search + `useMMEntriesForRemedy` fallback
- `useFontSize.tsx` — FontSizeProvider context for text scaling

### Components (`src/components/`)

- `materia-medica/RemedyCard.tsx` — Remedy card for MM list
- `repertory/RemedyGradeDisplay.tsx` — Graded remedy display (1–4 weight)
- `repertory/RubricRow.tsx` — Rubric row component
- `ui/AlphabetIndex.tsx` — Fast-scroll alphabet sidebar
- `ui/SearchBar.tsx` — Shared search bar

### Utilities (`src/utils/`)

- `repertorization-engine.ts` — Three scoring methods: Sum of Degrees, Sum of Symptoms, Eliminatory (Kent's Method)

### Theme (`src/theme/`)

- `colors.ts` — Color constants
- `spacing.ts` — Spacing constants
- `typography.ts` — Typography constants

### Scripts (`scripts/`)

- `build-reference-db.ts` — Build script for creating reference.db from TypeScript seed data
- `import-json-data.ts` — Import enrichment data from JSON files (materia medica, relationships, reckeweg, clinical tips)

### Screens (`app/`)

| Screen                 | Route                                        | Status   |
| ---------------------- | -------------------------------------------- | -------- |
| MM Remedy list         | `(tabs)/materia-medica/`                     | Complete |
| Remedy detail          | `(tabs)/materia-medica/remedy/[remedyId]`    | Complete |
| Repertory chapter list | `(tabs)/repertory/`                          | Complete |
| Rubric tree            | `(tabs)/repertory/chapter/[chapterId]`       | Complete |
| Rubric detail          | `(tabs)/repertory/rubric/[rubricId]`         | Complete |
| Session list           | `(tabs)/repertorization/`                    | Complete |
| Session detail         | `(tabs)/repertorization/session/[sessionId]` | Complete |
| Reckeweg list          | `(tabs)/reckeweg/`                           | Complete |
| Reckeweg detail        | `(tabs)/reckeweg/[remedyId]`                 | Complete |
| More menu              | `(tabs)/more/`                               | Complete |
| Keynotes               | `(tabs)/more/keynotes/`                      | Complete |
| Tissue Salts           | `(tabs)/more/tissue-salts/`                  | Complete |
| Bach Flowers           | `(tabs)/more/bach-flowers/`                  | Complete |
| Remedy Relationships   | `(tabs)/more/relationships/`                 | Complete |
| Clinical Tips          | `(tabs)/more/clinical-tips/`                 | Complete |
| Cases (patient list)   | `(tabs)/more/cases/`                         | Complete |
| Patient detail + cases | `(tabs)/more/cases/[patientId]`              | Complete |
| Case detail            | `(tabs)/more/cases/[patientId]/[caseId]`     | Complete |
| Bookmarks              | `(tabs)/more/bookmarks/`                     | Complete |
| Notes                  | `(tabs)/more/notes/`                         | Complete |
| Settings               | `(tabs)/more/settings/`                      | Complete |

---

## What's Done

1. Full Materia Medica browsing (3 books, 1,701 entries, FTS search, dual search mode: name + content)
2. MM detail with Boericke sections + Clarke raw content fallback (~1,686 remedies show content)
3. Full Repertory — 74,667 rubrics across 41 chapters with 735,473 graded remedy entries
4. Full Repertorization workflow (sessions, rubric picker, 3 scoring methods, ranked results)
5. 2,815 remedies in database (Boericke + Clarke + Allen + oorep additions)
6. 1,619 keynotes — browsable + FTS search
7. FTS5 search across MM entries, keynotes, and rubrics
8. Dual database architecture (reference.db read-only + user.db read-write)
9. Manual DatabaseProvider (bypasses SQLiteProvider which hung with large asset DB)
10. Tissue Salts — 12 Schussler salts with expandable detail cards
11. Bach Flowers — 38 remedies with group color coding
12. Remedy Relationships — 1,812 entries with search + relationship type filter pills
13. Reckeweg — 89 remedies (R1–R89) with 840 ingredient entries, search, detail screens
14. Clinical Tips — 700 tip entries per remedy with search
15. Cases — patient management with case records, prescriptions, follow-ups
16. Bookmarks + Settings screens
17. User Notes — create/edit/delete, category filter pills, pin support
18. FontSize context — preference propagated from Settings to reader screens
19. Cross-references — tap remedy abbr in Keynotes, Relationships, Reckeweg to open MM detail
20. JSON data import pipeline — `scripts/import-json-data.ts`
21. EAS Build configured — APK preview builds working on Expo cloud
22. Zero TypeScript errors

---

## Remaining (Low Priority)

- [ ] **Dark mode** — `userInterfaceStyle: "automatic"` is set, components need theme support
- [ ] **Export/share** — Export repertorization results as PDF or text

---

## Build & Deploy

```bash
# Local development
cd homeostudy
npm install
npx expo start

# Build Android APK (cloud)
npx eas-cli build --platform android --profile preview --non-interactive

# Build Android AAB (cloud, for Play Store)
npx eas-cli build --platform android --profile production --non-interactive
```

EAS project: https://expo.dev/accounts/bhargav.sah/projects/homeostudy
GitHub: https://github.com/bhargav59/homeostudy
